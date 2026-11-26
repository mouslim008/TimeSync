import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckSquare, Circle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';
import apiLateral from '../apiLateral';

const UserTasks = () => {
    const { user } = useAuth();
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);

    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            const fetchProjects = async () => {
                try {
                    const response = await api.get('/Project');
                    const raw = response.data;
                    const items = raw?.items ?? raw?.Items ?? [];
                    setProjects(Array.isArray(items) ? items : []);
                } catch (err) {
                    try {
                        const response = await apiLateral.get('/Project');
                        const raw = response.data;
                        const items = raw?.items ?? raw?.Items ?? [];
                        setProjects(Array.isArray(items) ? items : []);
                    } catch (e) {
                        setProjects([]);
                    }
                }
            };

            const fetchTasks = async () => {
                try {
                    const response = await api.get('/WorkTask');
                    const raw = response.data;
                    const items = raw?.items ?? raw?.Items ?? [];
                    setTasks(Array.isArray(items) ? items : []);
                } catch (err) {
                    try {
                        const response = await apiLateral.get('/WorkTask');
                        const raw = response.data;
                        const items = raw?.items ?? raw?.Items ?? [];
                        setTasks(Array.isArray(items) ? items : []);
                    } catch (e) {
                        setTasks([]);
                    }
                }
            };

            await Promise.all([fetchProjects(), fetchTasks()]);
        };
        fetchData();
    }, []);

    const showStatus = (type, message) => {
        setStatus({ type, message });
        setTimeout(() => setStatus(null), 3500);
    };

    const toggleTaskStatus = async (taskId, nextStatus) => {
        try {
            const response = await api.post(`/WorkTask/${taskId}/status`, { status: nextStatus });
            if (response.data?.isSuccess === false) {
                showStatus('error', response.data?.warningMessage || tr('Unable to update the task.', 'Impossible de mettre a jour la tache.'));
                return;
            }
            setTasks(prev => prev.map(t => (t.id ?? t.Id) === taskId ? { ...t, status: nextStatus, Status: nextStatus } : t));
            showStatus('success', nextStatus === 'Completed' ? tr('Task completed.', 'Tache terminee.') : tr('Task reopened.', 'Tache reouverte.'));
        } catch (err) {
            console.error('Error updating task status:', err);
            showStatus('error', err?.response?.data?.warningMessage || err?.message || tr('Unable to update the task.', 'Impossible de mettre a jour la tache.'));
        }
    };

    const getTaskStatus = (task) => String(task.status ?? task.Status ?? '').toLowerCase();
    const pendingTasks = tasks.filter(t => getTaskStatus(t) !== 'completed' && getTaskStatus(t) !== 'archived');
    const completedTasks = tasks.filter(t => getTaskStatus(t) === 'completed');

    return (
        <div className="w-full px-8 space-y-8">
            <div className="flex items-center space-x-4">
                <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <CheckSquare className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('My Tasks', 'Mes Taches')}</h2>
                    <p className="text-gray-500">{tr('Manage and complete your assigned tasks', 'Gerez et terminez vos taches assignees')}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Pending Tasks */}
                <div className="glass rounded-[2rem] p-8 border border-amber-100 dark:border-amber-900/30 shadow-xl min-h-[400px]">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center">
                        <Circle className="w-5 h-5 mr-2 text-amber-500" />
                        {tr('Pending Tasks', 'Taches en cours')}
                    </h3>
                    <div className="space-y-4">
                        {pendingTasks.length === 0 ? (
                            <p className="text-gray-400 text-sm">{tr('No pending tasks.', 'Aucune tache en cours.')}</p>
                        ) : (
                            pendingTasks.map(t => {
                                const taskId = t.id ?? t.Id;
                                const projectId = t.projectId ?? t.ProjectId;
                                return (
                                <div key={taskId} className="p-5 bg-white/80 border border-amber-100 rounded-2xl shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                                    <div>
                                        <h4 className="font-bold text-secondary">{t.name ?? t.Name}</h4>
                                        <p className="text-xs text-gray-500 mt-1 font-medium">
                                            {tr('Project:', 'Projet :')} {projects.find(p => (p.id ?? p.Id) === projectId)?.name || projects.find(p => (p.id ?? p.Id) === projectId)?.Name || 'N/A'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => toggleTaskStatus(taskId, 'Completed')}
                                        className="px-4 h-10 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors font-bold text-sm"
                                        title={tr('Mark as completed', 'Marquer comme terminee')}
                                    >
                                        <CheckCircle2 className="w-5 h-5 mr-2" />
                                        {tr('Finish', 'Terminer')}
                                    </button>
                                </div>
                            );
                            })
                        )}
                    </div>
                </div>

                {/* Completed Tasks */}
                <div className="glass rounded-[2rem] p-8 border border-emerald-100 dark:border-emerald-900/30 shadow-xl min-h-[400px]">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center">
                        <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
                        {tr('Completed Tasks', 'Taches terminees')}
                    </h3>
                    <div className="space-y-4">
                        {completedTasks.length === 0 ? (
                            <p className="text-gray-400 text-sm">{tr('No completed tasks.', 'Aucune tache terminee.')}</p>
                        ) : (
                            completedTasks.map(t => {
                                const taskId = t.id ?? t.Id;
                                const projectId = t.projectId ?? t.ProjectId;
                                return (
                                <div key={taskId} className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-center justify-between opacity-80">
                                    <div>
                                        <h4 className="font-bold text-gray-600 line-through">{t.name ?? t.Name}</h4>
                                        <p className="text-xs text-gray-400 mt-1 font-medium">
                                            {tr('Project:', 'Projet :')} {projects.find(p => (p.id ?? p.Id) === projectId)?.name || projects.find(p => (p.id ?? p.Id) === projectId)?.Name || 'N/A'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => toggleTaskStatus(taskId, 'Active')}
                                        className="text-xs text-primary hover:underline font-bold"
                                    >
                                        {tr('Undo', 'Annuler')}
                                    </button>
                                </div>
                            );
                            })
                        )}
                    </div>
                </div>
            </div>

            {status && (
                <div className={`fixed bottom-10 right-10 p-5 rounded-2xl border shadow-xl font-bold flex items-center ${status.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                    {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                    {status.message}
                </div>
            )}
        </div>
    );
};

export default UserTasks;
