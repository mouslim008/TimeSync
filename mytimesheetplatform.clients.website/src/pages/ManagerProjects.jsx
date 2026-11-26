import React, { useState, useEffect } from 'react';
import { AlertCircle, Briefcase, CheckCircle2, Loader2, Save, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const ManagerProjects = () => {
    const { user } = useAuth();
    const { language } = useThemeLanguage();
    const navigate = useNavigate();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const [newProject, setNewProject] = useState({ name: '', description: '', estimatedHours: 10, assignedEmployees: [] });
    const [employees, setEmployees] = useState([]);
    const [status, setStatus] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const showStatus = (type, message) => {
        setStatus({ type, message });
        setTimeout(() => setStatus(null), 4500);
    };

    const getApiMessage = (error) => {
        const data = error?.response?.data;
        return data?.errorMessage
            || data?.warningMessage
            || data?.informationMessage
            || data?.message
            || error?.message
            || tr('Unable to create the project.', 'Impossible de creer le projet.');
    };

    useEffect(() => {
        const fetchEmployees = async () => {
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
                console.error('Error fetching employees:', e);
                setEmployees([]);
            }
        };
        fetchEmployees();
    }, []);

    const toggleEmployee = (email) => {
        setNewProject(prev => {
            if (prev.assignedEmployees.includes(email)) {
                return { ...prev, assignedEmployees: prev.assignedEmployees.filter(e => e !== email) };
            } else {
                return { ...prev, assignedEmployees: [...prev.assignedEmployees, email] };
            }
        });
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        const name = newProject.name.trim();
        const estimatedHours = Number(newProject.estimatedHours);

        if (!name) {
            showStatus('error', tr('Project name is required.', 'Le nom du projet est obligatoire.'));
            return;
        }

        if (!Number.isFinite(estimatedHours) || estimatedHours <= 0) {
            showStatus('error', tr('Estimated hours must be greater than zero.', 'Les heures estimees doivent etre superieures a zero.'));
            return;
        }

        const assignedEmployeeIds = employees
            .filter(e => newProject.assignedEmployees.includes(e.email))
            .map(e => e.id)
            .filter(Boolean);

        setIsSubmitting(true);
        try {
            const response = await api.post('/Project', {
                name,
                description: newProject.description.trim(),
                estimatedHours,
                assignedEmployeeIds: assignedEmployeeIds
            });
            console.log('Create Project response:', response.data);
            if (response.data?.isSuccess) {
                setNewProject({ name: '', description: '', estimatedHours: 10, assignedEmployees: [] });
                showStatus('success', tr('Project created successfully!', 'Projet cree avec succes !'));
            } else {
                showStatus('error', response.data?.warningMessage || response.data?.errorMessage || tr('Project creation failed.', 'La creation du projet a echoue.'));
            }
        } catch (e) {
            console.error('Error creating project:', e);
            showStatus('error', getApiMessage(e));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="w-full px-8 space-y-10">
            <div className="flex items-center space-x-4">
                <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <Briefcase className="w-8 h-8 text-white" />
                </div>
                <div>
                    <h2 className="text-4xl font-bold text-secondary tracking-tight">{tr('New Project', 'Nouveau Projet')}</h2>
                    <p className="text-gray-500 text-lg">{tr('Create a new project', 'Creer un nouveau projet')}</p>
                </div>
            </div>

            <div className="w-full">
                <div className="glass rounded-[2rem] p-10 border border-white/50 shadow-xl">
                    <h3 className="text-2xl font-bold text-secondary mb-8">{tr('Create Project', 'Créer le projet')}</h3>
                    <form onSubmit={handleCreateProject} className="space-y-8" noValidate>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Project Name', 'Nom du projet')}</label>
                            <input
                                type="text"
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200"
                                value={newProject.name}
                                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Description', 'Description')}</label>
                            <textarea
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200"
                                rows={3}
                                value={newProject.description}
                                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3">{tr('Estimated Hours', 'Heures estimees')}</label>
                            <input
                                type="number"
                                min="1"
                                className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-2xl focus:ring-4 focus:ring-primary/20 outline-none text-lg dark:text-slate-200"
                                value={newProject.estimatedHours}
                                onChange={(e) => setNewProject({ ...newProject, estimatedHours: parseInt(e.target.value) || 0 })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-lg font-semibold text-gray-700 dark:text-slate-300 mb-3 flex items-center">
                                <Users className="w-5 h-5 mr-2" />
                                {tr('Assign Employees', 'Assigner des employes')}
                            </label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 p-4 bg-white/30 dark:bg-slate-800/30 rounded-2xl border border-gray-100 dark:border-slate-600">
                                {employees.map(emp => (
                                    <label key={emp.id} className="flex items-center p-4 bg-white/60 dark:bg-slate-800/60 rounded-xl border border-gray-100 dark:border-slate-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700 transition-all hover:shadow-md">
                                        <input
                                            type="checkbox"
                                            className="w-5 h-5 text-primary rounded border-gray-300 dark:border-slate-500 focus:ring-primary"
                                            checked={newProject.assignedEmployees.includes(emp.email)}
                                            onChange={() => toggleEmployee(emp.email)}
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
                            disabled={isSubmitting}
                            className="w-full py-5 gradient-primary text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-primary/40 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-6 h-6 inline mr-2 animate-spin" />
                            ) : (
                                <Save className="w-6 h-6 inline mr-2" />
                            )}
                            {isSubmitting ? tr('Creating...', 'Creation...') : tr('Create Project', 'Creer le projet')}
                        </button>
                    </form>
                </div>
            </div>

            <AnimatePresence>
                {status && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 30 }}
                        className={`fixed bottom-10 right-10 max-w-md p-6 rounded-2xl border font-bold flex items-center shadow-xl text-lg ${
                            status.type === 'success'
                                ? 'bg-emerald-50 dark:bg-emerald-900/40 border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-300'
                                : 'bg-red-50 dark:bg-red-900/40 border-red-100 dark:border-red-800 text-red-600 dark:text-red-300'
                        }`}
                    >
                        {status.type === 'success' ? (
                            <CheckCircle2 className="w-6 h-6 mr-3 shrink-0" />
                        ) : (
                            <AlertCircle className="w-6 h-6 mr-3 shrink-0" />
                        )}
                        <span>{status.message}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ManagerProjects;
