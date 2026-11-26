import React, { useState, useEffect } from 'react';
import { ClipboardList, CheckCircle2, Save, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const ManagerTasks = () => {
    const { user } = useAuth();
    const { language } = useThemeLanguage();
    const navigate = useNavigate();
    const tr = (en, fr) => (language === 'fr' ? fr : en);

    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [newTask, setNewTask] = useState({ projectId: '', name: '', description: '', assignedTo: [] });
    const [statusMessage, setStatusMessage] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            const fetchProjects = async () => {
                try {
                    const response = await api.get('/Project');
                    console.log('Projects API response:', response.data);
                    const raw = response.data;
                    const items = raw?.items ?? raw?.Items ?? [];
                    console.log('Projects to set:', items);
                    setProjects(Array.isArray(items) ? items : []);
                } catch (err) {
                    console.error('Error fetching projects:', err);
                    setProjects([]);
                }
            };

            const fetchUsers = async () => {
                try {
                    const response = await api.get('/User');
                    const raw = response.data;
                    const allUsers = raw?.items ?? raw?.Items ?? raw ?? [];
                    const userList = Array.isArray(allUsers) ? allUsers : Array.isArray(raw) ? raw : [];
                    const mapped = userList.map(u => ({
                        id: u.id ?? u.Id,
                        name: `${u.firstName ?? u.FirstName ?? ''} ${u.lastName ?? u.LastName ?? ''}`.trim() || (u.email ?? u.Email ?? ''),
                        email: u.email ?? u.Email,
                        roles: u.roles ?? u.Roles ?? []
                    }));
                    const employeesOnly = mapped.filter(u =>
                        u.roles.length > 0 && u.roles.some(r => (r.name ?? r.Name ?? '').toLowerCase() === 'employee')
                    );
                    setEmployees(employeesOnly.length > 0 ? employeesOnly : mapped);
                } catch (e) {
                    setEmployees([]);
                }
            };

            await Promise.all([fetchProjects(), fetchUsers()]);
        };
        fetchData();
    }, []);

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!newTask.projectId || !newTask.name) return;

        try {
            const emailsStr = newTask.assignedTo.length > 0 ? newTask.assignedTo.join(',') : 'UNASSIGNED';
            const descValue = (newTask.description || '') + '|||' + emailsStr;
            const response = await api.post('/WorkTask', {
                name: newTask.name,
                description: descValue,
                projectId: newTask.projectId
            });
            console.log('Create Task response:', response.data);
            if (response.data?.isSuccess) {
                setNewTask({ projectId: newTask.projectId, name: '', description: '', assignedTo: [] });
                setStatusMessage(tr('Task created successfully!', 'Tache creee avec succes !'));
                setTimeout(() => setStatusMessage(''), 3000);
            }
        } catch (e) {
            console.error('Error creating task:', e);
        }
    };

    const toggleAssignee = (email) => {
        setNewTask(prev => {
            const isAssigned = prev.assignedTo.includes(email);
            if (isAssigned) {
                return { ...prev, assignedTo: prev.assignedTo.filter(e => e !== email) };
            } else {
                return { ...prev, assignedTo: [...prev.assignedTo, email] };
            }
        });
    };

    return (
        <div className="w-full px-8 space-y-10">
            <div className="flex items-center space-x-4">
                <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <ClipboardList className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h2 className="text-4xl font-bold text-secondary tracking-tight">{tr('New Task', 'Nouvelle Tache')}</h2>
                    <p className="text-gray-500 text-lg">{tr('Create a new task', 'Creer une nouvelle tache')}</p>
                </div>
            </div>

            <div className="w-full">
                <div className="glass rounded-[2rem] p-10 border border-white/50 shadow-xl">
                    <h3 className="text-2xl font-bold text-secondary mb-8">{tr('Create Task', 'Créer la tache')}</h3>
                    <form onSubmit={handleCreateTask} className="space-y-8">
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Select Project', 'Selectionner un projet')}</label>
                            <select
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200"
                                value={newTask.projectId}
                                onChange={(e) => setNewTask({ ...newTask, projectId: e.target.value, assignedTo: [] })}
                                required
                            >
                                <option value="">{tr('Choose...', 'Choisir...')}</option>
                                {projects.map(p => (
                                    <option key={p.id ?? p.Id} value={p.id ?? p.Id}>{p.name ?? p.Name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Task Name', 'Nom de la tache')}</label>
                            <input
                                type="text"
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200"
                                value={newTask.name}
                                onChange={(e) => setNewTask({ ...newTask, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Description', 'Description')}</label>
                            <textarea
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200 min-h-[120px] resize-y"
                                value={newTask.description}
                                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                placeholder={tr('Enter task description...', 'Entrez la description de la tâche...')}
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3 flex items-center">
                                <Users className="w-5 h-5 mr-2" />
                                {tr('Assign Employees to Task', 'Assigner des employes a la tache')}
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 p-4 bg-white/30 dark:bg-slate-800/30 rounded-2xl border border-gray-100 dark:border-slate-600">
                                {employees.map(emp => (
                                    <label key={emp.id} className="flex items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-gray-100 dark:border-slate-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-all hover:shadow-md">
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 text-primary rounded border-gray-300 dark:border-slate-500 focus:ring-primary"
                                            checked={newTask.assignedTo.includes(emp.email)}
                                            onChange={() => toggleAssignee(emp.email)}
                                        />
                                        <span className="ml-3 font-medium text-gray-700 dark:text-slate-300 text-sm">{emp.name} ({emp.email})</span>
                                    </label>
                                ))}
                                {employees.length === 0 && (
                                    <p className="text-gray-400 dark:text-slate-400 italic col-span-full text-center py-6">{tr('No employees found.', 'Aucun employe trouve.')}</p>
                                )}
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="w-full py-5 gradient-primary text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-primary/40 transition-all"
                        >
                            <Save className="w-6 h-6 inline mr-2" />
                            {tr('Create Task', 'Creer la tache')}
                        </button>
                    </form>
                </div>
            </div>

            <AnimatePresence>
                {statusMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        className="fixed bottom-10 right-10 p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300 font-bold flex items-center shadow-xl text-lg"
                    >
                        <CheckCircle2 className="w-6 h-6 mr-3" />
                        {statusMessage}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ManagerTasks;
