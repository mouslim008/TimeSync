import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, User, Loader2, Square } from 'lucide-react';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';

const renderFormattedText = (text) => {
    if (!text) return null;
    
    const lines = text.split('\n');
    return lines.map((line, index) => {
        if (!line.trim()) return <br key={index} />;
        
        let isList = false;
        let content = line;
        
        if (content.trim().startsWith('* ')) {
            isList = true;
            content = content.replace(/^\s*\*\s/, '');
        } else if (content.trim().startsWith('- ')) {
            isList = true;
            content = content.replace(/^\s*-\s/, '');
        }

        const parts = [];
        let currentText = '';
        let i = 0;
        
        while (i < content.length) {
            if (content.substring(i, i + 2) === '**') {
                if (currentText) parts.push(currentText);
                currentText = '';
                i += 2;
                let boldText = '';
                while (i < content.length && content.substring(i, i + 2) !== '**') {
                    boldText += content[i];
                    i++;
                }
                parts.push(<strong key={i} className="font-bold text-slate-900 dark:text-white">{boldText}</strong>);
                i += 2;
            } else if (content[i] === '`') {
                if (currentText) parts.push(currentText);
                currentText = '';
                i++;
                let codeText = '';
                while (i < content.length && content[i] !== '`') {
                    codeText += content[i];
                    i++;
                }
                parts.push(<code key={i} className="bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded text-pink-600 dark:text-pink-400 font-mono text-xs">{codeText}</code>);
                i++;
            } else {
                currentText += content[i];
                i++;
            }
        }
        if (currentText) parts.push(currentText);

        if (isList) {
            return <li key={index} className="ml-4 list-disc my-1">{parts}</li>;
        }
        return <p key={index} className="mb-2 last:mb-0 leading-relaxed">{parts}</p>;
    });
};

const ManagerChatPage = () => {
    const { language } = useThemeLanguage();
    const [messages, setMessages] = useState([
        { id: 1, sender: 'bot', text: language === 'fr' ? 'Bonjour ! Je suis votre assistant IA. Comment puis-je vous aider aujourd\'hui ?' : 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const defaultQuestions = language === 'fr' ? [
        "Quel est le statut des dernières feuilles de temps ?",
        "Qui a validé les dernières feuilles de temps ?",
        "Donnez-moi un résumé des projets et leurs budgets d'heures.",
        "Montrez-moi la liste des tâches et qui y est assigné.",
        "Lister tous les utilisateurs du système.",
        "Quelles sont les feuilles de temps en attente d'approbation ?",
        "Combien d'heures ont été enregistrées ce mois-ci ?",
        "Quels projets dépassent leur budget d'heures ?"
    ] : [
        "What is the status of the recent timesheets?",
        "Who validated the latest timesheets?",
        "Give me a summary of all projects and their budget hours.",
        "Show me the list of tasks and who is assigned to them.",
        "List all users in the system.",
        "Which timesheets are pending approval?",
        "How many hours have been logged this month?",
        "Which projects are exceeding their budget hours?"
    ];

    const messagesEndRef = useRef(null);
    const abortControllerRef = useRef(null);

    // Update initial message if language changes and chat is still at beginning
    useEffect(() => {
        if (messages.length === 1 && messages[0].sender === 'bot') {
            setMessages([
                { id: messages[0].id, sender: 'bot', text: language === 'fr' ? 'Bonjour ! Je suis votre assistant IA. Comment puis-je vous aider aujourd\'hui ?' : 'Hello! I am your AI assistant. How can I help you today?' }
            ]);
        }
    }, [language]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSendMessage = async (e, directMsg = null) => {
        e?.preventDefault();
        const userMsg = directMsg || inputValue.trim();
        if (!userMsg || isLoading) return;

        setInputValue('');
        setMessages(prev => [...prev, { id: Date.now(), sender: 'user', text: userMsg }]);
        setIsLoading(true);

        abortControllerRef.current = new AbortController();

        try {
            const response = await api.post('/AiChat/message', { message: userMsg, language }, {
                signal: abortControllerRef.current.signal
            });
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: response.data.response }]);
        } catch (error) {
            if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
                setMessages(prev => [...prev, { 
                    id: Date.now() + 1, 
                    sender: 'bot', 
                    text: language === 'fr' ? 'Génération arrêtée.' : 'Generation stopped.' 
                }]);
            } else {
                console.error('Chat API Error:', error);
                
                let errorMessage = language === 'fr' 
                    ? 'Désolé, une erreur est survenue lors de la communication avec l\'IA.' 
                    : 'Sorry, an error occurred while communicating with the AI.';
                    
                const details = error.response?.data?.details || '';
                
                if (details.includes('TooManyRequests') || details.includes('429')) {
                    errorMessage = language === 'fr' 
                        ? 'Désolé, la limite de requêtes gratuite a été atteinte. Veuillez patienter environ une minute avant de réessayer.' 
                        : 'Sorry, the free tier rate limit has been reached. Please wait about a minute before trying again.';
                } else if (details.includes('ServiceUnavailable') || details.includes('503')) {
                    errorMessage = language === 'fr'
                        ? 'Désolé, l\'API est temporairement surchargée par une forte demande. Veuillez réessayer plus tard.'
                        : 'Sorry, the API is temporarily overloaded due to high demand. Please try again later.';
                } else if (details.includes('PaymentRequired') || details.includes('402')) {
                    errorMessage = language === 'fr'
                        ? 'Désolé, votre compte OpenRouter n\'a pas assez de crédits.'
                        : 'Sorry, your OpenRouter account does not have enough credits.';
                }

                setMessages(prev => [...prev, { 
                    id: Date.now() + 1, 
                    sender: 'bot', 
                    text: errorMessage
                }]);
            }
        } finally {
            setIsLoading(false);
            abortControllerRef.current = null;
        }
    };

    const handleStop = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
    };

    return (
        <div className="w-full h-[calc(100vh-120px)] px-8 pb-8 flex flex-col">
            <div className="flex items-center space-x-4 mb-6 shrink-0">
                <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <MessageCircle className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h2 className="text-4xl font-bold text-secondary tracking-tight">TimeSync Chat</h2>
                    <p className="text-gray-500 text-lg">{language === 'fr' ? 'Discutez avec votre assistant IA' : 'Chat with your AI assistant'}</p>
                </div>
            </div>

            <div className="flex-1 glass rounded-[2.5rem] p-6 border border-white/50 shadow-xl flex flex-col min-h-0">
                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6 rounded-2xl bg-white/30 dark:bg-slate-800/30">
                    {messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-1 ${msg.sender === 'user' ? 'bg-blue-100 text-blue-600 ml-4 shadow-sm' : 'bg-indigo-100 text-indigo-600 mr-4 shadow-sm'}`}>
                                    {msg.sender === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                                </div>
                                <div className={`p-4 rounded-2xl text-[15px] shadow-md ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-gray-100 dark:border-slate-700 rounded-tl-none'}`}>
                                    {msg.sender === 'bot' ? renderFormattedText(msg.text) : msg.text}
                                </div>
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="flex max-w-[80%] flex-row">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-1 bg-indigo-100 text-indigo-600 mr-4 shadow-sm">
                                    <Bot className="w-5 h-5" />
                                </div>
                                <div className="p-4 rounded-2xl text-[15px] shadow-md bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-tl-none flex items-center">
                                    <Loader2 className="w-5 h-5 animate-spin text-indigo-600 mr-3" />
                                    <span className="text-slate-500 font-medium">Gemini réfléchit...</span>
                                </div>
                            </div>
                        </div>
                    )}
                    {!isLoading && messages.length > 0 && messages[messages.length - 1].sender === 'bot' && (
                        <div className="flex flex-col gap-3 mt-6">
                            <p className="text-sm font-bold text-gray-500 uppercase ml-2 mb-1">{language === 'fr' ? 'Questions suggérées' : 'Suggested questions'}</p>
                            <div className="flex flex-wrap gap-3">
                                {defaultQuestions.map((q, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSendMessage(null, q)}
                                        className="text-left text-[15px] bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-5 py-3 rounded-2xl hover:bg-indigo-50 dark:hover:bg-indigo-900/50 transition-colors shadow-sm font-medium"
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="mt-6 shrink-0">
                    <form onSubmit={handleSendMessage} className="flex relative items-center">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={language === 'fr' ? 'Poser une question...' : 'Ask a question...'}
                            className="w-full pl-6 pr-16 py-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl text-lg shadow-sm focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 dark:text-white transition-all outline-none"
                        />
                        {isLoading ? (
                            <button 
                                type="button"
                                onClick={handleStop}
                                className="absolute right-3 p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors shadow-md flex items-center justify-center group"
                                title={language === 'fr' ? 'Arrêter' : 'Stop'}
                            >
                                <Square className="w-5 h-5 fill-current" />
                            </button>
                        ) : (
                            <button 
                                type="submit"
                                disabled={!inputValue.trim()}
                                className="absolute right-3 p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-md disabled:opacity-50 disabled:hover:bg-blue-600 flex items-center justify-center"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ManagerChatPage;
