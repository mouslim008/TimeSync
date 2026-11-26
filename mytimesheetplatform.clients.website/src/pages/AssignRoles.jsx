import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, Shield, Users, CheckCircle2, AlertCircle, Trash2, Search, Briefcase } from 'lucide-react';
import apiLateral from '../apiLateral';
import { useThemeLanguage } from '../ThemeLanguageContext';

const AssignRoles = () => {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedRole, setSelectedRole] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [tableSearchTerm, setTableSearchTerm] = useState('');
    const [status, setStatus] = useState({ type: '', message: '' });
    const { t, language } = useThemeLanguage();
    const tr = (en, fr) => language === 'fr' ? fr : en;

    const fetchData = async () => {
        try {
            const [usersRes, rolesRes] = await Promise.all([
                apiLateral.get('/User'),
                apiLateral.get('/Role')
            ]);
            const usersData = usersRes.data?.items ?? usersRes.data ?? [];
            const rolesData = rolesRes.data?.items ?? rolesRes.data ?? [];
            setUsers(Array.isArray(usersData) ? usersData : []);
            setRoles(Array.isArray(rolesData) ? rolesData : []);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getRoleBadgeColor = (roleName) => {
        const name = (roleName || '').toLowerCase();
        if (name === 'administrator' || name === 'admin') return 'bg-purple-100 text-purple-700';
        if (name === 'manager') return 'bg-blue-100 text-blue-700';
        if (name === 'hr') return 'bg-pink-100 text-pink-700';
        return 'bg-emerald-100 text-emerald-700';
    };

    const handleAssign = async () => {
        if (!selectedUser || !selectedRole) {
            setStatus({ type: 'error', message: tr('Please select a user and a role.', 'Veuillez selectionner un utilisateur et un role.') });
            return;
        }

        try {
            await apiLateral.post(`/User/${selectedUser}/roles/${selectedRole}`);
            setStatus({ type: 'success', message: tr('Role assigned successfully!', 'Role assigne avec succes!') });
            setSelectedUser('');
            setSelectedRole('');
            fetchData();
        } catch (err) {
            setStatus({ type: 'error', message: tr('Failed to assign role.', 'Echec de l assignation du role.') });
        }
    };

    const handleRevoke = async (userId, roleId) => {
        try {
            await apiLateral.delete(`/User/${userId}/roles/${roleId}`);
            setStatus({ type: 'success', message: tr('Role revoked successfully!', 'Role retire avec succes!') });
            fetchData();
        } catch (err) {
            setStatus({ type: 'error', message: tr('Failed to revoke role.', 'Echec du retrait du role.') });
        }
    };

    const filteredUsers = users.filter(u => {
        const fullName = `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''} ${u.email ?? u.Email ?? ''}`.toLowerCase();
        return fullName.includes(searchTerm.toLowerCase());
    });

    const getUserRoles = (user) => {
        return user.roles ?? user.Roles ?? [];
    };

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <UserCheck className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Assign Roles', 'Assigner les roles')}</h2>
                        <p className="text-gray-500 font-medium">{tr('Assign Employee, Manager or HR role to users', 'Assigner un role Employe, Manager ou RH aux utilisateurs')}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass rounded-[2rem] p-10 border border-white/50 shadow-2xl space-y-8"
                >
                    <div className="space-y-4">
                        <label className="text-lg font-bold text-secondary flex items-center space-x-2">
                            <Users className="w-5 h-5 text-primary" />
                            <span>{tr('Select User', 'Selectionner un utilisateur')}</span>
                        </label>
                        <div className="relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder={tr('Search users...', 'Rechercher des utilisateurs...')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                            />
                        </div>
                        <select
                            value={selectedUser}
                            onChange={(e) => setSelectedUser(e.target.value)}
                            className="w-full px-6 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all shadow-sm font-medium"
                        >
                            <option value="">{tr('-- Choose a user --', '-- Choisir un utilisateur --')}</option>
                            {filteredUsers.map(u => (
                                <option key={u.id ?? u.Id} value={u.id ?? u.Id}>
                                    {u.firstName ?? u.FirstName ?? ''} {u.lastName ?? u.LastName ?? ''} ({u.email ?? u.Email ?? ''})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-4">
                        <label className="text-lg font-bold text-secondary flex items-center space-x-2">
                            <Shield className="w-5 h-5 text-primary" />
                            <span>{tr('Select Role', 'Selectionner un role')}</span>
                        </label>
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="w-full px-6 py-4 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all shadow-sm font-medium"
                        >
                            <option value="">{tr('-- Choose a role --', '-- Choisir un role --')}</option>
                            {roles.map(r => (
                                <option key={r.id ?? r.Id} value={r.id ?? r.Id}>
                                    {r.name ?? r.Name ?? ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    {status.message && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-2xl flex items-center space-x-3 ${
                                status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'
                            }`}
                        >
                            {status.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                            <p className="font-bold">{status.message}</p>
                        </motion.div>
                    )}

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAssign}
                        className="w-full py-4 gradient-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all"
                    >
                        <Briefcase className="w-5 h-5 inline mr-2" />
                        {tr('Assign Role', 'Assigner le role')}
                    </motion.button>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="glass rounded-[2rem] p-10 border border-white/50 shadow-2xl space-y-8"
                >
                    <h3 className="text-2xl font-bold text-secondary mb-4">{tr('Current Assignments', 'Assignations actuelles')}</h3>
                    <div className="relative mb-4">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder={tr('Search by name or email...', 'Rechercher par nom ou email...')}
                            value={tableSearchTerm}
                            onChange={(e) => setTableSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        />
                    </div>
                    <div className="space-y-4 max-h-[540px] overflow-y-auto pr-2 scrollbar-hide">
                        {users.filter(u => {
                            if (getUserRoles(u).length === 0) return false;
                            const name = `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''} ${u.email ?? u.Email ?? ''}`.toLowerCase();
                            return tableSearchTerm === '' || name.includes(tableSearchTerm.toLowerCase());
                        }).map((u, idx) => {
                            const uid = u.id ?? u.Id;
                            const name = `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''}`.trim() || (u.email ?? u.Email ?? '');
                            const userRoles = getUserRoles(u);
                            return (
                                <motion.div
                                    key={uid}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className="p-5 bg-white/50 border border-gray-100 rounded-2xl hover:bg-white hover:shadow-lg transition-all"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center text-white font-bold text-sm shadow-sm">
                                                {(name).charAt(0).toUpperCase()}
                                            </div>
                                            <p className="font-bold text-secondary text-sm">{name}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {userRoles.map(r => {
                                            const rid = r.id ?? r.Id;
                                            const rname = r.name ?? r.Name ?? '';
                                            return (
                                                <span key={rid} className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-bold ${getRoleBadgeColor(rname)}`}>
                                                    <span>{rname}</span>
                                                    <button
                                                        onClick={() => handleRevoke(uid, rid)}
                                                        className="hover:bg-black/10 rounded-full p-0.5 transition-all"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </span>
                                            );
                                        })}
                                    </div>
                                </motion.div>
                            );
                        })}
                        {(() => {
                            const withRoles = users.filter(u => getUserRoles(u).length > 0);
                            const filtered = withRoles.filter(u => {
                                const name = `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''} ${u.email ?? u.Email ?? ''}`.toLowerCase();
                                return tableSearchTerm === '' || name.includes(tableSearchTerm.toLowerCase());
                            });
                            if (withRoles.length === 0) return (
                                <div className="text-center py-20">
                                    <Users className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                    <p className="text-gray-400 font-medium">{tr('No roles assigned yet.', 'Aucun role assigne pour le moment.')}</p>
                                </div>
                            );
                            if (filtered.length === 0) return (
                                <div className="text-center py-20">
                                    <Search className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                                    <p className="text-gray-400 font-medium">{tr('No employees found matching your search.', 'Aucun employé trouvé pour cette recherche.')}</p>
                                </div>
                            );
                            return null;
                        })()}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AssignRoles;
