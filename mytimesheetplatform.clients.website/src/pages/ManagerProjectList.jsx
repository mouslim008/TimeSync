import React, { useEffect, useState } from 'react';
import { AlertCircle, Archive, ArchiveRestore, Briefcase, CalendarClock, Sparkles, Trash2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';
import apiLateral from '../apiLateral';
import { X } from 'lucide-react';

const ManagerProjectList = ({ archiveView = false }) => {
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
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
            console.error('Error fetching dashboard data:', err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const visibleProjects = projects.filter(project => {
        const matchesArchive = (project.isArchived ?? project.IsArchived ?? false) === archiveView;
        const matchesSearch = (project.name ?? project.Name ?? '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesArchive && matchesSearch;
    });
    const archivedCount = projects.filter(project => (project.isArchived ?? project.IsArchived ?? false)).length;
    const activeCount = projects.length - archivedCount;

    const handleArchiveToggle = async (projectId, currentIsArchived) => {
        try {
            const nextIsArchived = !currentIsArchived;
            await api.post(`/Project/${projectId}/status`, {
                status: nextIsArchived ? 'Done' : 'Active',
                isArchived: nextIsArchived
            });
            await fetchData();
        } catch (err) {
            console.error('Failed to toggle archive status:', err);
        }
    };

    const handleDeleteProject = async (projectId) => {
        if (!window.confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible et supprimera les données associées.' : 'Are you sure you want to delete this project? This action is irreversible and will delete associated data.')) return;
        try {
            await api.delete(`/Project/${projectId}`);
            await fetchData();
        } catch (err) {
            console.error('Error deleting project:', err);
        }
    };

    return (
        <div className="w-full px-8 space-y-10">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                <div className="flex items-center space-x-4">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${archiveView ? 'bg-gradient-to-br from-slate-700 to-slate-950' : 'gradient-primary'}`}>
                        {archiveView ? <Archive className="w-8 h-8 text-white" /> : <Briefcase className="w-8 h-8 text-white" />}
                    </div>
                    <div>
                        <h2 className="text-4xl font-bold text-secondary tracking-tight">
                            {archiveView ? tr('Project Archive', 'Archive des Projets') : tr('Projects List', 'Liste des Projets')}
                        </h2>
                        <p className="text-gray-500 text-lg">
                            {archiveView
                                ? tr('Review archived projects and bring them back anytime', 'Consultez les projets archives et restaurez-les a tout moment')
                                : tr('View active projects and archive finished work', 'Voir les projets actifs et archiver le travail termine')}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:w-80">
                    <div className="rounded-2xl border border-blue-100 bg-blue-50/80 p-4 dark:border-blue-900/40 dark:bg-blue-950/30">
                        <p className="text-xs font-bold uppercase text-blue-600 dark:text-blue-300">{tr('Active', 'Actifs')}</p>
                        <p className="text-3xl font-black text-slate-900 dark:text-white">{activeCount}</p>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-700 dark:bg-slate-800/70">
                        <p className="text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{tr('Archived', 'Archives')}</p>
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
                        {visibleProjects.length === 0 ? (
                            <div className="col-span-full text-center py-20 text-gray-400 dark:text-slate-400 flex flex-col items-center">
                                <AlertCircle className="w-16 h-16 mb-4 opacity-50" />
                                <p className="text-lg">
                                    {archiveView
                                        ? tr('No archived projects yet.', 'Aucun projet archive pour le moment.')
                                        : tr('No active projects available.', 'Aucun projet actif disponible.')}
                                </p>
                            </div>
                        ) : (
                            visibleProjects.map(p => {
                                const projectId = p.id ?? p.Id;
                                const archived = (p.isArchived ?? p.IsArchived ?? false);

                                return (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        key={projectId}
                                        onClick={() => setSelectedProject(p)}
                                        className="group relative overflow-hidden p-6 bg-white/70 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-600 rounded-2xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all cursor-pointer"
                                    >
                                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-500 via-indigo-400 to-emerald-400 opacity-80" />
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <h4 className="text-xl font-bold text-secondary">{p.name ?? p.Name}</h4>
                                            <span className="shrink-0 text-xs font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">
                                                {p.code ?? p.Code}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-slate-400 mb-4 min-h-10">{p.description ?? p.Description}</p>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="inline-flex items-center gap-2 text-sm font-bold text-secondary">
                                                <CalendarClock className="w-4 h-4 text-blue-500" />
                                                {(p.budgetHours ?? p.BudgetHours ?? p.estimatedHours ?? p.EstimatedHours ?? 0)} h
                                            </span>
                                            <span className="text-xs px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-bold">
                                                {p.status ?? p.Status}
                                            </span>
                                        </div>
                                        <div className="flex gap-2 mt-5">
                                            <button
                                                type="button"
                                                onClick={(e) => { e.stopPropagation(); handleArchiveToggle(projectId, archived); }}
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
                                                onClick={(e) => { e.stopPropagation(); handleDeleteProject(projectId); }}
                                                className="flex-none flex items-center justify-center w-12 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-all"
                                                title={tr('Delete Project', 'Supprimer le projet')}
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
                {selectedProject && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm" onClick={() => setSelectedProject(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
                                <h3 className="text-2xl font-bold text-secondary">{selectedProject.name ?? selectedProject.Name}</h3>
                                <button onClick={() => setSelectedProject(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                                    <X className="w-6 h-6 text-slate-500" />
                                </button>
                            </div>
                            <div className="p-6 overflow-y-auto">
                                <div className="mb-6">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">{tr('Description', 'Description')}</h4>
                                    <p className="text-gray-700 dark:text-slate-300">{selectedProject.description ?? selectedProject.Description}</p>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/40">
                                        <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{tr('Code', 'Code')}</p>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{selectedProject.code ?? selectedProject.Code}</p>
                                    </div>
                                    <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-900/40">
                                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">{tr('Status', 'Statut')}</p>
                                        <p className="text-lg font-bold text-slate-800 dark:text-slate-200">{selectedProject.status ?? selectedProject.Status}</p>
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase mb-3">{tr('Project Tasks', 'Tâches du projet')}</h4>
                                    <div className="space-y-2">
                                        {tasks.filter(t => (t.projectId ?? t.ProjectId) === (selectedProject.id ?? selectedProject.Id)).length === 0 ? (
                                            <p className="text-gray-500 italic text-sm">{tr('No tasks for this project.', 'Aucune tâche pour ce projet.')}</p>
                                        ) : tasks.filter(t => (t.projectId ?? t.ProjectId) === (selectedProject.id ?? selectedProject.Id)).map(t => (
                                            <div key={t.id ?? t.Id} className="p-3 rounded-lg border border-gray-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                                                <span className="font-semibold text-slate-700 dark:text-slate-200">{t.name ?? t.Name}</span>
                                                <span className="text-xs px-2 py-1 rounded font-bold bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300">{t.status ?? t.Status}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-sm font-bold text-gray-400 uppercase mb-3">{tr('Assigned Employees', 'Employés Assignés')}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(() => {
                                            const pId = selectedProject.id ?? selectedProject.Id;
                                            const contributorIds = assignments.filter(a => (a.projectId ?? a.ProjectId) === pId).map(a => a.userId ?? a.UserId);
                                            const contributors = employees.filter(e => contributorIds.includes(e.id));
                                            if (contributors.length === 0) return <p className="text-gray-500 italic text-sm">{tr('No employees assigned.', 'Aucun employé assigné.')}</p>;
                                            return contributors.map(emp => (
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

export default ManagerProjectList;
