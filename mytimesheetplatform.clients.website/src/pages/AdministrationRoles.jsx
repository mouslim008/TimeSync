import React, { useEffect, useState, useRef } from 'react';
import { Shield, User, Check, AlertCircle, ChevronDown } from 'lucide-react';
import apiLateral from '../apiLateral';
import { useThemeLanguage } from '../ThemeLanguageContext';

const RoleDropdown = ({ user, roles, onRoleChange, disabled }) => {
  const { t } = useThemeLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (disabled) {
    return (
      <div className="px-4 py-2 bg-gray-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800 rounded-xl text-sm text-gray-400 dark:text-gray-400 cursor-not-allowed inline-flex items-center gap-2 font-semibold">
        <Shield className="w-4 h-4" /> {t('assignRoles.systemProtected') || 'System Protected'}
      </div>
    );
  }

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl text-sm font-semibold text-secondary hover:border-primary/40 hover:bg-gray-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm"
      >
        {t('assignRoles.changeRole') || 'Change Role'}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-800 shadow-2xl border border-gray-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in duration-200 max-h-64 overflow-y-auto">
          {roles
            .filter(role => {
              const name = role.name?.toUpperCase();
              const allowedRoles = ['HR', 'MANAGER', 'EMPLOYEE'];
              return allowedRoles.includes(name);
            })
            .map((role) => (
            <button
              key={role.id}
              onClick={() => {
                onRoleChange(user.id, role.id);
                setIsOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-primary/5 dark:hover:bg-primary/10 hover:text-primary transition-colors flex items-center justify-between group cursor-pointer"
            >
              {role.name}
              {user.roles?.some(r => r.id === role.id) && (
                <Check className="w-4 h-4 text-primary" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function AdministrationRoles() {
  const { t } = useThemeLanguage();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState({ type: '', message: '' });

  const fetchData = async () => {
    try {
      const [usersRes, rolesRes] = await Promise.all([
        apiLateral.get('/User'),
        apiLateral.get('/Role')
      ]);
      setUsers(usersRes.data?.items || usersRes.data?.Items || (Array.isArray(usersRes.data) ? usersRes.data : []));
      setRoles(rolesRes.data?.items || rolesRes.data?.Items || (Array.isArray(rolesRes.data) ? rolesRes.data : []));
      setLoading(false);
    } catch (e) {
      const errorMsg = e.response?.data?.message || 'Failed to load data from LateralService.';
      setStatus({ type: 'error', message: errorMsg });
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRoleChange = async (userId, roleId) => {
    try {
      const user = users.find(u => u.id === userId);
      if (!user) return;

      setStatus({ type: 'loading', message: 'Updating role...' });

      const currentRoles = user.roles || [];
      
      for (const role of currentRoles) {
        await apiLateral.delete(`/User/${userId}/roles/${role.id}`);
      }

      const res = await apiLateral.post(`/User/${userId}/roles/${roleId}`);
      
      if (res.data?.isSuccess || res.data?.IsSuccess) {
        setStatus({ type: 'success', message: 'Role updated successfully!' });
        fetchData();
      } else {
        const errorMsg = res.data?.warningMessage || res.data?.WarningMessage || res.data?.message || 'Failed to update role.';
        setStatus({ type: 'error', message: errorMsg });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update role.';
      setStatus({ type: 'error', message: errorMsg });
    }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading management data...</div>;

  return (
    <div className="space-y-6">
      <div className="glass rounded-3xl p-8 shadow-2xl">
        <h1 className="text-3xl font-bold text-secondary tracking-tight">{t('assignRoles.title')}</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">{t('assignRoles.subtitle')}</p>
      </div>

      {status.message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 ${
          status.type === 'success' ? 'bg-green-50 text-green-700' : 
          status.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
        }`}>
          {status.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium">{status.message}</span>
        </div>
      )}

      <div className="glass rounded-3xl shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50/50 dark:bg-slate-800/50">
            <tr>
              <th className="px-6 py-4 text-sm font-bold text-secondary">{t('assignRoles.user') || 'User'}</th>
              <th className="px-6 py-4 text-sm font-bold text-secondary">{t('assignRoles.email') || 'Email'}</th>
              <th className="px-6 py-4 text-sm font-bold text-secondary">{t('assignRoles.currentRole') || 'Current Role'}</th>
              <th className="px-6 py-4 text-sm font-bold text-secondary text-right">{t('assignRoles.actions') || 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {users.map((user) => {
              const isAdmin = user.roles?.some(r => 
                r.name?.toUpperCase() === 'ADMINISTRATOR' || 
                r.name?.toUpperCase() === 'SUPERADMIN' ||
                r.name?.toUpperCase() === 'ADMIN'
              );
              const isSystemAdmin = user.email === 'Admin@gmail.com';

              return (
                <tr key={user.id} className="hover:bg-white/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold">
                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                      </div>
                      <span className="font-bold text-secondary">{user.firstName} {user.lastName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase ${isAdmin ? 'bg-red-50 dark:bg-red-900/20 text-red-600' : 'bg-primary/10 text-primary'}`}>
                      {user.roles?.[0]?.name || t('userList.na')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <RoleDropdown 
                      user={user} 
                      roles={roles} 
                      onRoleChange={handleRoleChange} 
                      disabled={isSystemAdmin}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
