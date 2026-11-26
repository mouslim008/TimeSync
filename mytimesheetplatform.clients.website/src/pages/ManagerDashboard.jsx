import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Download, Users, FileText, CheckCircle, CheckCircle2, Clock, Archive, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import apiLateral from '../apiLateral';
import { fetchSavedTimesheets } from '../utils/timesheetApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import html2canvas from 'html2canvas';

const getWeeksInMonth = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const weeks = [];
  let currentWeek = [];
  
  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6;
  
  for (let i = startDayOfWeek; i > 0; i--) {
    currentWeek.push(new Date(year, month, 1 - i));
  }
  
  for (let i = 1; i <= lastDay.getDate(); i++) {
    if (currentWeek.length === 7) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
    currentWeek.push(new Date(year, month, i));
  }
  
  while (currentWeek.length < 7) {
    currentWeek.push(new Date(year, month + 1, currentWeek.length - lastDay.getDate() + 1));
  }
  weeks.push(currentWeek);
  
  return weeks;
};

const ManagerDashboard = () => {
    const { user } = useAuth();
    const { language } = useThemeLanguage();
    const navigate = useNavigate();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const chart1Ref = React.useRef(null);
    const chart2Ref = React.useRef(null);
    const chart3Ref = React.useRef(null);
    const chart4Ref = React.useRef(null);

    const [timesheets, setTimesheets] = useState([]);
    const [profile, setProfile] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [selectedTimesheet, setSelectedTimesheet] = useState(null);
    const [status, setStatus] = useState(null);
    const [selectedEmployee, setSelectedEmployee] = useState('all');
    const [filterMonth, setFilterMonth] = useState('all');
    const [filterWeek, setFilterWeek] = useState('all');
    const [filterDate, setFilterDate] = useState('');
    const [validatingId, setValidatingId] = useState(null);
    const [showExportModal, setShowExportModal] = useState(false);

    const fetchData = async () => {
        console.log('ManagerDashboard: fetchData() called!');

        const fetchProfile = async () => {
            try {
                const profileRes = await api.get('/User/me');
                const profileData = profileRes.data;
                if (profileData && profileData.isSuccess !== false) {
                    setProfile(profileData);
                }
            } catch (err) {
                console.error('ManagerDashboard: fetchData error for User/me', err);
            }
        };

        const fetchTimesheetsList = async () => {
            try {
                const timesheets = await fetchSavedTimesheets();
                setTimesheets(timesheets);
            } catch (err) {
                console.error('ManagerDashboard: fetchSavedTimesheets error', err);
                setTimesheets([]);
            }
        };

        const fetchProjects = async () => {
            try {
                const res = await api.get('/Project');
                const raw = res.data;
                const items = raw?.items ?? raw?.Items ?? [];
                setProjects(Array.isArray(items) ? items : []);
            } catch (err) {
                try {
                    const res = await apiLateral.get('/Project');
                    const raw = res.data;
                    const items = raw?.items ?? raw?.Items ?? [];
                    setProjects(Array.isArray(items) ? items : []);
                } catch (e) {
                    setProjects([]);
                }
            }
        };

        const fetchTasks = async () => {
            try {
                const res = await api.get('/WorkTask');
                const raw = res.data;
                const items = raw?.items ?? raw?.Items ?? [];
                setTasks(Array.isArray(items) ? items : []);
            } catch (err) {
                try {
                    const res = await apiLateral.get('/WorkTask');
                    const raw = res.data;
                    const items = raw?.items ?? raw?.Items ?? [];
                    setTasks(Array.isArray(items) ? items : []);
                } catch (e) {
                    setTasks([]);
                }
            }
        };

        const fetchAssignments = async () => {
            try {
                const res = await api.get('/Assignment');
                const raw = res.data;
                const items = raw?.items ?? raw?.Items ?? [];
                setAssignments(Array.isArray(items) ? items : []);
            } catch (err) {
                setAssignments([]);
            }
        };

        const fetchEmployees = async () => {
            try {
                const response = await apiLateral.get('/User');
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
            } catch (err) {
                setEmployees([]);
            }
        };

        await Promise.all([
            fetchProfile(),
            fetchTimesheetsList(),
            fetchProjects(),
            fetchTasks(),
            fetchAssignments(),
            fetchEmployees()
        ]);
    };

    useEffect(() => {
        fetchData();

        window.addEventListener('focus', fetchData);
        window.addEventListener('timesheets:changed', fetchData);

        return () => {
            window.removeEventListener('focus', fetchData);
            window.removeEventListener('timesheets:changed', fetchData);
        };
    }, []);

    const getEmployeeName = (email) => {
        const emp = employees.find(e => e.email === email);
        return emp ? emp.name : email;
    };

    const getProjectName = (projectId) => {
        const p = projects.find(pr => (pr.id ?? pr.Id) === projectId);
        return p ? (p.name ?? p.Name) : tr('Unknown', 'Inconnu');
    };

    const getProjectContributors = (projectId) => {
        const ids = assignments
            .filter(a => (a.projectId ?? a.ProjectId) === projectId)
            .map(a => a.userId ?? a.UserId);
        return employees.filter(e => ids.includes(e.id));
    };

    const getTaskAssignees = (t) => {
        const rawDesc = t.description ?? t.Description ?? '';
        let desc = rawDesc;
        if (rawDesc.includes('|||')) {
            desc = rawDesc.split('|||')[1];
        }
        if (desc === 'UNASSIGNED') return [];
        if (desc && desc.trim().length > 0 && desc.includes('@')) {
            const emails = desc.split(',').map(e => e.trim());
            return employees.filter(e => emails.includes(e.email));
        }
        return getProjectContributors(t.projectId ?? t.ProjectId);
    };

    const getDisplayStatus = (statusVal) => {
        const val = String(statusVal ?? '').toLowerCase().trim();
        
        if (val === '2' || val === 'validated' || val === 'validé' || val === 'valide' || val === 'approved') {
            return tr('Validated', 'Validé');
        } else if (val === '1' || val === 'submitted' || val === 'pending' || val === 'en attente') {
            return tr('Pending', 'En attente');
        } else if (val === '3' || val === 'rejected') {
            return tr('Rejected', 'Rejeté');
        } else if (val === '0' || val === 'draft') {
            return tr('Draft', 'Brouillon');
        } else {
            return statusVal;
        }
    };

    const getTimesheetStatus = (timesheet) => timesheet?.status ?? timesheet?.Status;

    let filteredTimesheets = timesheets;

    if (selectedEmployee !== 'all') {
        filteredTimesheets = filteredTimesheets.filter(ts => {
            const selectedEmp = employees.find(e => e.id === selectedEmployee);
            if (!selectedEmp) return false;
            return String(ts.userId ?? ts.UserId ?? '') === String(selectedEmp.id) ||
                   (ts.userFullName ?? ts.UserFullName ?? '') === selectedEmp.name || 
                   (ts.userEmail ?? ts.UserEmail ?? ts.email ?? ts.Email ?? '') === selectedEmp.email;
        });
    }

    if (filterDate) {
        const dateObj = new Date(filterDate);
        filteredTimesheets = filteredTimesheets.filter(ts => {
            const submitDateRaw = ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate;
            if (!submitDateRaw) return false;
            
            const d = new Date(submitDateRaw);
            return d.getFullYear() === dateObj.getFullYear() && 
                   d.getMonth() === dateObj.getMonth() && 
                   d.getDate() === dateObj.getDate();
        });
    } else {
        if (filterMonth !== 'all') {
            filteredTimesheets = filteredTimesheets.filter(ts => {
                return new Date(ts.startDate ?? ts.StartDate).getMonth() === parseInt(filterMonth);
            });
        }

        if (filterMonth !== 'all' && filterWeek !== 'all') {
            filteredTimesheets = filteredTimesheets.map(ts => {
                const tsMonth = new Date(ts.startDate ?? ts.StartDate).getMonth();
                const tsYear = new Date(ts.startDate ?? ts.StartDate).getFullYear();
                const weeks = getWeeksInMonth(new Date(tsYear, tsMonth, 1));
                const targetWeek = weeks[parseInt(filterWeek)] || [];
                
                const isDateInWeek = (dateStr) => {
                    const d = new Date(dateStr);
                    return targetWeek.some(wd => wd.getFullYear() === d.getFullYear() && wd.getMonth() === d.getMonth() && wd.getDate() === d.getDate());
                };
                
                const lines = (ts.lines ?? ts.Lines ?? []).filter(l => isDateInWeek(l.workDate ?? l.WorkDate));
                if (lines.length === 0) return null;
                
                // Do not recalculate totalHours to keep the actual submitted total hours
                return {
                    ...ts,
                    lines: lines,
                    Lines: lines
                };
            }).filter(ts => ts !== null);
        }
    }

    let filteredTasks = tasks.filter(t => String(t.status ?? t.Status ?? '').toLowerCase() !== 'archived');
    if (selectedEmployee !== 'all') {
        filteredTasks = filteredTasks.filter(t => {
            const assignees = getTaskAssignees(t);
            return assignees.some(e => String(e.id) === String(selectedEmployee));
        });
    }

    const pendingTasks = filteredTasks.filter(t => (t.status ?? t.Status)?.toLowerCase() !== 'completed');
    const completedTasks = filteredTasks.filter(t => (t.status ?? t.Status)?.toLowerCase() === 'completed');

    // CHART 1: Timesheet Status (Pie Chart)
    const statusCounts = { Validated: 0, Pending: 0, Draft: 0, Rejected: 0 };
    filteredTimesheets.forEach(ts => {
        const s = getDisplayStatus(getTimesheetStatus(ts));
        if (s === tr('Validated', 'Validé')) statusCounts.Validated++;
        else if (s === tr('Pending', 'En attente')) statusCounts.Pending++;
        else if (s === tr('Rejected', 'Rejeté')) statusCounts.Rejected++;
        else statusCounts.Draft++;
    });
    const pieData = [
        { name: tr('Validated', 'Validé'), value: statusCounts.Validated, color: '#10B981' },
        { name: tr('Pending', 'En attente'), value: statusCounts.Pending, color: '#3B82F6' },
        { name: tr('Draft', 'Brouillon'), value: statusCounts.Draft, color: '#F59E0B' },
        { name: tr('Rejected', 'Rejeté'), value: statusCounts.Rejected, color: '#F43F5E' }
    ].filter(i => i.value > 0);
    if (pieData.length === 0) pieData.push({ name: tr('No Data', 'Aucune Donnée'), value: 1, color: '#E5E7EB' });

    // CHART 2: Tasks by Project (Bar Chart)
    const taskProjMap = {};
    filteredTasks.forEach(t => {
        const pName = getProjectName(t.projectId ?? t.ProjectId).substring(0, 15);
        if (!taskProjMap[pName]) taskProjMap[pName] = { name: pName, pending: 0, completed: 0 };
        if ((t.status ?? t.Status)?.toLowerCase() === 'completed') taskProjMap[pName].completed++;
        else taskProjMap[pName].pending++;
    });
    const barData = Object.values(taskProjMap).slice(0, 8);
    if (barData.length === 0) barData.push({ name: '-', pending: 0, completed: 0 });

    // CHART 3: Employee Hours (Area Chart)
    const empHoursMap = {};
    filteredTimesheets.forEach(ts => {
        const empName = (ts.userFullName ?? ts.UserFullName ?? 'Unknown').split(' ')[0];
        const hrs = ts.totalHours ?? ts.TotalHours ?? 0;
        empHoursMap[empName] = (empHoursMap[empName] || 0) + hrs;
    });
    const areaData = Object.keys(empHoursMap).map(k => ({ name: k, hours: Number(empHoursMap[k].toFixed(2)) }));
    if (areaData.length === 0) areaData.push({ name: '-', hours: 0 });

    // CHART 4: Timesheet Submissions per Employee (Line Chart)
    const empSubMap = {};
    filteredTimesheets.forEach(ts => {
        const empName = (ts.userFullName ?? ts.UserFullName ?? 'Unknown').split(' ')[0];
        empSubMap[empName] = (empSubMap[empName] || 0) + 1;
    });
    const lineData = Object.keys(empSubMap).map(k => ({ name: k, count: empSubMap[k] }));
    if (lineData.length === 0) lineData.push({ name: '-', count: 0 });

    const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F43F5E', '#10B981', '#F59E0B'];

    const renderCustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-xl border border-gray-100 dark:border-slate-700 z-50">
                    <p className="font-bold text-slate-800 dark:text-white mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} style={{ color: entry.color || entry.fill }} className="text-sm font-semibold">
                            {entry.name}: {entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    const showStatus = (type, message) => {
        setStatus({ type, message });
        setTimeout(() => setStatus(null), 3500);
    };

    const handleArchiveTask = async (taskId) => {
        try {
            const response = await api.post(`/WorkTask/${taskId}/status`, { status: 'Archived' });
            if (response.data?.isSuccess === false) {
                showStatus('error', response.data?.warningMessage || tr('Unable to archive task.', 'Impossible d archiver la tache.'));
                return;
            }
            setTasks(prev => prev.map(t => (t.id ?? t.Id) === taskId ? { ...t, status: 'Archived', Status: 'Archived' } : t));
            setSelectedTask(null);
            showStatus('success', tr('Task archived.', 'Tache archivee.'));
        } catch (err) {
            console.error('Error archiving task:', err);
            showStatus('error', err?.response?.data?.warningMessage || err?.message || tr('Unable to archive task.', 'Impossible d archiver la tache.'));
        }
    };

    const handleExportPDF = async () => {
        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.height;

        doc.setFontSize(18);
        doc.text(tr('Manager Dashboard Report', 'Rapport Tableau de Bord Manager'), 14, 20);

        doc.setFontSize(11);
        doc.text(`${tr('Generated on:', 'Genere le :')} ${new Date().toLocaleDateString()}`, 14, 28);
        const selectedEmpName = selectedEmployee === 'all' 
            ? tr('All', 'Tous') 
            : (employees.find(e => e.id === selectedEmployee)?.name || selectedEmployee);
        doc.text(`${tr('Selected Employee:', 'Employe selectionne :')} ${selectedEmpName}`, 14, 34);

        let startY = 45;

        if (pendingTasks.length > 0 || completedTasks.length > 0) {
            doc.setFontSize(14);
            doc.text(tr('Tasks Overview', 'Apercu des Taches'), 14, startY);

            const taskData = [
                ...pendingTasks.map(t => {
                    const assignees = getTaskAssignees(t);
                    const assignedTo = assignees.length > 0 ? assignees.map(c => c.name).join(', ') : tr('None', 'Aucun');
                    return [
                        t.name ?? t.Name,
                        getProjectName(t.projectId ?? t.ProjectId),
                        assignedTo,
                        tr('Pending', 'En cours')
                    ];
                }),
                ...completedTasks.map(t => {
                    const assignees = getTaskAssignees(t);
                    const assignedTo = assignees.length > 0 ? assignees.map(c => c.name).join(', ') : tr('None', 'Aucun');
                    return [
                        t.name ?? t.Name,
                        getProjectName(t.projectId ?? t.ProjectId),
                        assignedTo,
                        tr('Completed', 'Terminee')
                    ];
                })
            ];

            autoTable(doc, {
                startY: startY + 5,
                head: [[tr('Task', 'Tache'), tr('Project', 'Projet'), tr('Assigned To', 'Assignes a'), tr('Status', 'Statut')]],
                body: taskData,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229] },
                styles: { fontSize: 9 }
            });

            startY = doc.lastAutoTable.finalY + 15;
        }

        if (filteredTimesheets.length > 0) {
            if (startY > pageHeight - 20) {
                doc.addPage();
                startY = 20;
            }

            doc.setFontSize(14);
            doc.text(tr('Timesheets Overview', 'Apercu des Feuilles de Temps'), 14, startY);

            const timesheetData = filteredTimesheets.map(ts => {
                let projectsStr = '-';
                let tasksStr = '-';
                const tsLines = ts.lines ?? ts.Lines ?? [];
                if (tsLines.length > 0) {
                    const projNames = new Set();
                    const taskNames = new Set();
                    tsLines.forEach(l => {
                        projNames.add(l.projectName ?? l.ProjectName ?? 'Unknown');
                        taskNames.add(l.taskName ?? l.TaskName ?? 'Unknown');
                    });
                    projectsStr = Array.from(projNames).join(', ');
                    tasksStr = Array.from(taskNames).join(', ');
                }

                return [
                    ts.userFullName ?? ts.UserFullName ?? '',
                    projectsStr,
                    tasksStr,
                    (ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate) ? new Date(ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate).toLocaleDateString() : '-',
                    `${ts.totalHours ?? ts.TotalHours ?? 0}h`,
                    getDisplayStatus(getTimesheetStatus(ts)) ?? ''
                ];
            });

            autoTable(doc, {
                startY: startY + 5,
                head: [[tr('Employee', 'Employe'), tr('Project', 'Projet'), tr('Task', 'Tache'), tr('Date', 'Date'), tr('Hours', 'Heures'), tr('Status', 'Statut')]],
                body: timesheetData,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229] },
                styles: { fontSize: 9 }
            });

            startY = doc.lastAutoTable.finalY + 15;
        }

        if (pendingTasks.length === 0 && completedTasks.length === 0 && filteredTimesheets.length === 0) {
            doc.setFontSize(12);
            doc.text(tr('No data available for the selected employee.', 'Aucune donnee disponible pour l\'employe selectionne.'), 14, startY + 10);
            startY += 20;
        }

        const chartConfigs = [
            { ref: chart1Ref, title: tr('Timesheet Statuses', 'Statuts des Feuilles de Temps') },
            { ref: chart2Ref, title: tr('Tasks per Project', 'Tâches par Projet') },
            { ref: chart3Ref, title: tr('Logged Hours by Employee', 'Heures Loguées par Employé') },
            { ref: chart4Ref, title: tr('Timesheets per Employee', 'Feuilles de Temps par Employé') }
        ];

        let hasExportedTitle = false;

        for (const chart of chartConfigs) {
            if (chart.ref.current) {
                try {
                    const canvas = await html2canvas(chart.ref.current, { scale: 1.5 });
                    const imgData = canvas.toDataURL('image/png');
                    
                    const imgWidth = doc.internal.pageSize.getWidth() - 28;
                    const imgHeight = (canvas.height * imgWidth) / canvas.width;
                    
                    if (startY + imgHeight + 20 > pageHeight - 10) {
                        doc.addPage();
                        startY = 20;
                    }

                    if (!hasExportedTitle) {
                        doc.setFontSize(16);
                        doc.text(tr('Charts Overview', 'Apercu Graphique'), 14, startY);
                        startY += 12;
                        hasExportedTitle = true;
                    }
                    
                    doc.setFontSize(14);
                    doc.text(chart.title, 14, startY);
                    doc.addImage(imgData, 'PNG', 14, startY + 5, imgWidth, imgHeight);
                    
                    startY += imgHeight + 15;
                } catch (err) {
                    console.error('Failed to capture chart for PDF:', err);
                }
            }
        }

        const filenameEmp = selectedEmployee === 'all' 
            ? 'All' 
            : (employees.find(e => e.id === selectedEmployee)?.name || selectedEmployee).replace(/\s+/g, '_');
        doc.save(`Manager_Report_${filenameEmp}.pdf`);
    };

    const handleExportExcel = async () => {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet(tr('Dashboard Data', 'Données du tableau de bord').substring(0, 31));

        // Set column widths
        sheet.getColumn(1).width = 45; // Task
        sheet.getColumn(2).width = 35; // Project
        sheet.getColumn(3).width = 30; // Assigned To
        sheet.getColumn(4).width = 18; // Status
        
        sheet.getColumn(5).width = 5;  // Spacer
        
        sheet.getColumn(6).width = 25; // Employee
        sheet.getColumn(7).width = 35; // Project
        sheet.getColumn(8).width = 45; // Task
        sheet.getColumn(9).width = 15; // Date
        sheet.getColumn(10).width = 12; // Hours
        sheet.getColumn(11).width = 18; // Status

        const taskRows = [
            ...pendingTasks.map(t => {
                const assignees = getTaskAssignees(t);
                const assignedTo = assignees.length > 0 ? assignees.map(c => c.name).join(', ') : tr('None', 'Aucun');
                return [
                    t.name ?? t.Name,
                    getProjectName(t.projectId ?? t.ProjectId),
                    assignedTo,
                    tr('Pending', 'En cours')
                ];
            }),
            ...completedTasks.map(t => {
                const assignees = getTaskAssignees(t);
                const assignedTo = assignees.length > 0 ? assignees.map(c => c.name).join(', ') : tr('None', 'Aucun');
                return [
                    t.name ?? t.Name,
                    getProjectName(t.projectId ?? t.ProjectId),
                    assignedTo,
                    tr('Completed', 'Terminee')
                ];
            })
        ];

        const timesheetRows = filteredTimesheets.map(ts => {
            let projectsStr = '-';
            let tasksStr = '-';
            const tsLines = ts.lines ?? ts.Lines ?? [];
            if (tsLines.length > 0) {
                const projNames = new Set();
                const taskNames = new Set();
                tsLines.forEach(l => {
                    projNames.add(l.projectName ?? l.ProjectName ?? 'Unknown');
                    taskNames.add(l.taskName ?? l.TaskName ?? 'Unknown');
                });
                projectsStr = Array.from(projNames).join(', ');
                tasksStr = Array.from(taskNames).join(', ');
            }

            return [
                ts.userFullName ?? ts.UserFullName ?? '',
                projectsStr,
                tasksStr,
                (ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate) ? new Date(ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate).toLocaleDateString() : '-',
                ts.totalHours ?? ts.TotalHours ?? 0,
                getDisplayStatus(getTimesheetStatus(ts)) ?? ''
            ];
        });

        if (taskRows.length > 0) {
            sheet.addTable({
                name: 'TasksTable',
                ref: 'A1',
                headerRow: true,
                style: {
                    theme: 'TableStyleMedium2',
                    showRowStripes: true,
                },
                columns: [
                    { name: tr('Task', 'Tache'), filterButton: true },
                    { name: tr('Project', 'Projet'), filterButton: true },
                    { name: tr('Assigned To', 'Assignes a'), filterButton: true },
                    { name: tr('Status', 'Statut'), filterButton: true }
                ],
                rows: taskRows
            });
        } else {
            const cell1 = sheet.getRow(1).getCell(1);
            cell1.value = tr('Tasks', 'Taches');
            cell1.font = { bold: true };
            sheet.getRow(2).getCell(1).value = tr('No data', 'Aucune donnee');
        }

        if (timesheetRows.length > 0) {
            sheet.addTable({
                name: 'TimesheetsTable',
                ref: 'F1',
                headerRow: true,
                style: {
                    theme: 'TableStyleMedium4',
                    showRowStripes: true,
                },
                columns: [
                    { name: tr('Employee', 'Employe'), filterButton: true },
                    { name: tr('Project', 'Projet'), filterButton: true },
                    { name: tr('Task', 'Tache'), filterButton: true },
                    { name: tr('Date', 'Date'), filterButton: true },
                    { name: tr('Hours', 'Heures'), filterButton: true },
                    { name: tr('Status', 'Statut'), filterButton: true }
                ],
                rows: timesheetRows
            });
        } else {
            const cell6 = sheet.getRow(1).getCell(6);
            cell6.value = tr('Timesheets', 'Feuilles de temps');
            cell6.font = { bold: true };
            sheet.getRow(2).getCell(6).value = tr('No data', 'Aucune donnee');
        }

        // Add alignment wrap text
        const maxRows = Math.max(taskRows.length, timesheetRows.length) + 1;
        for (let i = 2; i <= maxRows; i++) {
            const row = sheet.getRow(i);
            row.alignment = { vertical: 'middle', wrapText: true };
        }

        const filenameEmp = selectedEmployee === 'all' 
            ? 'All' 
            : (employees.find(e => e.id === selectedEmployee)?.name || selectedEmployee).replace(/\s+/g, '_');
            
        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `Manager_Report_${filenameEmp}.xlsx`);
        setShowExportModal(false);
    };

    const handleValidate = async (timesheetId) => {
        setValidatingId(timesheetId);
        try {
            // Call the API to update the status in database
            try {
                await api.post(`/Timesheet/${timesheetId}/manager-approve`, { comment: '' });
            } catch {
                await apiLateral.post(`/Timesheet/${timesheetId}/manager-approve`, { comment: '' });
            }
            
            setTimesheets(prev => prev.map(ts =>
                (ts.id ?? ts.Id) === timesheetId ? { ...ts, status: 2, Status: 2 } : ts
            ));

            // Fetch fresh timesheets from database
            await fetchData();
        } catch (err) {
        }
        setValidatingId(null);
    };

    const displayName = profile
        ? `${profile.firstName ?? profile.FirstName ?? ''} ${profile.lastName ?? profile.LastName ?? ''}`.trim()
        : user?.name || '';

    return (
        <div className="w-full h-full flex flex-col space-y-8 px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <LayoutDashboard className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Manager Dashboard', 'Tableau de bord Manager')}</h2>
                        <p className="text-gray-500 dark:text-slate-400">{tr('Overview of employees, timesheets', 'Apercu des employes et feuilles de temps')}</p>
                        <span className="inline-block mt-1 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-bold rounded-xl uppercase">Manager</span>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                    <select
                        className="px-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                        value={selectedEmployee}
                        onChange={(e) => setSelectedEmployee(e.target.value)}
                    >
                        <option value="all">{tr('All Employees', 'Tous les employés')}</option>
                        {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={filterDate}
                        onChange={(e) => {
                            setFilterDate(e.target.value);
                            if (e.target.value) {
                                setFilterMonth('all');
                                setFilterWeek('all');
                            }
                        }}
                        className="px-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                    />

                    <button
                        onClick={() => setShowExportModal(true)}
                        className="flex items-center px-6 py-3 gradient-primary text-white font-bold rounded-2xl shadow-lg hover:shadow-primary/40 transition-all"
                    >
                        <Download className="w-5 h-5 mr-2" />
                        {tr('Export', 'Exporter')}
                    </button>
                </div>
            </div>

            {/* Manager Charts Dashboard */}
            <div className="pt-2 pb-2 bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl p-4">
                <h2 className="text-2xl font-bold text-secondary mb-6">{tr('Manager Analytics', 'Analytiques Manager')}</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Chart 1: Timesheet Status (Pie Chart) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                        <h3 className="text-xl font-bold text-secondary mb-6">{tr('Timesheet Statuses', 'Statuts des Feuilles de Temps')}</h3>
                        <div className="h-72" ref={chart1Ref}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none" isAnimationActive={false}>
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

                    {/* Chart 2: Tasks by Project (Bar Chart) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                        <h3 className="text-xl font-bold text-secondary mb-6">{tr('Tasks per Project', 'Tâches par Projet')}</h3>
                        <div className="h-72" ref={chart2Ref}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                    <XAxis dataKey="name" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip content={renderCustomTooltip} cursor={{fill: 'transparent'}} />
                                    <Legend verticalAlign="top" height={36} iconType="circle" />
                                    <Bar dataKey="completed" name={tr('Completed', 'Terminé')} stackId="a" fill="#10B981" radius={[0, 0, 4, 4]} barSize={35} isAnimationActive={false} />
                                    <Bar dataKey="pending" name={tr('Pending', 'En cours')} stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* Chart 3: Employee Hours (Area Chart) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                        <h3 className="text-xl font-bold text-secondary mb-6">{tr('Logged Hours by Employee', 'Heures Loguées par Employé')}</h3>
                        <div className="h-72" ref={chart3Ref}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={areaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorEmpHours" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                    <XAxis dataKey="name" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip content={renderCustomTooltip} />
                                    <Area type="monotone" dataKey="hours" name={tr('Hours', 'Heures')} stroke="#8B5CF6" strokeWidth={3} fillOpacity={1} fill="url(#colorEmpHours)" isAnimationActive={false} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    {/* Chart 4: Submissions per Employee (Line Chart) */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass p-8 rounded-[2.5rem] border border-white/50 shadow-xl">
                        <h3 className="text-xl font-bold text-secondary mb-6">{tr('Timesheets per Employee', 'Feuilles par Employé')}</h3>
                        <div className="h-72" ref={chart4Ref}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                    <XAxis dataKey="name" tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <YAxis tick={{fill: '#6B7280', fontSize: 12}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip content={renderCustomTooltip} />
                                    <Line type="monotone" dataKey="count" name={tr('Timesheets', 'Feuilles')} stroke="#EC4899" strokeWidth={4} dot={{r: 5, strokeWidth: 2}} activeDot={{r: 8}} isAnimationActive={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
                <div className="glass rounded-[2rem] p-8 border border-white/50 shadow-xl overflow-y-auto lg:col-span-2 flex flex-col min-h-0">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center shrink-0">
                        <Clock className="w-5 h-5 mr-2 text-blue-500" />
                        {tr('Pending Tasks', 'Taches en cours')}
                    </h3>
                    {pendingTasks.length === 0 ? (
                        <p className="text-gray-400 dark:text-slate-400 text-sm">{tr('No pending tasks.', 'Aucune tache en cours.')}</p>
                    ) : (
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {pendingTasks.map(t => (
                                <button type="button" onClick={() => setSelectedTask(t)} key={t.id ?? t.Id} className="w-full text-left p-4 bg-white/60 dark:bg-slate-800 border border-gray-100 dark:border-slate-600 rounded-2xl hover:border-blue-200 dark:hover:border-blue-700 transition-all">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-bold text-secondary text-base">{t.name ?? t.Name}</h4>
                                        <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-xl text-xs font-bold uppercase">
                                            {tr('Pending', 'En cours')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-slate-400 font-medium mb-2">
                                        <FileText className="w-3.5 h-3.5 inline mr-1" />
                                        {getProjectName(t.projectId ?? t.ProjectId)}
                                    </p>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="glass rounded-[2rem] p-8 border border-white/50 shadow-xl flex flex-col items-center justify-center">
                    <div className="p-6 bg-primary/5 rounded-3xl mb-6">
                        <Users className="w-16 h-16 text-primary/40" />
                    </div>
                    <h3 className="text-xl font-bold text-secondary mb-2">{tr('Team Overview', 'Apercu equipe')}</h3>
                    <div className="text-center space-y-1">
                        <p className="text-5xl font-black text-primary">{employees.length}</p>
                        <p className="text-gray-500 dark:text-slate-400 text-sm font-medium">{tr('Team Members', 'Membres equipe')}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
                <div className="glass rounded-[2rem] p-8 border border-white/50 shadow-xl overflow-y-auto flex flex-col min-h-0">
                    <h3 className="text-xl font-bold text-secondary mb-6 flex items-center shrink-0">
                        <CheckCircle className="w-5 h-5 mr-2 text-emerald-500" />
                        {tr('Completed Tasks', 'Taches terminees')}
                    </h3>
                    {completedTasks.length === 0 ? (
                        <p className="text-gray-400 dark:text-slate-400 text-sm">{tr('No completed tasks.', 'Aucune tache terminee.')}</p>
                    ) : (
                        <div className="space-y-4 flex-1 overflow-y-auto">
                            {completedTasks.map(t => (
                                <button type="button" onClick={() => setSelectedTask(t)} key={t.id ?? t.Id} className="w-full text-left p-4 bg-white/60 dark:bg-slate-800 border border-gray-100 dark:border-slate-600 rounded-2xl hover:border-emerald-200 dark:hover:border-emerald-700 transition-all">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-bold text-secondary text-base">{t.name ?? t.Name}</h4>
                                        <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-3 py-1 rounded-xl text-xs font-bold uppercase">
                                            {tr('Completed', 'Terminee')}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-slate-400 font-medium mb-2">
                                        <FileText className="w-3.5 h-3.5 inline mr-1" />
                                        {getProjectName(t.projectId ?? t.ProjectId)}
                                    </p>
                                    <div className="mt-3 flex justify-end">
                                        <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 text-xs font-bold">
                                            <Archive className="w-3.5 h-3.5 mr-1" />
                                            {tr('Click to inspect/archive', 'Cliquer pour inspecter/archiver')}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="glass rounded-[2rem] p-8 border border-white/50 shadow-xl overflow-y-auto flex flex-col min-h-0">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-bold text-secondary flex items-center shrink-0">
                            <Clock className="w-5 h-5 mr-2 text-blue-500" />
                            {tr('Timesheets', 'Feuilles de temps')}
                        </h3>
                        <input
                            type="date"
                            value={filterDate}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setFilterDate(e.target.value)}
                            className="px-3 py-2 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium dark:text-slate-200"
                        />
                    </div>
                    <div className="space-y-4 flex-1 overflow-y-auto">
                        {filteredTimesheets.length === 0 ? (
                            <p className="text-gray-400 dark:text-slate-400 text-sm">{tr('No timesheets.', 'Aucune feuille de temps.')}</p>
                        ) : (
                            filteredTimesheets.map(ts => {
                                const tsId = ts.id ?? ts.Id;
                                return (
                                    <div key={tsId} onClick={(e) => { e.stopPropagation(); setSelectedTimesheet(ts); }} className="cursor-pointer p-4 bg-white/60 dark:bg-slate-800 border border-gray-100 dark:border-slate-600 rounded-2xl flex items-center justify-between hover:border-blue-200 dark:hover:border-blue-700 transition-all">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                                                {(ts.userFullName ?? ts.UserFullName ?? '?').charAt(0)}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-secondary text-sm">{ts.userFullName ?? ts.UserFullName ?? ''}</h4>
                                                <p className="text-[10px] text-gray-400 dark:text-slate-400 font-medium mt-0.5">
                                                    {(ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate) ? new Date(ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate ?? ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : ''}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <span className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase ${
                                                getDisplayStatus(getTimesheetStatus(ts)) === tr('Validated', 'Validé')
                                                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                                                    : getDisplayStatus(getTimesheetStatus(ts)) === tr('Rejected', 'Rejeté')
                                                    ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
                                                    : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                                            }`}>
                                                {getDisplayStatus(getTimesheetStatus(ts)) ?? tr('Pending', 'En attente')}
                                            </span>
                                            {getDisplayStatus(getTimesheetStatus(ts)) === tr('Pending', 'En attente') && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleValidate(tsId);
                                                    }}
                                                    disabled={validatingId === tsId}
                                                    className="flex items-center px-4 py-2 gradient-primary text-white text-xs font-bold rounded-xl shadow-lg hover:shadow-primary/40 transition-all disabled:opacity-50"
                                                >
                                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                                    {validatingId === tsId ? '...' : tr('Validate', 'Valider')}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {showExportModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                        onClick={() => setShowExportModal(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm glass rounded-[2rem] p-8 border border-white/50 shadow-2xl flex flex-col items-center relative"
                        >
                            <button 
                                onClick={() => setShowExportModal(false)}
                                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                            
                            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center shadow-lg mb-6">
                                <Download className="w-8 h-8 text-white" />
                            </div>
                            
                            <h3 className="text-2xl font-bold text-secondary mb-2">{tr('Export Format', "Format d'export")}</h3>
                            <p className="text-gray-500 dark:text-slate-400 text-center mb-8">
                                {tr('Choose the format you want to export your data to.', 'Choisissez le format dans lequel vous souhaitez exporter vos donnees.')}
                            </p>
                            
                            <div className="grid grid-cols-2 gap-4 w-full">
                                <button 
                                    onClick={() => { handleExportPDF(); setShowExportModal(false); }}
                                    className="flex flex-col items-center justify-center p-4 rounded-2xl bg-red-50 text-red-600 font-bold border border-red-100 hover:bg-red-100 transition-colors"
                                >
                                    <FileText className="w-8 h-8 mb-2" />
                                    PDF
                                </button>
                                <button 
                                    onClick={handleExportExcel}
                                    className="flex flex-col items-center justify-center p-4 rounded-2xl bg-emerald-50 text-emerald-600 font-bold border border-emerald-100 hover:bg-emerald-100 transition-colors"
                                >
                                    <FileText className="w-8 h-8 mb-2" />
                                    Excel
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {selectedTimesheet && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6" onClick={() => setSelectedTimesheet(null)}>
                    <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 p-8" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-bold text-secondary">{tr('Timesheet Details', 'Détails')}</h3>
                            </div>
                            <button onClick={() => setSelectedTimesheet(null)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                                <X className="w-5 h-5 text-slate-400" />
                            </button>
                        </div>
                        <div className="space-y-5 bg-slate-50 dark:bg-slate-800/50 p-5 rounded-2xl">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">{tr('Employee', 'Employé')}</p>
                                <p className="text-lg font-bold text-slate-800 dark:text-white">{selectedTimesheet.userFullName ?? selectedTimesheet.UserFullName}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">{tr('Submitted On', 'Soumis le')}</p>
                                <p className="text-base font-medium text-slate-800 dark:text-white">
                                    {(selectedTimesheet.modificationDate ?? selectedTimesheet.ModificationDate ?? selectedTimesheet.creationDate ?? selectedTimesheet.CreationDate ?? selectedTimesheet.startDate ?? selectedTimesheet.StartDate) ? new Date(selectedTimesheet.modificationDate ?? selectedTimesheet.ModificationDate ?? selectedTimesheet.creationDate ?? selectedTimesheet.CreationDate ?? selectedTimesheet.startDate ?? selectedTimesheet.StartDate).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">{tr('Total Hours', 'Heures totales')}</p>
                                <p className="text-lg font-black text-primary">{selectedTimesheet.totalHours ?? selectedTimesheet.TotalHours ?? 0}h</p>
                            </div>
                        </div>
                        <div className="mt-6">
                            <button onClick={() => navigate('/manager-timesheets', { state: { selectedTimesheetId: selectedTimesheet.id ?? selectedTimesheet.Id } })} className="w-full py-3.5 gradient-primary text-white rounded-xl font-bold hover:shadow-lg hover:shadow-primary/30 transition-all text-sm">
                                {tr('View Full Timesheet', 'Voir la feuille complète')}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {selectedTask && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6" onClick={() => setSelectedTask(null)}>
                    <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 p-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-start justify-between mb-5">
                            <div>
                                <h3 className="text-2xl font-bold text-secondary">{selectedTask.name ?? selectedTask.Name}</h3>
                                <p className="text-sm text-gray-500 dark:text-slate-400">{getProjectName(selectedTask.projectId ?? selectedTask.ProjectId)}</p>
                            </div>
                            <button onClick={() => setSelectedTask(null)} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs uppercase font-bold text-gray-400 mb-1">{tr('Status', 'Statut')}</p>
                                <p className="font-bold text-secondary">{selectedTask.status ?? selectedTask.Status}</p>
                            </div>
                            <div>
                                <p className="text-xs uppercase font-bold text-gray-400 mb-2">{tr('Working on this task', 'Travaille sur cette tache')}</p>
                                <div className="space-y-2">
                                    {getTaskAssignees(selectedTask).length === 0 ? (
                                        <p className="text-sm text-gray-400">{tr('No contributors assigned to this task.', 'Aucun contributeur assigne a cette tache.')}</p>
                                    ) : (
                                        getTaskAssignees(selectedTask).map(emp => (
                                            <div key={emp.id} className="p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700">
                                                <p className="font-bold text-secondary text-sm">{emp.name}</p>
                                                <p className="text-xs text-gray-500">{emp.email}</p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                            {(selectedTask.status ?? selectedTask.Status)?.toLowerCase() === 'completed' && (
                                <button onClick={() => handleArchiveTask(selectedTask.id ?? selectedTask.Id)} className="w-full flex items-center justify-center px-4 py-3 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800">
                                    <Archive className="w-5 h-5 mr-2" />
                                    {tr('Archive task', 'Archiver la tache')}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {status && (
                <div className={`fixed bottom-10 right-10 p-5 rounded-2xl border shadow-xl font-bold flex items-center z-50 ${status.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                    {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                    {status.message}
                </div>
            )}
        </div>
    );
};

export default ManagerDashboard;
