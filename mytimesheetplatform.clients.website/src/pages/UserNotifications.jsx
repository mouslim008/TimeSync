import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Info, Clock, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import api from '../api';
import { useThemeLanguage } from '../ThemeLanguageContext';

const UserNotifications = () => {
    const [notifications, setNotifications] = useState([]);
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            console.log('UserNotifications: fetching notifications from api...');
            const response = await api.get('/Notification/me');
            console.log('UserNotifications: notifications response:', response);
            const raw = response.data;
            const items = raw?.items ?? raw?.Items ?? [];
            console.log('UserNotifications: notifications items:', items);
            setNotifications(items);
        } catch (err) {
            console.error('UserNotifications: Error fetching notifications:', err);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await api.post(`/Notification/mark-as-read/${id}`);
            setNotifications(prev => prev.map(n => 
                (n.id === id || n.Id === id) ? { ...n, isRead: true, IsRead: true } : n
            ));
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/Notification/${id}`);
            setNotifications(prev => prev.filter(n => (n.id ?? n.Id) !== id));
        } catch (err) {
            console.error('Error deleting notification:', err);
        }
    };

    return (
        <div className="w-full h-full flex flex-col space-y-8 px-8">
            <div className="flex items-center space-x-5">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-500/30 rotate-3 hover:rotate-0 transition-all duration-300">
                    <Bell className="w-10 h-10 text-white" />
                </div>
                <div>
                    <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-slate-500 dark:from-white dark:to-slate-400 tracking-tight pb-1">{tr('Notifications', 'Notifications')}</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-lg font-medium mt-1">{tr('Stay updated with your latest alerts and reminders', 'Restez informé de vos dernières alertes et rappels')}</p>
                </div>
            </div>

            <div className="space-y-4 flex-1 overflow-y-auto min-h-0">
                {notifications.length === 0 ? (
                    <div className="text-center py-20 glass rounded-[2.5rem]">
                        <Bell className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                        <p className="text-gray-400 font-medium text-lg">{tr('No notifications yet', 'Aucune notification pour le moment')}</p>
                    </div>
                ) : (
                    notifications.map((n, idx) => {
                        const isRead = n.isRead ?? n.IsRead;
                        const title = n.title ?? n.Title;
                        const message = n.message ?? n.Message;
                        const date = n.creationDate ?? n.CreationDate ?? n.createdDate ?? n.CreatedDate;
                        return (
                            <motion.div
                                key={n.id ?? n.Id}
                                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: idx * 0.05, duration: 0.4, ease: "easeOut" }}
                                className={`group relative glass p-6 rounded-[2rem] border transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 flex items-start space-x-5 ${!isRead ? 'border-blue-400/40 bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-900/10' : 'border-slate-200/50 bg-white/40 dark:border-slate-700/50 dark:bg-slate-800/40'}`}
                            >
                                {/* Unread indicator */}
                                {!isRead && (
                                    <div className="absolute top-8 left-0 w-1.5 h-12 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.6)]"></div>
                                )}

                                <div className={`p-4 rounded-2xl shadow-inner transition-colors duration-300 ${isRead ? 'bg-slate-100/80 text-slate-400 dark:bg-slate-700/50 dark:text-slate-500' : 'bg-white shadow-md text-blue-500 dark:bg-slate-800'}`}>
                                    <Info className="w-7 h-7" />
                                </div>
                                
                                <div className="flex-1 mt-1">
                                    <h3 className={`font-bold text-xl transition-colors duration-300 ${!isRead ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-200'}`}>{title}</h3>
                                    <p className="text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{message}</p>
                                    <div className="flex items-center space-x-2 text-slate-500 mt-4 bg-slate-50/50 dark:bg-slate-800/50 inline-flex px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-700">
                                        <Clock className="w-4 h-4" />
                                        <span className="text-xs font-bold uppercase tracking-wider">{new Date(date).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                                    </div>
                                </div>
                                
                                <div className="flex items-center space-x-3 shrink-0 opacity-90 group-hover:opacity-100 transition-opacity duration-300 mt-2">
                                    {!isRead && (
                                        <button
                                            onClick={() => handleMarkAsRead(n.id ?? n.Id)}
                                            className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-400 to-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:-translate-y-0.5 transition-all duration-300"
                                        >
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span>{tr('Mark as read', 'Marquer comme lu')}</span>
                                        </button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(n.id ?? n.Id)}
                                        className="p-2.5 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white shadow-sm hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 border border-red-100 dark:bg-red-900/20 dark:border-red-900/50 dark:hover:bg-red-500"
                                        title={tr('Delete', 'Supprimer')}
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default UserNotifications;
