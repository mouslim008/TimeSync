import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import VoiceFileComposer from '../components/VoiceFileComposer';

const TeamChat = () => {
    const { user } = useAuth();
    const { t, language } = useThemeLanguage();
    const [messages, setMessages] = useState([]);

    const loadMessages = async () => {
        try {
            const res = await api.get('/chat/messages');
            setMessages(res.data || []);
        } catch (err) {
            console.error('Failed to load chat messages', err);
        }
    };

    useEffect(() => {
        loadMessages();
        const intervalId = setInterval(loadMessages, 5000);
        return () => clearInterval(intervalId);
    }, []);

    const getVoiceUrl = (msg) => msg.voice_url || msg.audio_url || msg.voiceUrl || null;
    const getFileUrl = (msg) => msg.file_url || msg.attachment_url || msg.fileUrl || null;
    const getFileName = (msg) => msg.file_name || msg.filename || 'Attachment';

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex items-center space-x-4">
                <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-secondary tracking-tight">{t('teamChat.title')}</h2>
                    <p className="text-gray-500">{t('teamChat.subtitle')}</p>
                </div>
            </div>

            <div className="glass rounded-[2.5rem] p-8 border border-white/50 shadow-xl space-y-6">
                <div className="space-y-4 max-h-[520px] overflow-y-auto pr-2">
                    {messages.map((msg) => {
                        const mine = msg.sender_id === user?.id;
                        return (
                            <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                                <div className={`${mine ? 'gradient-primary text-white rounded-tr-none' : 'bg-gray-50 border border-gray-100 text-secondary rounded-tl-none'} p-4 rounded-2xl max-w-[85%]`}>
                                    <p className="text-sm font-medium">{msg.message}</p>
                                    {getVoiceUrl(msg) && (
                                        <audio controls className="mt-3 w-full">
                                            <source src={getVoiceUrl(msg)} />
                                        </audio>
                                    )}
                                    {getFileUrl(msg) && (
                                        <a
                                            href={getFileUrl(msg)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className={`mt-2 inline-block text-xs underline ${mine ? 'text-white/90' : 'text-primary'}`}
                                        >
                                            {getFileName(msg)}
                                        </a>
                                    )}
                                    <span className={`text-[10px] mt-2 block font-bold uppercase ${mine ? 'text-white/70' : 'text-gray-400'}`}>
                                        {mine ? t('teamChat.you') : `${msg.sender_name} (${msg.sender_role})`} • {new Date(msg.created_at).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US')}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                    {messages.length === 0 && <p className="text-gray-400 text-sm">{t('teamChat.empty')}</p>}
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <VoiceFileComposer
                        onSent={loadMessages}
                        placeholder={t('teamChat.placeholder')}
                    />
                </div>
            </div>
        </div>
    );
};

export default TeamChat;
