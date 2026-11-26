import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import VoiceFileComposer from '../components/VoiceFileComposer';

const UserCollaboration = () => {
    const { user } = useAuth();
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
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
        <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex items-center space-x-4">
                <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Collaboration', 'Collaboration')}</h2>
                    <p className="text-gray-500 font-medium">
                        {tr(
                            'Chat locally with admins and super admin. Attachments are managed in Work Attachments.',
                            'Discutez localement avec les admins et super admin. Les pieces jointes sont gerees dans Work Attachments.'
                        )}
                    </p>
                </div>
            </div>

            <div className="glass rounded-[2.5rem] p-10 border border-white/50 shadow-xl space-y-8 flex flex-col h-full">
                <div className="flex items-center space-x-3">
                    <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl">
                        <MessageSquare className="w-6 h-6" />
                    </div>
                    <h2 className="text-2xl font-bold text-secondary tracking-tight">{tr('Team Chat', 'Chat equipe')}</h2>
                </div>

                <div className="flex-1 space-y-4 overflow-y-auto pr-4 max-h-[460px]">
                    {messages.map((msg) => {
                        const mine = msg.sender_id === user?.id;
                        return (
                            <div key={msg.id} className={`flex items-start ${mine ? 'justify-end' : 'justify-start'}`}>
                                <div className={`${mine ? 'gradient-primary text-white rounded-tr-none' : 'bg-gray-50 text-secondary rounded-tl-none border border-gray-100'} p-4 rounded-2xl max-w-[80%]`}>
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
                                        {mine ? tr('You', 'Vous') : `${msg.sender_name} (${msg.sender_role})`} • {new Date(msg.created_at).toLocaleTimeString(language === 'fr' ? 'fr-FR' : 'en-US')}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                    {messages.length === 0 && (
                        <p className="text-gray-400 text-sm">{tr('No messages yet.', 'Aucun message pour le moment.')}</p>
                    )}
                </div>

                <div className="pt-6 border-t border-gray-100">
                    <VoiceFileComposer
                        onSent={loadMessages}
                        placeholder={tr('Type your message...', 'Tapez votre message...')}
                    />
                </div>
            </div>
        </div>
    );
};

export default UserCollaboration;
