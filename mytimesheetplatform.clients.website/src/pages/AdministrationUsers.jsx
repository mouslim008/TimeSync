import React, { useState } from 'react';
import { UserPlus, Mail, Lock, Phone, User, Shield, CheckCircle, AlertCircle, Calendar, Hash } from 'lucide-react';
import { useThemeLanguage } from '../ThemeLanguageContext';
import apiLateral from '../apiLateral';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdministrationUsers() {
    const { t } = useThemeLanguage();
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState({ type: '', message: '' });
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        matricule: '',
        hireDate: '',
        role: 'Employee'
    });

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setStatus({ type: 'loading', message: 'Creating user profile...' });

        try {
            const res = await apiLateral.post('/User', {
                FirstName: formData.firstName,
                LastName: formData.lastName,
                Email: formData.email,
                Password: formData.password,
                Phone: formData.phone,
                Matricule: formData.matricule,
                HireDate: formData.hireDate,
                Role: formData.role
            });

            if (res.data?.isSuccess || res.data?.IsSuccess) {
                setStatus({ type: 'success', message: 'User account created successfully! They can now log in.' });
                setFormData({
                    firstName: '',
                    lastName: '',
                    email: '',
                    password: '',
                    phone: '',
                    matricule: '',
                    hireDate: '',
                    role: 'EMPLOYEE'
                });
            } else {
                setStatus({ type: 'error', message: res.data?.warningMessage || 'Failed to create user account.' });
            }
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.message || 'Server connection failed.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full space-y-12">
            <div className="glass rounded-[3rem] p-12 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-10 border border-white/50 w-full">
                <div className="space-y-4 text-center md:text-left">
                    <h1 className="text-4xl font-black text-secondary tracking-tight">Create New User</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium max-w-md">Provision a new account with specific system roles and organizational data.</p>
                </div>
                <div className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center text-white shadow-2xl">
                    <UserPlus className="w-12 h-12" />
                </div>
            </div>

            <AnimatePresence mode="wait">
                {status.message && (
                    <motion.div 
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className={`p-6 rounded-3xl flex items-center gap-4 shadow-xl ${
                            status.type === 'success' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' :
                            status.type === 'error' ? 'bg-rose-50 border border-rose-100 text-rose-700' : 'bg-sky-50 border border-sky-100 text-sky-700'
                        }`}
                    >
                        {status.type === 'success' ? <CheckCircle className="w-8 h-8" /> : 
                         status.type === 'error' ? <AlertCircle className="w-8 h-8" /> : <Shield className="w-8 h-8 animate-pulse" />}
                        <div>
                            <p className="font-black uppercase tracking-widest text-[10px] mb-1 opacity-60">System Status</p>
                            <p className="font-bold">{status.message}</p>
                        </div>
                        <button onClick={() => setStatus({type: '', message: ''})} className="ml-auto p-2 hover:bg-black/5 rounded-full transition-colors">✕</button>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={onSubmit} className="glass rounded-[3rem] p-12 shadow-2xl border border-white/50 grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">First Name</label>
                    <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="text" required
                            value={formData.firstName}
                            onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="John"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Last Name</label>
                    <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="text" required
                            value={formData.lastName}
                            onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="Doe"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Email Address</label>
                    <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="email" required
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="john.doe@company.com"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Initial Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="password" required
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Phone Number</label>
                    <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="text"
                            value={formData.phone}
                            onChange={(e) => setFormData({...formData, phone: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="+33 6 00 00 00 00"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Employee Matricule</label>
                    <div className="relative group">
                        <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="text"
                            value={formData.matricule}
                            onChange={(e) => setFormData({...formData, matricule: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                            placeholder="EMP-2024-001"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Hire Date</label>
                    <div className="relative group">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <input 
                            type="date"
                            value={formData.hireDate}
                            onChange={(e) => setFormData({...formData, hireDate: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all"
                        />
                    </div>
                </div>

                <div className="space-y-3">
                    <label className="text-xs font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Primary Role</label>
                    <div className="relative group">
                        <Shield className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-primary transition-colors" />
                        <select 
                            value={formData.role}
                            onChange={(e) => setFormData({...formData, role: e.target.value})}
                            className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-slate-900/50 border border-transparent focus:border-primary/30 rounded-2xl outline-none font-bold text-secondary transition-all appearance-none cursor-pointer"
                        >
                            <option value="Employee">Employee</option>
                            <option value="Manager">Manager</option>
                            <option value="HR">HR</option>
                        </select>
                    </div>
                </div>

                <div className="md:col-span-2 pt-6">
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full py-5 gradient-primary text-white rounded-3xl font-black text-lg shadow-2xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0"
                    >
                        {loading ? 'Creating Account...' : 'Create User Account'}
                    </button>
                </div>
            </form>
        </div>
    );
}
