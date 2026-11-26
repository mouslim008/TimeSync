import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Clock, Calendar, CheckCircle2, Activity } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { getMyTimesheets } from '../utils/timesheetApi';

const UserReporting = () => {
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const [timesheets, setTimesheets] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTimesheets = async () => {
            try {
                const data = await getMyTimesheets();
                setTimesheets(data || []);
            } catch (error) {
                console.error('Error fetching timesheets:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchTimesheets();
    }, []);

    // Process data dynamically from user's timesheets
    const getLines = (ts) => ts?.lines ?? ts?.Lines ?? [];
    
    // Sort timesheets by start date ascending
    const sortedTs = [...timesheets].sort((a, b) => new Date(a.startDate ?? a.StartDate) - new Date(b.startDate ?? b.StartDate));
    
    // 1. Summary Data
    let totalHours = 0;
    let submittedHours = 0;
    let draftHours = 0;
    let latestPeriod = "-";
    let latestStatus = "-";
    
    sortedTs.forEach(ts => {
        const hours = ts.totalHours ?? ts.TotalHours ?? 0;
        const statusVal = String(ts.status ?? ts.Status).toLowerCase().trim();
        const isSubmitted = ['1', 'submitted', 'pending', 'en attente', '2', 'validated', 'validé', 'valide', 'approved'].includes(statusVal);
        
        totalHours += hours;
        if (isSubmitted) {
            submittedHours += hours;
        } else {
            draftHours += hours;
        }
    });
    
    const latestTs = sortedTs[sortedTs.length - 1];
    if (latestTs) {
        const start = new Date(latestTs.startDate ?? latestTs.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US');
        const end = new Date(latestTs.endDate ?? latestTs.EndDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US');
        latestPeriod = `${start} - ${end}`;
        
        const statusVal = String(latestTs.status ?? latestTs.Status).toLowerCase().trim();
        if (['2', 'validated', 'validé', 'valide', 'approved'].includes(statusVal)) latestStatus = tr('Approved', 'Approuvé');
        else if (['1', 'submitted', 'pending', 'en attente'].includes(statusVal)) latestStatus = tr('Submitted', 'Soumis');
        else if (['3', 'rejected'].includes(statusVal)) latestStatus = tr('Rejected', 'Rejeté');
        else latestStatus = tr('Draft', 'Brouillon');
    }
    
    const summaryData = {
        totalHours: totalHours.toFixed(2),
        period: latestPeriod,
        submittedHours: submittedHours.toFixed(2),
        status: latestStatus
    };
    
    // 2. Bar Data (Last 4 weeks)
    const recentTs = sortedTs.slice(-4);
    const barData = recentTs.map(ts => {
        const dateStr = new Date(ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short' });
        return {
            name: dateStr,
            hours: ts.totalHours ?? ts.TotalHours ?? 0
        };
    });
    // Ensure we have at least some columns for visual structure
    if (barData.length === 0) {
        barData.push(
            { name: tr('Week 1', 'Semaine 1'), hours: 0 },
            { name: tr('Week 2', 'Semaine 2'), hours: 0 }
        );
    }

    // 3. Pie Data
    const pieData = [
        { name: tr('Submitted', 'Soumis'), value: Number(submittedHours.toFixed(2)), color: '#10B981' },
        { name: tr('Draft', 'Brouillon'), value: Number(draftHours.toFixed(2)), color: '#F59E0B' },
    ].filter(item => item.value > 0);
    // If empty pie, show placeholder
    if (pieData.length === 0) {
        pieData.push({ name: tr('No Data', 'Aucune Donnée'), value: 1, color: '#E5E7EB' });
    }

    // 4. Line Data (Cumulative)
    let cumSub = 0;
    let cumDraft = 0;
    const lineData = sortedTs.map(ts => {
        const dateStr = new Date(ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short' });
        const hours = ts.totalHours ?? ts.TotalHours ?? 0;
        const statusVal = String(ts.status ?? ts.Status).toLowerCase().trim();
        const isSubmitted = ['1', 'submitted', 'pending', 'en attente', '2', 'validated', 'validé', 'valide', 'approved'].includes(statusVal);
        
        if (isSubmitted) cumSub += hours;
        else cumDraft += hours;
        
        return {
            day: dateStr,
            submitted: Number(cumSub.toFixed(2)),
            draft: Number(cumDraft.toFixed(2))
        };
    });
    if (lineData.length === 0) {
        lineData.push({ day: '-', submitted: 0, draft: 0 });
    }

    // 5. Area Data (By Task/Project)
    const taskMap = {};
    sortedTs.forEach(ts => {
        const lines = getLines(ts);
        lines.forEach(line => {
            const taskName = line.taskName ?? line.TaskName ?? line.projectName ?? line.ProjectName ?? tr('Other', 'Autre');
            const hrs = line.workedHours ?? line.WorkedHours ?? 0;
            taskMap[taskName] = (taskMap[taskName] || 0) + hrs;
        });
    });
    
    let areaData = Object.keys(taskMap).map(task => ({
        task: task.substring(0, 10) + (task.length > 10 ? '...' : ''), // truncate long names
        hours: Number(taskMap[task].toFixed(2))
    }));
    
    // If no lines found, fallback to generic structure
    if (areaData.length === 0) {
        areaData = [
            { task: tr('Development', 'Développement'), hours: 0 },
            { task: tr('Design', 'Design'), hours: 0 },
            { task: tr('Meeting', 'Réunion'), hours: 0 }
        ];
    }

    const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E', '#10B981', '#F59E0B'];

    const renderCustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 z-50">
                    <p className="font-bold text-slate-800 dark:text-white mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ color: entry.color }} className="text-sm font-semibold">
                            {entry.name}: {entry.value}h
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto flex items-center justify-center h-64">
                <p className="text-gray-400 font-medium animate-pulse">{tr('Loading timesheet data...', 'Chargement des données...')}</p>
            </div>
        );
    }

    return (
        <div className="w-full px-4 sm:px-8 mx-auto space-y-8 pb-12">
            
            {/* Header Section */}
            <div className="flex items-center space-x-4 mb-8">
                <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                    <Activity className="w-7 h-7 text-white" />
                </div>
                <div>
                    <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Your Timesheet Report', 'Votre Rapport de Temps')}</h2>
                    <p className="text-gray-500 dark:text-slate-400">{tr('Overview of your productivity and hours.', 'Aperçu de votre productivité et de vos heures.')}</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="glass p-6 rounded-[2rem] border border-white/50 shadow-xl flex items-center space-x-5 hover:scale-105 transition-transform cursor-default">
                    <div className="p-4 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                        <Clock className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold">{tr('Total Timesheet Hours', 'Heures Totales')}</p>
                        <p className="text-2xl font-black text-secondary">{summaryData.totalHours}h</p>
                    </div>
                </div>
                
                <div className="glass p-6 rounded-[2rem] border border-white/50 shadow-xl flex items-center space-x-5 hover:scale-105 transition-transform cursor-default">
                    <div className="p-4 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl">
                        <Calendar className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold">{tr('Last Submitted Period', 'Dernière Période')}</p>
                        <p className="text-sm font-black text-secondary mt-1">{summaryData.period}</p>
                    </div>
                </div>

                <div className="glass p-6 rounded-[2rem] border border-white/50 shadow-xl flex items-center space-x-5 hover:scale-105 transition-transform cursor-default">
                    <div className="p-4 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                        <TrendingUp className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold">{tr('Submitted Total Hours', 'Total Soumis')}</p>
                        <p className="text-2xl font-black text-secondary">{summaryData.submittedHours}h</p>
                    </div>
                </div>

                <div className="glass p-6 rounded-[2rem] border border-white/50 shadow-xl flex items-center space-x-5 hover:scale-105 transition-transform cursor-default">
                    <div className="p-4 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-slate-400 font-bold">{tr('Status', 'Statut')}</p>
                        <p className="text-2xl font-black text-secondary">{summaryData.status}</p>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 gap-8 mt-10">
                
                {/* Chart 1: Bar Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{tr('Weekly Hours Breakdown', 'Répartition Hebdomadaire')}</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="name" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={renderCustomTooltip} cursor={{fill: 'transparent'}} />
                                <Bar dataKey="hours" name={tr('Hours', 'Heures')} radius={[6, 6, 0, 0]} barSize={40} isAnimationActive={false}>
                                    {barData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chart 2: Pie Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{tr('Submission Status', 'Statut de Soumission')}</h3>
                    <div className="h-72 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie 
                                    data={pieData} 
                                    cx="50%" 
                                    cy="50%" 
                                    innerRadius={70} 
                                    outerRadius={100} 
                                    paddingAngle={5} 
                                    dataKey="value" 
                                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`} 
                                    labelLine={false}
                                    stroke="none"
                                    isAnimationActive={false}
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <RechartsTooltip content={renderCustomTooltip} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chart 3: Line Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{tr('Cumulative Productivity', 'Productivité Cumulée')}</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="day" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={renderCustomTooltip} />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Line type="monotone" dataKey="submitted" name={tr('Submitted', 'Soumis')} stroke="#10B981" strokeWidth={4} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} isAnimationActive={false} />
                                <Line type="monotone" dataKey="draft" name={tr('Draft', 'Brouillon')} stroke="#F59E0B" strokeWidth={4} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chart 4: Area Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{tr('Hours by Category', 'Heures par Catégorie')}</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="task" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={renderCustomTooltip} />
                                <Area type="monotone" dataKey="hours" name={tr('Hours', 'Heures')} stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
                
            </div>
        </div>
    );
};

export default UserReporting;
