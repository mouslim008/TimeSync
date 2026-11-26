import React, { useEffect, useState } from 'react';
import { AlertCircle, Archive, ArchiveRestore, ClipboardList, FileText, Sparkles, Trash2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';
import apiLateral from '../apiLateral';
import { X } from 'lucide-react';

const ManagerTaskList = ({ archiveView = false }) => {
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchData = async () => {
        try {
            const [pRes, tRes, aRes, uRes] = await Promise.all([
                api.get('/Project').catch(() => ({ data: [] })),
                api.get('/WorkTask').catch(() => ({ data: [] })),
                api.get('/Assignment').catch(() => ({ data: [] })),
                apiLateral.get('/User').catch(() => ({ data: [] }))
            ]);

            const pItems = pRes.data?.items ?? pRes.data?.Items ?? [];
            setProjects(Array.isArray(pItems) ? pItems : []);

            const tItems = tRes.data?.items ?? tRes.data?.Items ?? [];
            setTasks(Array.isArray(tItems) ? tItems : []);

            const aItems = aRes.data?.items ?? aRes.data?.Items ?? [];
            setAssignments(Array.isArray(aItems) ? aItems : []);

            const rawUsers = uRes.data?.items ?? uRes.data?.Items ?? uRes.data ?? [];
            const mappedUsers = (Array.isArray(rawUsers) ? rawUsers : []).map(u => ({
                id: u.id ?? u.Id,
                name: `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''}`.trim() || (u.email ?? u.Email ?? ''),
                email: u.email ?? u.Email
            }));
            setEmployees(mappedUsers);

        } catch (err) {
            console.error('Error fetching data for tasks list:', err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const visibleTasks = tasks.filter(task => {
        const matchesArchive = ((task.status ?? task.Status)?.toLowerCase() === 'archived') === archiveView;
        const matchesSearch = (task.name ?? task.Name ?? '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesArchive && matchesSearch;
    });
    const archivedCount = tasks.filter(task => (task.status ?? task.Status)?.toLowerCase() === 'archived').length;
    const activeCount = tasks.length - archivedCount;

    const handleArchiveToggle = async (taskId, currentIsArchived) => {
        try {
            const nextStatus = currentIsArchived ? 'Active' : 'Archived';
            await api.post(`/WorkTask/${taskId}/status`, { status: nextStatus });
            await fetchData();
        } catch (err) {
            console.error('Error toggling archive status:', err);
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (!window.confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer cette tâche ? Cette action est irréversible.' : 'Are you sure you want to delete this task? This action is irreversible.')) return;
        try {
            await api.delete(`/WorkTask/${taskId}`);
            await fetchData();
        } catch (err) {
            console.error('Error deleting task:', err);
        }
    };

    return (
        <div className="w-full px-8 space-y-10">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${archiveView ? 'bg-gradient-to-br from-slate-700 to-slate-950' : 'gradient-primary'}`}>
                        {archiveView ? <Archive className="w-8 h-8 text-white" /> : <ClipboardList className="w-8 h-8 text-white" />}
                    </div>
                    <div>
                        <h2 className="text-4xl font-bold text-secondary tracking-tight">
                            {archiveView ? tr('Task Archive', 'Archive des Taches') : tr('Tasks List', 'Liste des Taches')}
                        </h2>
                        <p className="text-gray-500 text-lg">
                            {archiveView
                                ? tr('Review archived tasks and restore them anytime', 'Consultez les taches archivees et restaurez-les a tout moment')
                                : tr('View all active tasks and archive completed work', 'Voir les taches actives et archiver le travail termine')}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:w-80">
                    <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-4 dark:border-blue-900/40 dark:bg-blue-950/30">
                        <p className="text-xs font-bold uppercase text-blue-600 dark:text-blue-300">{tr('Active', 'Actives')}</p>
                        <p className="text-3xl font-black text-slate-900 dark:text-white">{activeCount}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-700 dark:bg-slate-800/70">
                        <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{tr('Archived', 'Archivees')}</p>
                        <p className="text-3xl font-black text-slate-900 dark:text-white">{archivedCount}</p>
                    </div>
                </div>
            </div>

            <div className="w-full flex justify-end">
                <div className="relative w-full md:w-80">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder={tr('Search by name...', 'Rechercher par nom...')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                    />
                </div>
            </div>

            <div className="w-full">
                <div className="glass rounded-[2rem] p-10 border border-white/50 shadow-xl overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visibleTasks.length === 0 ? (
                            <div className="col-span-full text-center py-20 text-gray-400 dark:text-slate-400 flex flex-col items-center">
                                <AlertCircle className="w-16 h-16 mb-4 opacity-50" />
                                <p className="text-lg">
                                    {archiveView
                                        ? tr('No archived tasks yet.', 'Aucune tache archivee pour le moment.')
                                        : tr('No active tasks available.', 'Aucune tache active disponible.')}
                                </p>
                            </div>
                        ) : (
                            visibleTasks.map(t => {
                                const project = projects.find(p => (p.id ?? p.Id) === (t.projectId ?? t.ProjectId));
                                const taskId = t.id ?? t.Id;
                                const archived = (t.status ?? t.Status)?.toLowerCase() === 'archived';

                                return (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        key={taskId}
                                        onClick={() => setSelectedTask(t)}
                                        className="group relative overflow-hidden p-6 bg-white/70 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-600 rounded-2xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all cursor-pointer"
                                    >
                                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400 opacity-80" />
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <h4 className="text-xl font-bold text-secondary">{t.name ?? t.Name}</h4>
                                            <span className={`shrink-0 text-xs px-3 py-1 rounded-full font-bold ${['completed', 'archived'].includes((t.status ?? t.Status)?.toLowerCase()) ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'}`}>
                                                {['completed', 'archived'].includes((t.status ?? t.Status)?.toLowerCase()) ? tr('Completed', 'Terminee') : tr('Pending', 'En cours')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-slate-400 mb-3 min-h-10">
                                            {(() => {
                                                const rawDesc = t.description ?? t.Description ?? '';
                                                return rawDesc.includes('|||') ? rawDesc.split('|||')[0] : (rawDesc === 'UNASSIGNED' || rawDesc.includes('@') ? '' : rawDesc);
                                            })()}
                                        </p>
                                        <div className="flex items-center">
                                            <FileText className="w-4 h-4 text-gray-400 mr-2" />
                                            <span className="text-sm font-medium text-gray-600 dark:text-slate-300">{project?.name ?? project?.Name ?? '-'}</span>
                                        </div>
                                        <div className="flex gap-2 mt-5">
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleArchiveToggle(taskId, archived); }}
                                                className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-all ${archived
                                                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-200 dark:hover:bg-emerald-900/50'
                                                    : 'bg-slate-900 text-white hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-500'
                                                }`}
                                            >
                                                {archived ? <ArchiveRestore className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
                                                <span className="truncate">{archived ? tr('Unarchive', 'Désarchiver') : tr('Archive', 'Archiver')}</span>
                                                {!archived && <Sparkles className="w-4 h-4 opacity-70" />}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleDeleteTask(taskId); }}
                                                className="flex-none flex items-center justify-center w-12 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-all"
                                                title={tr('Delete Task', 'Supprimer la tâche')}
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
            </div>

            <AnimatePresence>
                {selectedTask && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedTask(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                                <h3 className="text-2xl font-bold text-secondary">{selectedTask.name ?? selectedTask.Name}</h3>
                                <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                                    <X className="w-6 h-6 text-slate-500" />
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto">
                                <div className="mb-6">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">{tr('Description', 'Description')}</h4>
                                    <p className="text-gray-700 dark:text-slate-300">
                                        {(() => {
                                            const rawDesc = selectedTask.description ?? selectedTask.Description ?? '';
                                            return rawDesc.includes('|||') ? rawDesc.split('|||')[0] : (rawDesc === 'UNASSIGNED' || rawDesc.includes('@') ? '' : rawDesc);
                                        })()}
                                    </p>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/40">
                                        <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{tr('Project', 'Projet')}</p>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">
                                            {projects.find(p => (p.id ?? p.Id) === (selectedTask.projectId ?? selectedTask.ProjectId))?.name ?? '-'}
                                        </p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/40">
                                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{tr('Status', 'Statut')}</p>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{selectedTask.status ?? selectedTask.Status}</p>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-400 uppercase mb-3">{tr('Assigned Employees', 'Employés Assignés')}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(() => {
                                            let assignees = [];
                                            const rawDesc = selectedTask.description ?? selectedTask.Description ?? '';
                                            let desc = rawDesc;
                                            if (rawDesc.includes('|||')) {
                                                desc = rawDesc.split('|||')[1];
                                            }
                                            if (desc === 'UNASSIGNED') {
                                                assignees = [];
                                            } else if (desc && desc.trim().length > 0 && desc.includes('@')) {
                                                const emails = desc.split(',').map(e => e.trim());
                                                assignees = employees.filter(e => emails.includes(e.email));
                                            } else {
                                                const pId = selectedTask.projectId ?? selectedTask.ProjectId;
                                                const contributorIds = assignments.filter(a => (a.projectId ?? a.ProjectId) === pId).map(a => a.userId ?? a.UserId);
                                                assignees = employees.filter(e => contributorIds.includes(e.id));
                                            }
                                            
                                            if (assignees.length === 0) return <p className="text-gray-500 italic text-sm">{tr('No employees assigned.', 'Aucun employé assigné.')}</p>;
                                            return assignees.map(emp => (
                                                <span key={emp.id} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                                                    {emp.name}
                                                </span>
                                            ));
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ManagerTaskList;
