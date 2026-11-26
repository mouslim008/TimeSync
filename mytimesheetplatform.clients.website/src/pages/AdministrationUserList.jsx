import React, { useEffect, useState } from 'react';
import { 
    Users, 
    Search, 
    Filter, 
    MoreVertical, 
    Edit2, 
    Trash2, 
    Eye, 
    Mail, 
    Phone as PhoneIcon, 
    Calendar, 
    Hash, 
    Shield,
    CheckCircle,
    XCircle,
    AlertCircle,
    X
} from 'lucide-react';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';
import apiLateral from '../apiLateral';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdministrationUserList() {
    const { t } = useThemeLanguage();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    
    // Modal states
    const [selectedUser, setSelectedUser] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    
    // Edit form state
    const [editForm, setEditForm] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        matricule: '',
        hireDate: '',
        newPassword: ''
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await apiLateral.get('/User');
            setUsers(res.data?.items || res.data?.Items || (Array.isArray(res.data) ? res.data : []));
            setLoading(false);
        } catch (e) {
            setStatus({ type: 'error', message: t('userList.loadError') || 'Failed to load users.' });
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async () => {
        if (!selectedUser) return;
        setStatus({ type: 'loading', message: t('userList.deleting') || 'Deleting user...' });
        try {
            const res = await apiLateral.delete(`/User/${selectedUser.id}`);
            if (res.data?.isSuccess || res.data?.IsSuccess) {
                setStatus({ type: 'success', message: t('userList.deleteSuccess') });
                setUsers(users.filter(u => u.id !== selectedUser.id));
                setIsDeleteModalOpen(false);
                setSelectedUser(null);
            } else {
                setStatus({ type: 'error', message: res.data?.warningMessage || t('userList.deleteError') });
            }
        } catch (e) {
            setStatus({ type: 'error', message: t('userList.deleteError') });
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;
        setStatus({ type: 'loading', message: t('userList.updating') || 'Updating user...' });
        try {
            const res = await apiLateral.put(`/User/${selectedUser.id}`, {
                FirstName: editForm.firstName,
                LastName: editForm.lastName,
                Email: editForm.email,
                Phone: editForm.phone,
                Matricule: editForm.matricule,
                HireDate: editForm.hireDate
            });
            
            if (res.data?.isSuccess || res.data?.IsSuccess) {
                // Also reset password if provided
                if (editForm.newPassword && editForm.newPassword.trim() !== '') {
                    try {
                        const resetRes = await apiLateral.post(`/User/${selectedUser.id}/reset-password`, { 
                            newPassword: editForm.newPassword,
                            confirmPassword: editForm.newPassword
                        });
                        
                        if (!resetRes.data?.isSuccess && !resetRes.data?.IsSuccess) {
                             throw new Error(resetRes.data?.warningMessage || 'Password reset failed');
                        }
                    } catch (pwdErr) {
                        console.error('Password reset failed', pwdErr);
                        setStatus({ type: 'error', message: t('userList.updateSuccess') + ' but ' + (pwdErr.message || t('userList.pwdResetError') || 'Password reset failed.') });
                        return;
                    }
                }
                setStatus({ type: 'success', message: t('userList.updateSuccess') });
                fetchData();
                setIsEditModalOpen(false);
            } else {
                setStatus({ type: 'error', message: res.data?.warningMessage || t('userList.updateError') });
            }
        } catch (e) {
            setStatus({ type: 'error', message: t('userList.updateError') });
        }
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setEditForm({
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            email: user.email || '',
            phone: user.phone || '',
            matricule: user.matricule || '',
            hireDate: user.hireDate ? user.hireDate.split('T')[0] : '',
            newPassword: ''
        });
        setIsEditModalOpen(true);
    };

    const filteredUsers = users.filter(u => {
        const isSystemAdmin = u.email === 'Admin@gmail.com';
        
        if (isSystemAdmin) return false;

        const searchMatch = (u.firstName + ' ' + u.lastName + ' ' + u.email).toLowerCase().includes(searchTerm.toLowerCase());
        return searchMatch;
    });

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div className="glass rounded-3xl p-8 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-secondary tracking-tight">{t('userList.title')}</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" /> {t('userList.subtitle')}
                    </p>
                </div>
                
                <div className="relative w-full md:w-96 group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                    <input 
                        type="text" 
                        placeholder={t('userList.searchPlaceholder') || 'Search by name or email...'}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white/70 dark:bg-slate-800/50 border border-gray-100 dark:border-slate-700 rounded-2xl shadow-inner focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-secondary"
                    />
                </div>
            </div>

            {/* Status messages */}
            <AnimatePresence>
                {status.message && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-4 rounded-2xl flex items-center gap-4 shadow-lg ${
                            status.type === 'success' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' :
                            status.type === 'error' ? 'bg-rose-50 border border-rose-100 text-rose-700' : 'bg-sky-50 border border-sky-100 text-sky-700'
                        }`}
                    >
                        {status.type === 'success' ? <CheckCircle className="w-6 h-6" /> : 
                         status.type === 'error' ? <AlertCircle className="w-6 h-6" /> : <Shield className="w-6 h-6 animate-pulse" />}
                        <span className="font-bold">{status.message}</span>
                        <button onClick={() => setStatus({type: '', message: ''})} className="ml-auto p-1 hover:bg-black/5 rounded-full">
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Cards Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="glass rounded-3xl h-64 animate-pulse bg-gray-100/50"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredUsers.map((user, idx) => (
                        <motion.div 
                            key={user.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            className="glass rounded-[2rem] overflow-hidden group hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative border border-white/50"
                        >
                            <div className="h-3 bg-gradient-to-r from-primary/40 to-secondary/40 w-full" />
                            <div className="p-8 space-y-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-black shadow-xl">
                                            {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black text-secondary leading-tight">{user.firstName} {user.lastName}</h3>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {user.roles?.map((role, rIdx) => (
                                                    <span key={rIdx} className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-full tracking-wider">
                                                        {role.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 group-hover:text-secondary transition-colors">
                                        <div className="p-2 bg-gray-50 dark:bg-slate-700/50 rounded-xl"><Mail className="w-4 h-4" /></div>
                                        <span className="text-sm font-semibold truncate">{user.email}</span>
                                    </div>
                                    {user.matricule && (
                                        <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 group-hover:text-secondary transition-colors">
                                            <div className="p-2 bg-gray-50 dark:bg-slate-700/50 rounded-xl"><Hash className="w-4 h-4" /></div>
                                            <span className="text-sm font-semibold">{user.matricule}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-6 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between gap-3">
                                    <button 
                                        onClick={() => { setSelectedUser(user); setIsViewModalOpen(true); }}
                                        className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-2xl text-secondary font-bold text-sm transition-all shadow-sm"
                                    >
                                        <Eye className="w-4 h-4" /> {t('userList.viewDetails') || 'Details'}
                                    </button>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => openEditModal(user)}
                                            className="p-3 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-2xl transition-all"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button 
                                            onClick={() => { setSelectedUser(user); setIsDeleteModalOpen(true); }}
                                            className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 rounded-2xl transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Modals */}
            <AnimatePresence>
                {/* Delete Confirmation Modal */}
                {isDeleteModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="absolute inset-0 bg-secondary/80 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="glass rounded-[2.5rem] p-10 max-w-md w-full relative z-10 shadow-2xl space-y-8"
                        >
                            <div className="w-20 h-20 bg-rose-50 rounded-3xl flex items-center justify-center mx-auto">
                                <Trash2 className="w-10 h-10 text-rose-500" />
                            </div>
                            <div className="text-center space-y-3">
                                <h2 className="text-3xl font-black text-secondary">{t('userList.confirmTitle') || 'Are you sure?'}</h2>
                                <p className="text-gray-500 dark:text-gray-400 font-medium">
                                    {t('userList.confirmMessage', { name: `${selectedUser?.firstName} ${selectedUser?.lastName}` }) || `You are about to permanently delete ${selectedUser?.firstName} ${selectedUser?.lastName}.`}
                                </p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => setIsDeleteModalOpen(false)} className="flex-1 py-4 bg-gray-100 dark:bg-slate-800 rounded-2xl font-bold text-secondary hover:bg-gray-200 dark:hover:bg-slate-700 transition-all">{t('userList.cancel')}</button>
                                <button onClick={handleDelete} className="flex-1 py-4 bg-rose-500 text-white rounded-2xl font-bold hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all">{t('userList.deleteForever') || 'Delete Forever'}</button>
                            </div>
                        </motion.div>
                    </div>
                )}

                {/* Edit Modal */}
                {isEditModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsEditModalOpen(false)}
                            className="absolute inset-0 bg-secondary/80 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }}
                            className="glass rounded-[2.5rem] p-10 max-w-2xl w-full relative z-10 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-3xl font-black text-secondary">{t('userList.editUser')}</h2>
                                <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all text-secondary"><X className="w-6 h-6" /></button>
                            </div>

                            <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">{t('createUser.name')}</label>
                                    <input 
                                        type="text" 
                                        value={editForm.firstName}
                                        onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Last Name</label>
                                    <input 
                                        type="text" 
                                        value={editForm.lastName}
                                        onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Email</label>
                                    <input 
                                        type="email" 
                                        value={editForm.email}
                                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Phone</label>
                                    <input 
                                        type="text" 
                                        value={editForm.phone}
                                        onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Matricule</label>
                                    <input 
                                        type="text" 
                                        value={editForm.matricule}
                                        onChange={(e) => setEditForm({...editForm, matricule: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-gray-400 ml-1">Hire Date</label>
                                    <input 
                                        type="date" 
                                        value={editForm.hireDate}
                                        onChange={(e) => setEditForm({...editForm, hireDate: e.target.value})}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-primary/10 outline-none font-bold text-secondary"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-slate-800">
                                    <label className="text-xs font-black uppercase tracking-widest text-primary ml-1">{t('userList.resetPassword') || 'Reset Password (Optional)'}</label>
                                    <p className="text-xs text-gray-500 mb-2 ml-1">Enter a new password here to reset it for this user. Leave blank to keep the current password.</p>
                                    <input 
                                        type="text" 
                                        placeholder="New password..."
                                        value={editForm.newPassword}
                                        onChange={(e) => setEditForm({...editForm, newPassword: e.target.value})}
                                        className="w-full px-6 py-4 bg-primary/5 border border-primary/20 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none font-bold text-primary"
                                    />
                                </div>
                                <div className="md:col-span-2 pt-6">
                                    <button type="submit" className="w-full py-5 gradient-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all">{t('userList.saveChanges')}</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}

                {/* View Modal */}
                {isViewModalOpen && selectedUser && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setIsViewModalOpen(false)}
                            className="absolute inset-0 bg-secondary/80 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="glass rounded-[2.5rem] p-10 max-w-2xl w-full relative z-10 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-3xl font-black text-secondary">{t('userList.userInfo')}</h2>
                                <button onClick={() => setIsViewModalOpen(false)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all text-secondary"><X className="w-6 h-6" /></button>
                            </div>

                            <div className="flex items-center gap-8 mb-10 pb-10 border-b border-gray-100">
                                <div className="w-32 h-32 rounded-[2rem] gradient-primary flex items-center justify-center text-white text-4xl font-black shadow-2xl">
                                    {selectedUser.firstName?.charAt(0)}{selectedUser.lastName?.charAt(0)}
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-4xl font-black text-secondary tracking-tight">{selectedUser.firstName} {selectedUser.lastName}</h3>
                                    <div className="flex gap-2">
                                        {selectedUser.roles?.map((role, idx) => (
                                            <span key={idx} className="px-4 py-1.5 bg-primary/10 text-primary text-xs font-black uppercase rounded-full tracking-widest">{role.name}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('userList.emailAddress')}</p>
                                    <p className="text-lg font-bold text-secondary flex items-center gap-2">
                                        <Mail className="w-5 h-5 text-primary/50" /> {selectedUser.email}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('userList.mobileNumber')}</p>
                                    <p className="text-lg font-bold text-secondary flex items-center gap-2">
                                        <PhoneIcon className="w-5 h-5 text-primary/50" /> {selectedUser.phone || t('userList.notSpecified')}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('userList.matricule') || 'Employee Matricule'}</p>
                                    <p className="text-lg font-bold text-secondary flex items-center gap-2">
                                        <Hash className="w-5 h-5 text-primary/50" /> {selectedUser.matricule || t('userList.na')}
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('userList.joinDate')}</p>
                                    <p className="text-lg font-bold text-secondary flex items-center gap-2">
                                        <Calendar className="w-5 h-5 text-primary/50" /> {selectedUser.hireDate ? new Date(selectedUser.hireDate).toLocaleDateString() : t('userList.na')}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-12 flex gap-4">
                                <button onClick={() => { setIsViewModalOpen(false); openEditModal(selectedUser); }} className="flex-1 py-5 gradient-primary text-white rounded-2xl font-black shadow-xl hover:shadow-primary/30 transition-all flex items-center justify-center gap-2">
                                    <Edit2 className="w-5 h-5" /> {t('userList.modifyProfile')}
                                </button>
                                <button onClick={() => { setIsViewModalOpen(false); setIsDeleteModalOpen(true); }} className="px-8 py-5 bg-rose-50 dark:bg-rose-900/20 text-rose-600 rounded-2xl font-black hover:bg-rose-100 dark:hover:bg-rose-900/30 transition-all">
                                    <Trash2 className="w-6 h-6" />
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
