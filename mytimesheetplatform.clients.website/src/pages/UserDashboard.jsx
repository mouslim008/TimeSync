import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Clock, CheckCircle2, Bell, TrendingUp, X, Briefcase, User, Calendar, ClipboardList
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import api from '../api';
import apiLateral from '../apiLateral';
import { fetchSavedTimesheets, getTimesheetItems } from '../utils/timesheetApi';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell,
  LineChart, Line, AreaChart, Area
} from 'recharts';

const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

const toNumber = (value) => Number(value ?? 0) || 0;

const getLines = (timesheet) =>
    timesheet?.lines ??
    timesheet?.Lines ??
    timesheet?.timesheetLines ??
    timesheet?.TimesheetLines ??
    timesheet?.items ??
    timesheet?.Items ??
    timesheet?.data ??
    [];

const getTimesheetTotal = (timesheet) => {
    console.log('UserDashboard: Calculating total for timesheet:', timesheet);
    const total = toNumber(
        timesheet?.totalHours ?? 
        timesheet?.TotalHours ?? 
        timesheet?.totalhours ??
        timesheet?.total_hours ??
        timesheet?.hours ??
        timesheet?.Hours
    );
    console.log('UserDashboard: Direct total:', total);
    if (total > 0) return total;

    const lines = getLines(timesheet);
    console.log('UserDashboard: Lines to calculate from:', lines);
    const sumFromLines = lines.reduce((sum, line) => {
        const lineHours = toNumber(
            line.workedHours ?? 
            line.WorkedHours ?? 
            line.hours ?? 
            line.Hours ??
            line.totalHours ??
            line.TotalHours
        );
        console.log('UserDashboard: Line hours:', lineHours, 'from line:', line);
        return sum + lineHours;
    }, 0);
    console.log('UserDashboard: Sum from lines:', sumFromLines);
    return sumFromLines;
};

const isSubmittedTimesheet = (timesheet) => {
    const status = timesheet?.status ?? timesheet?.Status;
    const normalized = String(status ?? '').toLowerCase().trim();
    return normalized === '1' || normalized === '2' || normalized === 'submitted' || normalized === 'approved';
};

const getTimesheetSortDate = (timesheet) => {
    const value =
        timesheet?.endDate ??
        timesheet?.EndDate ??
        timesheet?.timesheetDate ??
        timesheet?.TimesheetDate ??
        timesheet?.startDate ??
        timesheet?.StartDate;

    const time = value ? new Date(value).getTime() : 0;
    return Number.isNaN(time) ? 0 : time;
};

const formatHours = (hours) => {
    const rounded = Math.round(toNumber(hours) * 100) / 100;
    return Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(2);
};

const formatTimesheetStatus = (status, t) => {
    const normalized = String(status ?? '').toLowerCase().trim();
    if (normalized === '1' || normalized === 'submitted') return t('status.submitted', 'Submitted');
    if (normalized === '2' || normalized === 'approved') return t('status.approved', 'Approved');
    if (normalized === '3' || normalized === 'rejected') return t('status.rejected', 'Rejected');
    if (normalized === '0' || normalized === 'draft') return t('status.draft', 'Draft');
    return String(status ?? '');
};

const formatReportPeriod = (timesheet) => {
    const start = timesheet?.startDate ?? timesheet?.StartDate ?? timesheet?.timesheetDate ?? timesheet?.TimesheetDate;
    const end = timesheet?.endDate ?? timesheet?.EndDate ?? start;
    const startDate = start ? new Date(start) : null;
    const endDate = end ? new Date(end) : null;

    if (!startDate || Number.isNaN(startDate.getTime())) return 'Latest submitted timesheet';
    if (!endDate || Number.isNaN(endDate.getTime())) return startDate.toLocaleDateString();
    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
};

const UserDashboard = () => {
    const { user, activeSessionSeconds } = useAuth();
    const { t, language } = useThemeLanguage();

    const [stats, setStats] = useState({ total_hours: 0, active_projects: 0, total_timesheet_hours: 0 });
    const [projectHours, setProjectHours] = useState([]);
    const [projects, setProjects] = useState([]);
    const [latestReport, setLatestReport] = useState(null);
    const [profile, setProfile] = useState(null);
    const [notificationPopup, setNotificationPopup] = useState(null);
    const [unreadNotifications, setUnreadNotifications] = useState([]);
    const [timesheets, setTimesheets] = useState([]);

    // Define colors for the chart bars like the example
    const barColors = [
        'bg-green-400',
        'bg-cyan-500',
        'bg-blue-400',
        'bg-amber-400',
        'bg-red-500',
        'bg-purple-400',
        'bg-pink-400'
    ];

    const fetchData = async () => {
        const currentUserId = user?.id ?? user?.Id;

        const fetchProfile = async () => {
            try {
                const profileRes = await api.get('/User/me');
                const profileData = profileRes.data;
                if (profileData && profileData.isSuccess !== false) {
                    setProfile(profileData);
                }
            } catch (err) {
                console.error('UserDashboard: Error fetching profile:', err);
            }
        };

        const fetchAssignmentsAndProjects = async () => {
            let assignedProjectCount = 0;
            let userProjectIds = [];
            try {
                const clients = [api, apiLateral];
                for (const client of clients) {
                    try {
                        const response = await client.get('/Assignment');
                        const assignments = getTimesheetItems(response.data);
                        userProjectIds = assignments
                            .filter(a => String(a.userId ?? a.UserId) === String(currentUserId))
                            .filter(a => (a.isActive ?? a.IsActive ?? true) !== false)
                            .map(a => a.projectId ?? a.ProjectId)
                            .filter(Boolean);
                        assignedProjectCount = new Set(userProjectIds).size;
                        break;
                    } catch (err) {
                        console.warn('UserDashboard: Failed to fetch assignments:', err.message);
                    }
                }
            } catch (err) {
                console.error('UserDashboard: Error calculating active projects:', err);
            }

            try {
                const clients = [api, apiLateral];
                for (const client of clients) {
                    try {
                        const res = await client.get('/Project');
                        const allProjects = getTimesheetItems(res.data);
                        let userProjects = allProjects.filter(p => 
                            userProjectIds.includes(String(p.id ?? p.Id))
                        );
                        
                        if (userProjects.length === 0) {
                            // If no assigned projects, show all projects by default
                            userProjects = allProjects;
                        }
                        
                        if (userProjects.length > 0) {
                            const projectData = userProjects.map(p => ({
                                name: p.name ?? p.Name ?? t('common.unknownProject'),
                                hours: toNumber(p.estimatedHours ?? p.EstimatedHours)
                            }));
                            setProjects(projectData);
                            setProjectHours(projectData);
                            break;
                        }
                    } catch (err) {
                        console.warn('UserDashboard: Failed to fetch projects:', err.message);
                    }
                }
            } catch (err) {
                console.error('UserDashboard: Error fetching projects:', err);
            }
            return assignedProjectCount;
        };

        const fetchTimesheetsList = async () => {
            try {
                const clients = [api, apiLateral];
                let userTimesheets = [];
                let fetchSuccess = false;

                for (const client of clients) {
                    try {
                        const response = await client.get('/Timesheet/my');
                        userTimesheets = getTimesheetItems(response.data);
                        fetchSuccess = true;
                        break;
                    } catch (err) {}
                }

                if (!fetchSuccess) {
                    userTimesheets = await fetchSavedTimesheets();
                }

                let detailedTimesheets = userTimesheets;

                const actionedTimesheets = detailedTimesheets
                    .filter(ts => {
                        const status = String(ts.status ?? ts.Status).toLowerCase().trim();
                        return ['1', '2', '3', 'submitted', 'approved', 'rejected', 'pending', 'validated', 'en attente', 'validé', 'valide', 'rejeté'].includes(status);
                    })
                    .sort((a, b) => getTimesheetSortDate(b) - getTimesheetSortDate(a));

                const latestSubmitted = actionedTimesheets[0] ?? null;

                const submittedTimesheets = detailedTimesheets.filter(isSubmittedTimesheet);
                const totalTimesheetHours = submittedTimesheets.reduce((sum, ts) => sum + getTimesheetTotal(ts), 0);

                setLatestReport(latestSubmitted ? {
                    period: formatReportPeriod(latestSubmitted),
                    totalHours: getTimesheetTotal(latestSubmitted),
                    status: latestSubmitted.status ?? latestSubmitted.Status
                } : null);
                
                setTimesheets(detailedTimesheets);
                return totalTimesheetHours;
            } catch (err) {
                console.error('UserDashboard: Error fetching timesheets:', err);
                return 0;
            }
        };

        const fetchNotifications = async () => {
            try {
                const notifRes = await api.get('/Notification/me');
                const notifData = notifRes.data?.items ?? notifRes.data?.Items ?? [];
                const unread = notifData.filter(n => !(n.isRead ?? n.IsRead));
                setUnreadNotifications(unread);
                if (unread.length > 0) {
                    setNotificationPopup({
                        title: unread[0].title ?? unread[0].Title,
                        message: unread[0].message ?? unread[0].Message
                    });
                }
            } catch (err) {
                console.error('UserDashboard: Error fetching notifications:', err);
            }
        };

        const [, projCount, tsHours] = await Promise.all([
            fetchProfile(),
            fetchAssignmentsAndProjects(),
            fetchTimesheetsList(),
            fetchNotifications()
        ]);

        setStats({
            total_hours: tsHours,
            active_projects: projCount || 0,
            total_timesheet_hours: tsHours || 0
        });
    };

    useEffect(() => {
        fetchData();
    }, [user, language]);

    const displayName = profile
        ? `${profile.firstName ?? profile.FirstName ?? ''} ${profile.lastName ?? profile.LastName ?? ''}`.trim()
        : user?.name || '';
    const displayRole = (profile?.roles ?? user?.roles ?? []).length > 0
        ? (profile?.roles ?? user?.roles ?? [])[0].name ?? (profile?.roles ?? user?.roles ?? [])[0].Name ?? user?.role
        : user?.role || 'employee';

    const maxVal = Math.max(1, ...projectHours.map(p => p.hours));

    const sortedTs = [...timesheets].sort((a, b) => new Date(a.startDate ?? a.StartDate) - new Date(b.startDate ?? b.StartDate));

    let submittedHours = 0;
    let draftHours = 0;
    sortedTs.forEach(ts => {
        const hours = getTimesheetTotal(ts);
        if (isSubmittedTimesheet(ts)) submittedHours += hours;
        else draftHours += hours;
    });

    const recentTs = sortedTs.slice(-4);
    const barData = recentTs.map(ts => {
        const dateStr = new Date(ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short' });
        return { name: dateStr, hours: getTimesheetTotal(ts) };
    });

    const pieData = [
        { name: t('submitted', 'Submitted'), value: Number(submittedHours.toFixed(2)), color: '#10B981' },
        { name: t('draft', 'Draft'), value: Number(draftHours.toFixed(2)), color: '#F59E0B' },
    ].filter(item => item.value > 0);
    if (pieData.length === 0) pieData.push({ name: t('noData', 'No Data'), value: 1, color: '#E5E7EB' });

    let cumSub = 0;
    let cumDraft = 0;
    const lineData = sortedTs.map(ts => {
        const dateStr = new Date(ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short' });
        const hours = getTimesheetTotal(ts);
        if (isSubmittedTimesheet(ts)) cumSub += hours; else cumDraft += hours;
        return { day: dateStr, submitted: Number(cumSub.toFixed(2)), draft: Number(cumDraft.toFixed(2)) };
    });

    const taskMap = {};
    sortedTs.forEach(ts => {
        getLines(ts).forEach(line => {
            const taskName = line.taskName ?? line.TaskName ?? line.projectName ?? line.ProjectName ?? t('userDashboard.other', 'Other');
            taskMap[taskName] = (taskMap[taskName] || 0) + toNumber(line.workedHours ?? line.WorkedHours);
        });
    });
    let areaData = Object.keys(taskMap).map(task => ({ task: task.substring(0, 10) + (task.length > 10 ? '...' : ''), hours: Number(taskMap[task].toFixed(2)) }));

    const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E', '#10B981', '#F59E0B'];

    const renderCustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 z-50">
                    <p className="font-bold text-slate-800 dark:text-white mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ color: entry.color }} className="text-sm font-semibold">{entry.name}: {entry.value}h</p>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full mx-auto space-y-8 px-8 min-h-screen flex flex-col">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <User className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-secondary tracking-tight mb-1">{t('userDashboard.title')}</h1>
                        <p className="text-gray-500 dark:text-slate-400 font-medium">
                            {t('userDashboard.welcome', { name: displayName })}
                        </p>
                        <span className="inline-block mt-1 px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-xl uppercase">
                            {displayRole.toLowerCase() === 'employee' ? t('role.employee', 'Employee') : displayRole}
                        </span>
                    </div>
                </div>
            </div>

            {unreadNotifications.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass rounded-[2rem] p-6 border-2 border-primary/30 bg-primary/5 shadow-xl"
                >
                    <div className="flex items-start space-x-4">
                        <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                            <Bell className="w-8 h-8" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-xl font-bold text-secondary">
                                {t('userDashboard.youHaveNewNotifications')} ({unreadNotifications.length})
                            </h3>
                            <div className="mt-2 space-y-2">
                                {unreadNotifications.slice(0, 3).map((n, i) => (
                                    <p key={n.id ?? n.Id} className="text-gray-600 dark:text-slate-300">
                                        • {n.title ?? n.Title}
                                    </p>
                                ))}
                            </div>
                        </div>
                        <button
                            onClick={() => window.location.href = '/user-notifications'}
                            className="px-6 py-3 gradient-primary text-white rounded-xl font-bold hover:shadow-lg hover:shadow-primary/30 transition-all"
                        >
                            {t('userDashboard.viewAll')}
                        </button>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`glass rounded-[2rem] p-8 border shadow-xl flex items-center space-x-6 bg-primary/10 text-primary border-primary/20 dark:bg-primary/10 dark:text-primary dark:border-primary/30`}>
                    <div className={`p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm`}>
                        <Clock className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-bold uppercase tracking-widest opacity-60 mb-1">{t('userDashboard.totalHours')}</p>
                        <p className="text-3xl font-black">{formatTime(activeSessionSeconds)}</p>
                    </div>
                </div>
                <StatCard icon={Briefcase} label={t('userDashboard.activeProjects')} value={stats.active_projects} color="indigo" />
                <div className={`glass rounded-[2rem] p-8 border shadow-xl flex items-center space-x-6 bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800/30`}>
                    <div className={`p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm`}>
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-bold uppercase tracking-widest opacity-60 mb-1">{t('userDashboard.totalTimesheetHours', 'Total Timesheet Hours')}</p>
                        <p className="text-3xl font-black">{formatHours(stats.total_timesheet_hours)}h</p>
                    </div>
                </div>
            </div>

            <div className="glass rounded-[2.5rem] p-8 border border-white/50 shadow-xl mb-8">
                <h2 className="text-2xl font-black text-center text-secondary mb-8">{t('userDashboard.yourTimesheetReport', 'Your Timesheet Report')}</h2>
                {latestReport ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                        <div className="flex flex-col items-center space-y-2">
                            <Calendar className="w-8 h-8 text-primary" />
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('userDashboard.lastSubmittedPeriod', 'Last Submitted Period')}</p>
                            <p className="text-lg font-black text-secondary">{latestReport.period}</p>
                        </div>
                        <div className="flex flex-col items-center space-y-2">
                            <Clock className="w-8 h-8 text-emerald-600" />
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('userDashboard.submittedTotalHours', 'Submitted Total Hours')}</p>
                            <p className="text-3xl font-black text-emerald-700">{formatHours(latestReport.totalHours)}h</p>
                        </div>
                        <div className="flex flex-col items-center space-y-2">
                            <ClipboardList className="w-8 h-8 text-secondary" />
                            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">{t('userDashboard.lastSubmittedTimesheetStatus', 'Last Submitted Timesheet Status')}</p>
                            <p className="text-lg font-black text-secondary">{formatTimesheetStatus(latestReport.status, t)}</p>
                        </div>
                    </div>
                ) : (
                    <p className="text-center text-gray-500 dark:text-slate-400">{t('userDashboard.noSubmittedTimesheet', 'No submitted timesheet report yet.')}</p>
                )}
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
                {/* Chart 1: Bar Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{t('weeklyHours', 'Weekly Hours Breakdown')}</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="name" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={renderCustomTooltip} cursor={{fill: 'transparent'}} />
                                <Bar dataKey="hours" name={t('hours', 'Hours')} radius={[6, 6, 0, 0]} barSize={40} isAnimationActive={false}>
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
                    <h3 className="text-xl font-bold text-secondary mb-6">{t('submissionStatus', 'Submission Status')}</h3>
                    <div className="h-72 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} stroke="none" isAnimationActive={false}>
                                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <RechartsTooltip content={renderCustomTooltip} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chart 3: Line Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{t('cumulativeProductivity', 'Cumulative Productivity')}</h3>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="day" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                <RechartsTooltip content={renderCustomTooltip} />
                                <Legend verticalAlign="top" height={36} iconType="circle" />
                                <Line type="monotone" dataKey="submitted" name={t('submitted', 'Submitted')} stroke="#10B981" strokeWidth={4} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} isAnimationActive={false} />
                                <Line type="monotone" dataKey="draft" name={t('draft', 'Draft')} stroke="#F59E0B" strokeWidth={4} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} isAnimationActive={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Chart 4: Area Chart */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                    <h3 className="text-xl font-bold text-secondary mb-6">{t('hoursByCategory', 'Hours by Category')}</h3>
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
                                <Area type="monotone" dataKey="hours" name={t('hours', 'Hours')} stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
            
            <div className="grid grid-cols-1 gap-8">
                <div className="glass rounded-[2.5rem] p-8 border border-white/50 shadow-xl h-[450px] flex flex-col">
                    <div className="flex items-center space-x-3 mb-8">
                        <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <h2 className="text-xl font-bold text-secondary">{t('userDashboard.estimatedHoursPerProject', 'Estimated Hours per Project')}</h2>
                    </div>
                    {projectHours.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-gray-500 dark:text-slate-400">
                            {t('userDashboard.noProjectsWithEstimatedHours', 'No projects with estimated hours yet.')}
                        </div>
                    ) : (
                        <div className="flex-1 flex items-end justify-around px-2 pb-6 overflow-x-auto">
                            {projectHours.map((item, idx) => (
                                <div key={idx} className="flex flex-col items-center space-y-4 group min-w-[80px]">
                                    <div className="relative flex justify-center w-20">
                                        <span className="absolute -top-6 text-[10px] font-bold text-gray-700 dark:text-slate-300">
                                            {formatHours(item.hours)}h
                                        </span>
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${(item.hours / maxVal) * 200}px` }}
                                            className={`w-12 rounded-t-xl shadow-lg transition-all cursor-pointer ${barColors[idx % barColors.length]}`}
                                        >
                                        </motion.div>
                                    </div>
                                    <div className="text-center w-24">
                                        <span className="block text-[10px] font-bold text-gray-600 dark:text-slate-400 truncate" title={item.name}>
                                            {item.name}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="grid grid-cols-1 gap-8 flex-1">
                <div className="glass rounded-[2.5rem] p-8 border border-white/50 shadow-xl min-h-[500px] flex flex-col items-center justify-center flex-1">
                    <div className="p-6 bg-primary/5 rounded-3xl mb-6">
                        <CheckCircle2 className="w-16 h-16 text-primary/40" />
                    </div>
                    <h3 className="text-xl font-bold text-secondary mb-2">{t('userDashboard.yourProfile')}</h3>
                    <div className="space-y-2 text-center">
                        <p className="text-gray-600 dark:text-slate-300 font-medium">{displayName || t('userDashboard.noName')}</p>
                        <p className="text-gray-400 dark:text-slate-400 text-sm">{profile?.email ?? user?.email ?? ''}</p>
                        <p className="text-gray-400 dark:text-slate-400 text-sm">{profile?.matricule ?? ''}</p>
 <p className={`inline-block px-4 py-1.5 rounded-xl text-xs font-bold uppercase mt-2 ${displayRole === 'admin' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' : displayRole === 'manager' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : displayRole === 'hr' ? 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300' : 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'}`}>
                            {displayRole.toLowerCase() === 'employee' ? t('role.employee', 'Employee') : displayRole}
                        </p>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {notificationPopup && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, x: 30 }}
                        animate={{ opacity: 1, y: 0, x: 0 }}
                        exit={{ opacity: 0, y: -20, x: 30 }}
                        className="fixed top-8 right-8 p-5 rounded-2xl shadow-2xl z-[110] bg-white dark:bg-slate-800 border border-primary/20 flex items-start space-x-3 max-w-md"
                    >
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                            <Bell className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-secondary">{t('userDashboard.newNotification')}</p>
                            <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">{notificationPopup.message}</p>
                        </div>
                        <button onClick={() => setNotificationPopup(null)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-4 h-4" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const StatCard = ({ icon: Icon, label, value, color }) => {
    const colors = {
        primary: 'bg-primary/10 text-primary border-primary/20',
        amber: 'bg-amber-50 text-amber-600 border-amber-100',
        indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100'
    };
    const darkColors = {
        primary: 'dark:bg-primary/10 dark:text-primary dark:border-primary/30',
        amber: 'dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/30',
        indigo: 'dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-800/30'
    };

    return (
        <div className={`glass rounded-[2rem] p-8 border shadow-xl flex items-center space-x-6 ${colors[color]} ${darkColors[color]}`}>
            <div className={`p-4 rounded-2xl bg-white dark:bg-slate-800 shadow-sm`}>
                <Icon className="w-8 h-8" />
            </div>
            <div>
                <p className="text-sm font-bold uppercase tracking-widest opacity-60 mb-1">{label}</p>
                <p className="text-3xl font-black">{value}</p>
            </div>
        </div>
    );
};

export default UserDashboard;
