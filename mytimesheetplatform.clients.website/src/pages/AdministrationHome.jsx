import React, { useEffect, useState } from 'react';
import { Users, Shield, Activity, ArrowUpRight, Clock, LogIn } from 'lucide-react';
import { useThemeLanguage } from '../ThemeLanguageContext';
import apiLateral from '../apiLateral';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass rounded-[2rem] p-8 shadow-xl hover:shadow-2xl transition-all border border-white/50 group"
  >
    <div className="flex items-start justify-between">
      <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-opacity-100 group-hover:scale-110 transition-transform`}>
        <Icon className="w-8 h-8" />
      </div>
    </div>
    <div className="mt-6">
      <p className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider text-xs">{title}</p>
      <h3 className="text-4xl font-black text-secondary mt-2 tracking-tight">{value}</h3>
    </div>
  </motion.div>
);

export default function AdministrationHome() {
  const { t } = useThemeLanguage();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    users: 0,
    roles: 4, // Fixed 4 roles: employee, administrator, hr, management
    activeSessions: 0
  });
  const [systemLogs, setSystemLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users] = await Promise.all([
          apiLateral.get('/User')
        ]);
        
        // Get active sessions from localStorage
        const activeSessionsData = JSON.parse(localStorage.getItem('activeSessions') || '[]');
        // Get system logs (user logins) from localStorage
        const logs = JSON.parse(localStorage.getItem('systemLogs') || '[]');
        
        setStats({
          users: users.data?.items?.length || users.data?.length || 0,
          roles: 4, // Fixed 4 roles
          activeSessions: activeSessionsData.length
        });
        setSystemLogs(logs);
        setLoading(false);
      } catch (e) {
        console.error('Failed to fetch stats', e);
        // Fallback to localStorage data if API fails
        const activeSessionsData = JSON.parse(localStorage.getItem('activeSessions') || '[]');
        const logs = JSON.parse(localStorage.getItem('systemLogs') || '[]');
        setStats({ users: 0, roles: 4, activeSessions: activeSessionsData.length });
        setSystemLogs(logs);
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-10">
      <div className="glass rounded-[2.5rem] p-10 shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-5xl font-black text-secondary tracking-tight">
            {t('adminDashboard.titleSuper') || 'Super Admin Dashboard'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-4 text-xl font-medium max-w-2xl leading-relaxed">
            {t('adminDashboard.welcome') || "Welcome back! Monitor system users, track logins, and oversee platform operations."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <StatCard 
          title={t('adminDashboard.userCount') || 'Total Users'} 
          value={stats.users} 
          icon={Users} 
          color="bg-blue-500" 
          delay={0.1}
        />
        <StatCard 
          title="Security Roles" 
          value={stats.roles} 
          icon={Shield} 
          color="bg-purple-500" 
          delay={0.2}
        />
        <StatCard 
          title="Active Sessions" 
          value={stats.activeSessions} 
          icon={Activity} 
          color="bg-emerald-500" 
          delay={0.3}
        />
      </div>

      <div className="glass rounded-[2.5rem] p-10 shadow-xl border border-white/50">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-black text-secondary flex items-center gap-3">
            <Clock className="w-6 h-6 text-primary" /> System Logs
          </h2>
          <button 
            onClick={() => navigate('/administration/system-logs')}
            className="text-primary font-bold text-sm hover:underline"
          >
            View All
          </button>
        </div>
        <div className="space-y-6">
          {systemLogs.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <LogIn className="w-12 h-12 mx-auto opacity-20 mb-4" />
              <p>No login activity yet</p>
            </div>
          ) : (
            systemLogs.slice(0, 3).map((log, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-slate-900/50 border border-gray-100 dark:border-slate-800">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-secondary">{log.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-300" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
