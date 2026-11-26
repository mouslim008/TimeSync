import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, Square } from 'lucide-react';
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

const ChatWidget = () => {
    const { language } = useThemeLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, sender: 'bot', text: language === 'fr' ? 'Bonjour ! Je suis votre assistant IA. Comment puis-je vous aider aujourd\'hui ?' : 'Hello! I am your AI assistant. How can I help you today?' }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState({ x: window.innerWidth - 380, y: window.innerHeight - 520 });
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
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

    const widgetRef = useRef(null);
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
    }, [messages, isOpen]);

    // Ensure widget stays on screen on resize
    useEffect(() => {
        const handleResize = () => {
            setPosition(prev => ({
                x: Math.min(Math.max(0, prev.x), window.innerWidth - 360),
                y: Math.min(Math.max(0, prev.y), window.innerHeight - 500)
            }));
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleMouseDown = (e) => {
        if (!isOpen) return; // Only drag when open, or make the button draggable too
        setIsDragging(true);
        setDragOffset({
            x: e.clientX - position.x,
            y: e.clientY - position.y
        });
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        const newX = e.clientX - dragOffset.x;
        const newY = e.clientY - dragOffset.y;
        
        // Boundaries
        const boundedX = Math.min(Math.max(0, newX), window.innerWidth - 360);
        const boundedY = Math.min(Math.max(0, newY), window.innerHeight - 500);
        
        setPosition({ x: boundedX, y: boundedY });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, position, dragOffset]);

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

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform duration-300 z-50 group"
            >
                <MessageCircle className="w-6 h-6 group-hover:animate-pulse" />
            </button>
        );
    }

    return (
        <div 
            ref={widgetRef}
            className="fixed z-50 flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-slate-700 resize"
            style={{ 
                left: `${position.x}px`, 
                top: `${position.y}px`,
                width: '380px',
                height: '550px',
                minWidth: '300px',
                minHeight: '400px',
                maxWidth: '800px',
                maxHeight: '800px',
                boxShadow: isDragging ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)' : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}
        >
            {/* Header (Draggable Area) */}
            <div 
                onMouseDown={handleMouseDown}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex justify-between items-center cursor-move select-none"
            >
                <div className="flex items-center text-white">
                    <Bot className="w-6 h-6 mr-2" />
                    <h3 className="font-bold">TimeSync Chat</h3>
                </div>
                <button 
                    onClick={() => setIsOpen(false)}
                    className="text-white hover:bg-white/20 p-1 rounded-lg transition-colors cursor-pointer"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-800/50">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${msg.sender === 'user' ? 'bg-blue-100 text-blue-600 ml-2' : 'bg-indigo-100 text-indigo-600 mr-2'}`}>
                                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                            </div>
                            <div className={`p-3 rounded-2xl text-sm shadow-sm ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-gray-100 dark:border-slate-700 rounded-tl-none'}`}>
                                {msg.sender === 'bot' ? renderFormattedText(msg.text) : msg.text}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex max-w-[85%] flex-row">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 bg-indigo-100 text-indigo-600 mr-2">
                                <Bot className="w-4 h-4" />
                            </div>
                            <div className="p-3 rounded-2xl text-sm bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-tl-none flex items-center">
                                <Loader2 className="w-4 h-4 animate-spin text-indigo-600 mr-2" />
                                <span className="text-slate-500">Gemini réfléchit...</span>
                            </div>
                        </div>
                    </div>
                )}
                {!isLoading && messages.length > 0 && messages[messages.length - 1].sender === 'bot' && (
                    <div className="flex flex-col gap-2 mt-4">
                        <p className="text-xs font-bold text-gray-500 uppercase ml-2 mb-1">{language === 'fr' ? 'Questions suggérées' : 'Suggested questions'}</p>
                        <div className="flex flex-col gap-2">
                            {defaultQuestions.map((q, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleSendMessage(null, q)}
                                    className="text-left text-sm bg-white dark:bg-slate-800 border border-indigo-100 dark:border-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-4 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/50 transition-colors shadow-sm font-medium"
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
            <div className="p-3 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800">
                <form onSubmit={handleSendMessage} className="flex relative">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={language === 'fr' ? 'Poser une question...' : 'Ask a question...'}
                        className="w-full pl-4 pr-12 py-3 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 dark:text-white transition-shadow"
                    />
                    {isLoading ? (
                        <button 
                            type="button"
                            onClick={handleStop}
                            className="absolute right-2 top-1.5 bottom-1.5 p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center group"
                            title={language === 'fr' ? 'Arrêter' : 'Stop'}
                        >
                            <Square className="w-4 h-4 fill-current" />
                        </button>
                    ) : (
                        <button 
                            type="submit"
                            disabled={!inputValue.trim()}
                            className="absolute right-2 top-1.5 bottom-1.5 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:hover:bg-blue-600 flex items-center justify-center"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
};

export default ChatWidget;
