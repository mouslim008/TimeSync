import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Search, ArrowLeft, Mail, Phone, Calendar, Info, Trash2, Edit2, X, CheckCircle2, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useThemeLanguage } from '../ThemeLanguageContext';

const AdminList = () => {
    const [admins, setAdmins] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAdmin, setSelectedAdmin] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({});
    const [status, setStatus] = useState({ type: '', message: '' });
    const { t, language } = useThemeLanguage();
    const navigate = useNavigate();

    const fetchAdmins = async () => {
        try {
            const response = await api.get('/users-by-role/admin');
            setAdmins(response.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchAdmins();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm(t('adminList.confirmDelete'))) {
            try {
                await api.delete(`/users/${id}`);
                setAdmins(admins.filter(a => a.id !== id));
                setSelectedAdmin(null);
                alert(t('adminList.deleteSuccess'));
            } catch (err) {
                alert(t('adminList.deleteError'));
            }
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/users/${selectedAdmin.id}`, editForm);
            setStatus({ type: 'success', message: t('adminList.updateSuccess') });
            setIsEditing(false);
            fetchAdmins();
            setSelectedAdmin({ ...selectedAdmin, ...editForm });
        } catch (err) {
            setStatus({ type: 'error', message: t('adminList.updateError') });
        }
    };

    const filteredAdmins = admins.filter(admin => 
        admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            {/* Detail/Edit Modal */}
            <AnimatePresence>
                {selectedAdmin && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-white rounded-[2.5rem] p-8 shadow-2xl w-full max-w-2xl relative overflow-hidden"
                        >
                            <button 
                                onClick={() => { setSelectedAdmin(null); setIsEditing(false); setStatus({type:'', message:''}); }}
                                className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>

                            <div className="flex items-center space-x-4 mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-emerald-500 flex items-center justify-center text-white text-2xl font-bold">
                                    {selectedAdmin.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold text-secondary">{isEditing ? t('adminList.editAdmin') : t('adminList.adminInfo')}</h3>
                                    <p className="text-gray-500 font-medium">@{selectedAdmin.username}</p>
                                </div>
                            </div>

                            {!isEditing ? (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.fullName')}</p>
                                            <p className="text-lg font-bold text-secondary">{selectedAdmin.name}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.emailAddress')}</p>
                                            <p className="text-lg font-bold text-secondary">{selectedAdmin.email}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.mobileNumber')}</p>
                                            <p className="text-lg font-bold text-secondary">{selectedAdmin.mobile || t('adminList.na')}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.gender')}</p>
                                            <p className="text-lg font-bold text-secondary capitalize">{selectedAdmin.gender || t('adminList.notSpecified')}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.birthDate')}</p>
                                            <p className="text-lg font-bold text-secondary">{selectedAdmin.birthdate ? new Date(selectedAdmin.birthdate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US') : t('adminList.na')}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('adminList.joinDate')}</p>
                                            <p className="text-lg font-bold text-secondary">{selectedAdmin.date_of_joining ? new Date(selectedAdmin.date_of_joining).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US') : t('adminList.na')}</p>
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-gray-100 flex space-x-4">
                                        <button
                                            onClick={() => {
                                                setEditForm(selectedAdmin);
                                                setIsEditing(true);
                                            }}
                                            className="flex-1 py-4 bg-amber-50 text-amber-600 rounded-2xl font-bold hover:bg-amber-100 transition-all flex items-center justify-center space-x-2"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                            <span>{t('adminList.modifyProfile')}</span>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(selectedAdmin.id)}
                                            className="flex-1 py-4 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-all flex items-center justify-center space-x-2"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                            <span>{t('adminList.deleteAdmin')}</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleUpdate} className="space-y-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.fullName')}</label>
                                            <input
                                                type="text"
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.username')}</label>
                                            <input
                                                type="text"
                                                value={editForm.username}
                                                onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.email')}</label>
                                            <input
                                                type="email"
                                                value={editForm.email}
                                                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.mobile')}</label>
                                            <input
                                                type="text"
                                                value={editForm.mobile || ''}
                                                onChange={(e) => setEditForm({...editForm, mobile: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.gender')}</label>
                                            <select
                                                value={editForm.gender || ''}
                                                onChange={(e) => setEditForm({...editForm, gender: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                            >
                                                <option value="">{t('adminList.selectGender')}</option>
                                                <option value="male">{t('adminList.male')}</option>
                                                <option value="female">{t('adminList.female')}</option>
                                                <option value="other">{t('adminList.other')}</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.birthDate')}</label>
                                            <input
                                                type="date"
                                                value={editForm.birthdate ? editForm.birthdate.split('T')[0] : ''}
                                                onChange={(e) => setEditForm({...editForm, birthdate: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-400 uppercase ml-1">{t('adminList.joinDate')}</label>
                                            <input
                                                type="date"
                                                value={editForm.date_of_joining ? editForm.date_of_joining.split('T')[0] : ''}
                                                onChange={(e) => setEditForm({...editForm, date_of_joining: e.target.value})}
                                                className="w-full px-6 py-3 bg-gray-50 border border-gray-100 rounded-xl focus:ring-4 focus:ring-emerald-500/10 outline-none"
                                            />
                                        </div>
                                    </div>

                                    {status.message && (
                                        <div className={`p-4 rounded-xl flex items-center space-x-2 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                            <CheckCircle2 className="w-5 h-5" />
                                            <span className="font-bold text-sm">{status.message}</span>
                                        </div>
                                    )}

                                    <div className="flex space-x-4">
                                        <button
                                            type="submit"
                                            className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all"
                                        >
                                            {t('adminList.saveChanges')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            className="px-8 py-4 bg-gray-50 text-gray-400 rounded-2xl font-bold hover:bg-gray-100 transition-all"
                                        >
                                            {t('adminList.cancel')}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <button 
                        onClick={() => navigate(-1)}
                        className="p-3 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 transition-all text-gray-400 hover:text-emerald-500"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg text-white">
                        <Shield className="w-8 h-8" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-secondary tracking-tight">{t('adminList.title')}</h2>
                        <p className="text-gray-500 font-medium">{t('adminList.subtitle')}</p>
                    </div>
                </div>
                <div className="relative group max-w-md w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        type="text"
                        placeholder={t('adminList.search')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all shadow-sm font-medium"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAdmins.map((admin, idx) => (
                    <motion.div
                        key={admin.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="glass rounded-[2rem] p-8 border border-white/50 shadow-xl hover:shadow-2xl transition-all group"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white text-xl font-bold">
                                {admin.name.charAt(0)}
                            </div>
                            <button
                                onClick={() => setSelectedAdmin(admin)}
                                className="p-3 bg-gray-50 text-gray-400 rounded-xl hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                            >
                                <Info className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="space-y-1 mb-6">
                            <h3 className="font-bold text-secondary text-xl">{admin.name}</h3>
                            <p className="text-sm text-gray-400 font-medium flex items-center space-x-1">
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>@{admin.username}</span>
                            </p>
                        </div>

                        <div className="space-y-3 pt-6 border-t border-gray-50">
                            <div className="flex items-center space-x-3 text-gray-500 text-sm">
                                <Mail className="w-4 h-4 text-emerald-500/40" />
                                <span className="truncate font-medium">{admin.email}</span>
                            </div>
                            <div className="flex items-center space-x-3 text-gray-500 text-sm">
                                <Phone className="w-4 h-4 text-emerald-500/40" />
                                <span className="font-medium">{admin.mobile || t('adminList.na')}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            
            {filteredAdmins.length === 0 && (
                <div className="text-center py-20 glass rounded-[2rem]">
                    <Shield className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-400 font-medium text-lg">{t('adminList.empty')}</p>
                </div>
            )}
        </div>
    );
};

export default AdminList;
