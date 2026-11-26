import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Download, FileText, XCircle, Trash2, Search } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import api from '../api';
import apiLateral from '../apiLateral';
import { fetchSavedTimesheets } from '../utils/timesheetApi';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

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

const parseLocalDate = (dateStr) => {
  if (!dateStr) return new Date();
  const [year, month, day] = typeof dateStr === 'string' ? dateStr.split('T')[0].split('-').map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()];
  return new Date(year, month - 1, day);
};

const ManagerTimesheets = () => {
    const location = useLocation();
    const { language } = useThemeLanguage();
    const tr = (en, fr) => (language === 'fr' ? fr : en);
    const [timesheets, setTimesheets] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [activeTimesheet, setActiveTimesheet] = useState(null);
    const [status, setStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [filterMonth, setFilterMonth] = useState('all');
    const [filterWeek, setFilterWeek] = useState('all');
    const [filterDate, setFilterDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showExportModal, setShowExportModal] = useState(false);

    const showStatus = (type, message) => {
        setStatus({ type, message });
        setTimeout(() => setStatus(null), 3500);
    };

    const fetchTimesheets = async () => {
        console.log('ManagerTimesheets: fetchTimesheets() called!');
        setIsLoading(true);
        try {
            console.log('ManagerTimesheets: about to call fetchSavedTimesheets()');
            const timesheets = await fetchSavedTimesheets();
            console.log('ManagerTimesheets: fetchSavedTimesheets returned:', timesheets);
            setTimesheets(timesheets);
        } catch (err) {
            console.error('ManagerTimesheets: Error fetching timesheets:', err);
            showStatus('error', err?.response?.data?.warningMessage || err?.message || tr('Unable to load timesheets.', 'Impossible de charger les feuilles de temps.'));
            setTimesheets([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTimesheets();

        window.addEventListener('focus', fetchTimesheets);
        window.addEventListener('timesheets:changed', fetchTimesheets);

        return () => {
            window.removeEventListener('focus', fetchTimesheets);
            window.removeEventListener('timesheets:changed', fetchTimesheets);
        };
    }, []);

    useEffect(() => {
        if (location.state?.selectedTimesheetId && timesheets.length > 0) {
            const ts = timesheets.find(t => (t.id ?? t.Id) === location.state.selectedTimesheetId);
            if (ts) {
                setActiveTimesheet(ts);
                window.history.replaceState({}, document.title);
            }
        }
    }, [location.state?.selectedTimesheetId, timesheets]);

    const getLines = (ts) => ts?.lines ?? ts?.Lines ?? [];

    let filteredTimesheets = timesheets;

    if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        filteredTimesheets = filteredTimesheets.filter(ts => {
            const name = (ts.userFullName ?? ts.UserFullName ?? '').toLowerCase();
            return name.includes(query);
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
            filteredTimesheets = filteredTimesheets.filter(ts => parseLocalDate(ts.startDate ?? ts.StartDate).getMonth() === parseInt(filterMonth));
        }
        if (filterMonth !== 'all' && filterWeek !== 'all') {
            filteredTimesheets = filteredTimesheets.map(ts => {
                const tsMonth = parseLocalDate(ts.startDate ?? ts.StartDate).getMonth();
                const tsYear = parseLocalDate(ts.startDate ?? ts.StartDate).getFullYear();
                const weeks = getWeeksInMonth(new Date(tsYear, tsMonth, 1));
                const targetWeek = weeks[parseInt(filterWeek)] || [];
                
                const isDateInWeek = (dateStr) => {
                    const d = parseLocalDate(dateStr);
                    return targetWeek.some(wd => wd.getFullYear() === d.getFullYear() && wd.getMonth() === d.getMonth() && wd.getDate() === d.getDate());
                };
                
                const lines = getLines(ts).filter(l => isDateInWeek(l.workDate ?? l.WorkDate));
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

    const selectedTimesheets = useMemo(
        () => filteredTimesheets.filter(ts => selectedIds.includes(ts.id ?? ts.Id)),
        [filteredTimesheets, selectedIds]
    );
    const getStatus = (ts) => {
        const val = String(ts?.status ?? ts?.Status ?? '').toLowerCase().trim();
        
        if (val === '2' || val === 'validated' || val === 'validé' || val === 'valide' || val === 'approved') {
            return language === 'fr' ? 'Validé' : 'Validated';
        } else if (val === '1' || val === 'submitted' || val === 'pending' || val === 'en attente') {
            return language === 'fr' ? 'En attente' : 'Pending';
        } else if (val === '3' || val === 'rejected') {
            return language === 'fr' ? 'Rejeté' : 'Rejected';
        } else if (val === '0' || val === 'draft') {
            return language === 'fr' ? 'Brouillon' : 'Draft';
        } else {
            return ts?.status ?? ts?.Status ?? '';
        }
    };

    const getStatusBadgeClass = (ts) => {
        const val = String(ts?.status ?? ts?.Status ?? '').toLowerCase().trim();
        if (val === '2' || val === 'validated' || val === 'validé' || val === 'valide' || val === 'approved') {
            return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300';
        } else if (val === '1' || val === 'submitted' || val === 'pending' || val === 'en attente') {
            return 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300';
        } else if (val === '3' || val === 'rejected') {
            return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
        } else {
            return 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200';
        }
    };

    const toggleSelected = (id) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]);
    };

    const handleDecision = async (timesheetId, decision) => {
        try {
            const endpoint = decision === 'approve' ? 'manager-approve' : 'manager-reject';
            // Try API calls to update database
            try {
                await api.post(`/Timesheet/${timesheetId}/${endpoint}`, { comment: '' });
            } catch {
                await apiLateral.post(`/Timesheet/${timesheetId}/${endpoint}`, { comment: '' });
            }

            const updatedStatus = decision === 'approve' ? 2 : 3;
            setTimesheets(prev => prev.map(ts =>
                (ts.id ?? ts.Id) === timesheetId ? { ...ts, status: updatedStatus, Status: updatedStatus } : ts
            ));
            setActiveTimesheet(prev =>
                prev && (prev.id ?? prev.Id) === timesheetId ? { ...prev, status: updatedStatus, Status: updatedStatus } : prev
            );
            
            // Fetch fresh timesheets from database to get updated statuses
            await fetchTimesheets();
            
            showStatus('success', decision === 'approve' ? tr('Timesheet approved.', 'Feuille de temps approuvee.') : tr('Timesheet rejected.', 'Feuille de temps rejetee.'));
        } catch (err) {
            console.error('Error updating timesheet:', err);
            showStatus('error', err?.response?.data?.warningMessage || err?.message || tr('Unable to update status.', 'Impossible de changer le statut.'));
        }
    };

    const handleDelete = async (timesheetId, e) => {
        if (e) e.stopPropagation();
        if (!window.confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer cette feuille de temps ? Cette action est irréversible.' : 'Are you sure you want to delete this timesheet? This action is irreversible.')) {
            return;
        }
        
        try {
            try {
                await api.delete(`/Timesheet/${timesheetId}`);
            } catch {
                await apiLateral.delete(`/Timesheet/${timesheetId}`);
            }
            
            setTimesheets(prev => prev.filter(ts => (ts.id ?? ts.Id) !== timesheetId));
            if (activeTimesheet && (activeTimesheet.id ?? activeTimesheet.Id) === timesheetId) {
                setActiveTimesheet(null);
            }
            setSelectedIds(prev => prev.filter(id => id !== timesheetId));
            
            showStatus('success', language === 'fr' ? 'Feuille de temps supprimée.' : 'Timesheet deleted.');
        } catch (err) {
            console.error('Error deleting timesheet:', err);
            showStatus('error', err?.response?.data?.warningMessage || err?.message || (language === 'fr' ? 'Erreur lors de la suppression.' : 'Error deleting timesheet.'));
        }
    };

    const exportPdf = () => {
        try {
            const doc = new jsPDF();
            doc.setFontSize(18);
            doc.text(tr('Timesheets Export', 'Timesheets Export'), 14, 18);
            doc.setFontSize(10);
            doc.text(`${tr('Generated on', 'Generated on')} ${new Date().toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}`, 14, 26);

        if (selectedTimesheets.length === 1) {
            const ts = selectedTimesheets[0];
            const lines = getLines(ts).filter(l => l.startTime || l.StartTime || l.endTime || l.EndTime || (l.workedHours ?? l.WorkedHours));
            
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            
            const tsDate = parseLocalDate(ts.startDate ?? ts.StartDate);
            const monthNamesEn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const monthNamesFr = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
            const monthStr = language === 'fr' ? monthNamesFr[tsDate.getMonth()] : monthNamesEn[tsDate.getMonth()];
            const yearStr = tsDate.getFullYear();
            
            doc.text(`${monthStr} ${yearStr}`, 196, 20, { align: 'right' });
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            const dates = lines.map(l => parseLocalDate(l.workDate ?? l.WorkDate)).filter(d => !isNaN(d));
            const weeks = getWeeksInMonth(new Date(tsDate.getFullYear(), tsDate.getMonth(), 1));
            
            if (dates.length > 0) {
                let rangeStr = '';
                let minDate, maxDate;
                if (filterWeek !== 'all') {
                    rangeStr = language === 'fr' ? `Semaine ${parseInt(filterWeek) + 1}` : `Week ${parseInt(filterWeek) + 1}`;
                    const targetWeek = weeks[parseInt(filterWeek)];
                    minDate = targetWeek[0];
                    maxDate = targetWeek[targetWeek.length - 1];
                } else {
                    const filledWeeks = [];
                    weeks.forEach((week, index) => {
                        const hasData = lines.some(l => {
                            const d = parseLocalDate(l.workDate ?? l.WorkDate);
                            return week.some(wd => wd.getFullYear() === d.getFullYear() && wd.getMonth() === d.getMonth() && wd.getDate() === d.getDate());
                        });
                        if (hasData) {
                            filledWeeks.push(index + 1);
                        }
                    });
                    
                    if (filledWeeks.length === 0 || filledWeeks.length === weeks.length) {
                        rangeStr = language === 'fr' ? 'Mois Complet' : 'Full Month';
                    } else if (filledWeeks.length === 1) {
                        rangeStr = language === 'fr' ? `Semaine ${filledWeeks[0]}` : `Week ${filledWeeks[0]}`;
                    } else {
                        rangeStr = language === 'fr' ? `Semaines ${filledWeeks.join(', ')}` : `Weeks ${filledWeeks.join(', ')}`;
                    }

                    if (filledWeeks.length > 0) {
                        const firstFilledWeek = weeks[filledWeeks[0] - 1];
                        const lastFilledWeek = weeks[filledWeeks[filledWeeks.length - 1] - 1];
                        minDate = firstFilledWeek[0];
                        maxDate = lastFilledWeek[lastFilledWeek.length - 1];
                    } else {
                        minDate = new Date(tsDate.getFullYear(), tsDate.getMonth(), 1);
                        maxDate = new Date(tsDate.getFullYear(), tsDate.getMonth() + 1, 0);
                    }
                }
                
                const formatDate = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
                const toStr = language === 'fr' ? 'au' : 'to';
                const datesRange = `(${formatDate(minDate)} ${toStr} ${formatDate(maxDate)})`;

                doc.text(`${rangeStr} ${datesRange}`, 196, 26, { align: 'right' });
            }
            
            const dayNamesFr = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
            const dayNamesEn = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            const dayNames = language === 'fr' ? dayNamesFr : dayNamesEn;
            const weekTables = [];
            if (filterWeek !== 'all') {
                weekTables.push({ weekNumber: parseInt(filterWeek) + 1, weekLines: lines });
            } else {
                weeks.forEach((weekDates, wIdx) => {
                    const weekLines = lines.filter(l => {
                        const d = parseLocalDate(l.workDate ?? l.WorkDate);
                        return weekDates.some(wd => wd.getFullYear() === d.getFullYear() && wd.getMonth() === d.getMonth() && wd.getDate() === d.getDate());
                    });
                    if (weekLines.length > 0) {
                        weekTables.push({ weekNumber: wIdx + 1, weekLines: weekLines });
                    }
                });
            }

            let currentY = 32;

            weekTables.forEach(wt => {
                if (filterWeek === 'all' && weekTables.length > 1) {
                    doc.setFontSize(11);
                    doc.setFont("helvetica", "bold");
                    doc.text(language === 'fr' ? `Semaine ${wt.weekNumber}` : `Week ${wt.weekNumber}`, 14, currentY);
                    currentY += 4;
                }
                
                const weekRows = dayNames.map(day => [day, '', '', '', '', '']);
                
                wt.weekLines.forEach(line => {
                    if (!line.workDate && !line.WorkDate) return;
                    const wd = parseLocalDate(line.workDate ?? line.WorkDate);
                    const jsDay = wd.getDay(); 
                    const dayIndex = jsDay === 0 ? 6 : jsDay - 1;
                    
                    const formatTime = (t) => t ? t.substring(0, 5) : '';
                    
                    weekRows[dayIndex][1] = formatTime(line.startTime ?? line.StartTime);
                    weekRows[dayIndex][2] = (line.break1Duration ?? line.Break1Duration) ? String(line.break1Duration ?? line.Break1Duration) : '';
                    weekRows[dayIndex][3] = (line.break2Duration ?? line.Break2Duration) ? String(line.break2Duration ?? line.Break2Duration) : '';
                    weekRows[dayIndex][4] = formatTime(line.endTime ?? line.EndTime);
                    weekRows[dayIndex][5] = (line.workedHours ?? line.WorkedHours) ? `${line.workedHours ?? line.WorkedHours}` : '';
                });

                autoTable(doc, {
                    startY: currentY,
                    head: [[
                        tr('DAY OF THE WEEK', 'JOUR DE LA SEMAINE'),
                        tr('START TIME', 'HEURE DE DÉBUT'),
                        tr('BREAK 1 - DURATION', 'PAUSE 1 - DURÉE'),
                        tr('BREAK 2 - DURATION', 'PAUSE 2 - DURÉE'),
                        tr('END TIME', 'HEURE DE FIN'),
                        tr('TOTAL HOURS', 'HEURES TOTALES')
                    ]],
                    body: weekRows,
                    theme: 'grid',
                    headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
                    columnStyles: {
                        0: { fontStyle: 'normal' },
                        1: { halign: 'center' },
                        2: { halign: 'center' },
                        3: { halign: 'center' },
                        4: { halign: 'center' },
                        5: { halign: 'center' }
                    },
                    styles: { fontSize: 9, cellPadding: 3, textColor: [50, 50, 50] },
                    alternateRowStyles: { fillColor: [245, 245, 245] },
                    didParseCell: function(data) {
                        if (data.section === 'body' && (data.cell.raw === '' || data.cell.raw === '-' || data.cell.raw == null)) {
                            data.cell.styles.fillColor = [255, 200, 200];
                        }
                    }
                });
                
                currentY = doc.lastAutoTable.finalY + 12;
            });
            
            const projects = [...new Set(lines.map(l => l.projectName ?? l.ProjectName).filter(Boolean))].join(', ');
            const summaryRow = [
                ts.userFullName ?? ts.UserFullName ?? '',
                projects || '-',
                `${ts.totalHours ?? ts.TotalHours ?? 0}`,
                getStatus(ts)
            ];
            
            autoTable(doc, {
                startY: doc.lastAutoTable ? doc.lastAutoTable.finalY + 10 : currentY,
                head: [[tr('Employee', 'Employee'), tr('Project', 'Project'), tr('Total Hours', 'Total Hours'), tr('Status', 'Status')]],
                body: [summaryRow],
                theme: 'grid',
                headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
                styles: { fontSize: 9, cellPadding: 3 },
                didParseCell: function(data) {
                    if (data.section === 'body' && (data.cell.raw === '' || data.cell.raw === '-' || data.cell.raw == null)) {
                        data.cell.styles.fillColor = [255, 200, 200];
                    }
                }
            });

            const projectTotals = {};
            const linesToSum = getLines(ts).filter(l => l.startTime || l.StartTime || l.endTime || l.EndTime || (l.workedHours ?? l.WorkedHours));
            linesToSum.forEach(l => {
                const proj = l.projectName ?? l.ProjectName ?? tr('Default Project', 'Projet par défaut');
                const hrs = parseFloat(l.workedHours ?? l.WorkedHours) || 0;
                if (!projectTotals[proj]) projectTotals[proj] = 0;
                projectTotals[proj] += hrs;
            });
            const projOverviewRows = Object.entries(projectTotals).map(([p, h]) => [p, h.toFixed(2)]);
            
            doc.setFontSize(10);
            doc.text(tr('Project Overview', 'Aperçu du projet'), 14, doc.lastAutoTable.finalY + 15);
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 20,
                head: [[tr('Project', 'Projet'), tr('Total Hours', 'Heures Totales')]],
                body: projOverviewRows,
                theme: 'grid',
                headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
                styles: { fontSize: 9, cellPadding: 3 }
            });

            doc.save(`Timesheet_${ts.id ?? ts.Id}.pdf`);

        } else {
            const projectTotals = {};
            const rows = (selectedTimesheets.length > 0 ? selectedTimesheets : filteredTimesheets).map(ts => {
                const lines = getLines(ts).filter(l => l.startTime || l.StartTime || l.endTime || l.EndTime || (l.workedHours ?? l.WorkedHours));
                lines.forEach(l => {
                    const proj = l.projectName ?? l.ProjectName ?? tr('Default Project', 'Projet par défaut');
                    const hrs = parseFloat(l.workedHours ?? l.WorkedHours) || 0;
                    if (!projectTotals[proj]) projectTotals[proj] = 0;
                    projectTotals[proj] += hrs;
                });
                const projects = [...new Set(lines.map(l => l.projectName ?? l.ProjectName).filter(Boolean))].join(', ');
                const tasks = [...new Set(lines.map(l => l.taskName ?? l.TaskName).filter(Boolean))].join(', ');
                return [
                    ts.userFullName ?? ts.UserFullName ?? '',
                    projects || '-',
                    tasks || '-',
                    `${ts.totalHours ?? ts.TotalHours ?? 0}h`,
                    getStatus(ts)
                ];
            });

            autoTable(doc, {
                startY: 34,
                head: [[tr('Employee', 'Employe'), tr('Project', 'Projet'), tr('Tasks', 'Taches'), tr('Hours', 'Heures'), tr('Status', 'Statut')]],
                body: rows,
                theme: 'grid',
                headStyles: { fillColor: [37, 99, 235] },
                styles: { fontSize: 8 },
                didParseCell: function(data) {
                    if (data.section === 'body' && (data.cell.raw === '' || data.cell.raw === '-' || data.cell.raw == null)) {
                        data.cell.styles.fillColor = [255, 200, 200];
                    }
                }
            });
            
            const projOverviewRows = Object.entries(projectTotals).map(([p, h]) => [p, h.toFixed(2)]);
            doc.setFontSize(10);
            doc.text(tr('Project Overview', 'Aperçu du projet'), 14, doc.lastAutoTable.finalY + 15);
            autoTable(doc, {
                startY: doc.lastAutoTable.finalY + 20,
                head: [[tr('Project', 'Projet'), tr('Total Hours', 'Heures Totales')]],
                body: projOverviewRows,
                theme: 'grid',
                headStyles: { fillColor: [37, 99, 235], textColor: [255, 255, 255], fontStyle: 'bold' },
                styles: { fontSize: 9, cellPadding: 3 }
            });

            doc.save(selectedTimesheets.length > 1 ? 'Selected_Timesheets.pdf' : 'Timesheets.pdf');
        }
        } catch (err) {
            console.error(err);
            showStatus('error', err.message || String(err));
        }
    };

    const exportExcel = async () => {
        try {
            const workbook = new ExcelJS.Workbook();
            const sheet = workbook.addWorksheet(tr('Timesheets', 'Feuilles de temps').substring(0, 31));

            sheet.columns = [
                { header: tr('Employee', 'Employe'), key: 'employee', width: 25 },
                { header: tr('Project', 'Projet'), key: 'project', width: 35 },
                { header: tr('Tasks', 'Taches'), key: 'tasks', width: 45 },
                { header: tr('Weeks', 'Semaines'), key: 'weeks', width: 20 },
                { header: tr('Period', 'Période'), key: 'period', width: 35 },
                { header: tr('Hours', 'Heures'), key: 'hours', width: 12 },
                { header: tr('Status', 'Statut'), key: 'status', width: 18 }
            ];

            sheet.spliceRows(1, 0, [`${tr('Generated on:', 'Généré le :')} ${new Date().toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US')}`]);
            sheet.mergeCells('A1:G1');
            sheet.getRow(1).font = { italic: true, color: { argb: 'FF666666' } };
            sheet.spliceRows(2, 0, []); // Empty row

            // Style Header (Now row 3)
            sheet.getRow(3).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            sheet.getRow(3).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
            sheet.getRow(3).alignment = { vertical: 'middle', horizontal: 'center' };

            const dataToExport = selectedTimesheets.length > 0 ? selectedTimesheets : filteredTimesheets;

            const projectTotals = {};
            dataToExport.forEach(ts => {
                const lines = getLines(ts).filter(l => l.startTime || l.StartTime || l.endTime || l.EndTime || (l.workedHours ?? l.WorkedHours));
                lines.forEach(l => {
                    const proj = l.projectName ?? l.ProjectName ?? tr('Default Project', 'Projet par défaut');
                    const hrs = parseFloat(l.workedHours ?? l.WorkedHours) || 0;
                    if (!projectTotals[proj]) projectTotals[proj] = 0;
                    projectTotals[proj] += hrs;
                });
                
                const projects = [...new Set(lines.map(l => l.projectName ?? l.ProjectName).filter(Boolean))].join(', ');
                const tasks = [...new Set(lines.map(l => l.taskName ?? l.TaskName).filter(Boolean))].join(', ');
                
                const tsDate = parseLocalDate(ts.startDate ?? ts.StartDate);
                const monthStr = new Intl.DateTimeFormat(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' }).format(tsDate);
                
                let periodStr = monthStr;
                let weekInfo = '';
                const dates = lines.map(l => parseLocalDate(l.workDate ?? l.WorkDate)).filter(d => !isNaN(d));
                if (dates.length > 0) {
                    let minDate, maxDate;
                    const weeks = getWeeksInMonth(new Date(tsDate.getFullYear(), tsDate.getMonth(), 1));
                    if (filterWeek !== 'all') {
                        weekInfo = language === 'fr' ? `Semaine ${parseInt(filterWeek) + 1}` : `Week ${parseInt(filterWeek) + 1}`;
                        const targetWeek = weeks[parseInt(filterWeek)];
                        minDate = targetWeek[0];
                        maxDate = targetWeek[targetWeek.length - 1];
                    } else {
                        const filledWeeks = [];
                        weeks.forEach((weekDates, index) => {
                            const hasData = lines.some(l => {
                                const d = parseLocalDate(l.workDate ?? l.WorkDate);
                                return weekDates.some(wd => wd.getFullYear() === d.getFullYear() && wd.getMonth() === d.getMonth() && wd.getDate() === d.getDate());
                            });
                            if (hasData) {
                                filledWeeks.push(index + 1);
                            }
                        });
                        if (filledWeeks.length > 0) {
                            weekInfo = language === 'fr' 
                                ? (filledWeeks.length === 1 ? `Semaine ${filledWeeks[0]}` : `Semaines ${filledWeeks.join(', ')}`)
                                : (filledWeeks.length === 1 ? `Week ${filledWeeks[0]}` : `Weeks ${filledWeeks.join(', ')}`);
                            const firstFilledWeek = weeks[filledWeeks[0] - 1];
                            const lastFilledWeek = weeks[filledWeeks[filledWeeks.length - 1] - 1];
                            minDate = firstFilledWeek[0];
                            maxDate = lastFilledWeek[lastFilledWeek.length - 1];
                        } else {
                            minDate = new Date(tsDate.getFullYear(), tsDate.getMonth(), 1);
                            maxDate = new Date(tsDate.getFullYear(), tsDate.getMonth() + 1, 0);
                        }
                    }
                    const formatDate = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
                    const toStr = language === 'fr' ? 'au' : 'to';
                    periodStr = `${formatDate(minDate)} ${toStr} ${formatDate(maxDate)}`;
                }

                sheet.addRow({
                    employee: ts.userFullName ?? ts.UserFullName ?? '',
                    project: projects || '-',
                    tasks: tasks || '-',
                    weeks: weekInfo || '-',
                    period: periodStr,
                    hours: ts.totalHours ?? ts.TotalHours ?? 0,
                    status: getStatus(ts)
                });
            });

            // Add borders and alignments
            sheet.eachRow((row, rowNumber) => {
                if (rowNumber > 2) {
                    row.eachCell((cell) => {
                        cell.border = {
                            top: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            left: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            bottom: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            right: { style: 'thin', color: { argb: 'FFEEEEEE' } }
                        };
                        if (cell.value === '' || cell.value === null || cell.value === undefined || cell.value === '-') {
                            cell.fill = {
                                type: 'pattern',
                                pattern: 'solid',
                                fgColor: { argb: 'FFFFCCCC' }
                            };
                        }
                    });
                    if (rowNumber > 3) {
                        row.alignment = { vertical: 'middle', wrapText: true };
                    }
                }
            });

            if (dataToExport.length > 0) {
                sheet.autoFilter = {
                    from: 'A3',
                    to: `G${dataToExport.length + 3}`
                };
            }

            sheet.addRow([]);
            const headerRowNumber = sheet.rowCount + 1;
            sheet.addRow([tr('Project Overview', 'Aperçu du projet')]);
            sheet.getRow(headerRowNumber).font = { bold: true, size: 14, color: { argb: 'FF4F46E5' } };
            
            const subHeaderRowNumber = sheet.rowCount + 1;
            sheet.addRow([tr('Project', 'Projet'), tr('Total Hours', 'Heures Totales')]);
            sheet.getRow(subHeaderRowNumber).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            sheet.getRow(subHeaderRowNumber).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
            
            Object.entries(projectTotals).forEach(([p, h]) => {
                const r = sheet.addRow([p, h.toFixed(2)]);
                r.eachCell((cell, colNum) => {
                    if(colNum <= 2) {
                        cell.border = {
                            top: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            left: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            bottom: { style: 'thin', color: { argb: 'FFEEEEEE' } },
                            right: { style: 'thin', color: { argb: 'FFEEEEEE' } }
                        };
                    }
                });
            });

            const buffer = await workbook.xlsx.writeBuffer();
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            saveAs(blob, selectedTimesheets.length > 1 ? 'Selected_Timesheets.xlsx' : 'Timesheets.xlsx');
            setShowExportModal(false);
        } catch (err) {
            console.error(err);
            showStatus('error', err.message || String(err));
        }
    };

    return (
        <div className="w-full px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                        <Clock className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Timesheets', 'Feuilles de temps')}</h2>
                        <p className="text-gray-500 dark:text-slate-400">{tr('Review employee time entries.', 'Consulter les heures entrees par les employes.')}</p>
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                    <div className="relative">
                        <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder={tr('Search by name...', 'Rechercher par nom...')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-3 w-48 lg:w-64 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                        />
                    </div>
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
                    <select
                        className="px-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                        value={filterMonth}
                        onChange={(e) => {
                            setFilterMonth(e.target.value);
                            setFilterWeek('all');
                            setFilterDate('');
                        }}
                    >
                        <option value="all">{tr('All Months', 'Tous les mois')}</option>
                        {[
                            { en: "Jan", fr: "Jan" }, { en: "Feb", fr: "Fév" }, { en: "Mar", fr: "Mar" },
                            { en: "Apr", fr: "Avr" }, { en: "May", fr: "Mai" }, { en: "Jun", fr: "Juin" },
                            { en: "Jul", fr: "Juil" }, { en: "Aug", fr: "Août" }, { en: "Sep", fr: "Sep" },
                            { en: "Oct", fr: "Oct" }, { en: "Nov", fr: "Nov" }, { en: "Dec", fr: "Déc" }
                        ].map((m, idx) => (
                            <option key={idx} value={idx}>{language === 'fr' ? m.fr : m.en}</option>
                        ))}
                    </select>

                    {filterMonth !== 'all' && (
                        <select
                            className="px-4 py-3 bg-white/50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none font-medium dark:text-slate-200"
                            value={filterWeek}
                            onChange={(e) => setFilterWeek(e.target.value)}
                        >
                            <option value="all">{tr('All Weeks', 'Toutes les semaines')}</option>
                            <option value="0">{tr('Week 1', 'Semaine 1')}</option>
                            <option value="1">{tr('Week 2', 'Semaine 2')}</option>
                            <option value="2">{tr('Week 3', 'Semaine 3')}</option>
                            <option value="3">{tr('Week 4', 'Semaine 4')}</option>
                            <option value="4">{tr('Week 5', 'Semaine 5')}</option>
                            <option value="5">{tr('Week 6', 'Semaine 6')}</option>
                        </select>
                    )}
                    <button
                        onClick={() => setShowExportModal(true)}
                        disabled={filteredTimesheets.length === 0}
                        className="flex items-center justify-center px-5 py-3 gradient-primary text-white font-bold rounded-2xl shadow-lg disabled:opacity-50"
                    >
                        <Download className="w-5 h-5 mr-2" />
                        {selectedIds.length > 0 ? tr('Export selection', 'Exporter sélection') : tr('Export', 'Exporter')}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 glass rounded-[2rem] p-6 border border-white/50 shadow-xl min-h-[520px]">
                    {isLoading ? (
                        <p className="text-gray-400 font-medium">{tr('Loading...', 'Chargement...')}</p>
                    ) : filteredTimesheets.length === 0 ? (
                        <p className="text-gray-400 font-medium">{tr('No timesheets found.', 'Aucune feuille de temps trouvee.')}</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {filteredTimesheets.map(ts => {
                                const id = ts.id ?? ts.Id;
                                const lines = getLines(ts);
                                const projects = [...new Set(lines.map(l => l.projectName ?? l.ProjectName).filter(Boolean))];
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => setActiveTimesheet(ts)}
                                        className={`text-left p-5 rounded-2xl border bg-white/70 dark:bg-slate-800/70 hover:border-blue-300 dark:hover:border-blue-700 transition-all ${activeTimesheet && (activeTimesheet.id ?? activeTimesheet.Id) === id ? 'border-blue-400' : 'border-gray-100 dark:border-slate-700'}`}
                                    >
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <div>
                                                <h3 className="font-bold text-secondary">{ts.userFullName ?? ts.UserFullName ?? tr('Unknown employee', 'Employe inconnu')}</h3>
                                                <p className="text-xs text-gray-500">
                                                    {(ts.modificationDate || ts.ModificationDate || ts.creationDate || ts.CreationDate) 
                                                        ? new Date(ts.modificationDate ?? ts.ModificationDate ?? ts.creationDate ?? ts.CreationDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')
                                                        : parseLocalDate(ts.startDate ?? ts.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US')
                                                    }
                                                </p>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={selectedIds.includes(id)}
                                                onChange={(e) => {
                                                    e.stopPropagation();
                                                    toggleSelected(id);
                                                }}
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-5 h-5"
                                            />
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-slate-300 mb-2">{projects.join(', ') || tr('No project', 'Aucun projet')}</p>
                                        <div className="flex items-center justify-between">
                                            <span className="font-black text-primary">{ts.totalHours ?? ts.TotalHours ?? 0}h</span>
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    onClick={(e) => handleDelete(id, e)}
                                                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                                    title={tr('Delete', 'Supprimer')}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${getStatusBadgeClass(ts)}`}>{getStatus(ts)}</span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="glass rounded-[2rem] p-6 border border-white/50 shadow-xl min-h-[520px]">
                    {!activeTimesheet ? (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
                            <FileText className="w-14 h-14 mb-3 opacity-50" />
                            <p className="font-medium">{tr('Click a timesheet card to inspect it.', 'Cliquez sur une feuille de temps pour la consulter.')}</p>
                        </div>
                    ) : (
                        <div className="space-y-5">
                            <div>
                                <h3 className="text-xl font-bold text-secondary">
                                    {activeTimesheet.userFullName ?? activeTimesheet.UserFullName}
                                    <span className="text-sm font-normal text-gray-500 ml-2">
                                        ({parseLocalDate(activeTimesheet.startDate ?? activeTimesheet.StartDate).toLocaleDateString(language === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' })})
                                    </span>
                                </h3>
                                <div className="flex items-center space-x-3 mt-1">
                                    <span className={`px-3 py-1 rounded-xl text-xs font-bold ${getStatusBadgeClass(activeTimesheet)}`}>{getStatus(activeTimesheet)}</span>
                                    <span className="text-sm font-bold text-gray-500">{activeTimesheet.totalHours ?? activeTimesheet.TotalHours ?? 0}h</span>
                                </div>
                            </div>
                            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                                {getLines(activeTimesheet).map(line => (
                                    <div key={line.id ?? line.Id} className="p-4 rounded-2xl bg-white/70 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700">
                                        <p className="font-bold text-secondary text-sm">{line.taskName ?? line.TaskName ?? tr('Task', 'Tache')}</p>
                                        <p className="text-xs text-gray-500">{line.projectName ?? line.ProjectName ?? '-'}</p>
                                        <p className="text-sm font-bold text-primary mt-2">{line.workedHours ?? line.WorkedHours ?? 0}h</p>
                                        <p className="text-xs text-gray-500 mt-1">{line.description ?? line.Description}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <button onClick={(e) => handleDelete(activeTimesheet.id ?? activeTimesheet.Id, e)} className="flex items-center justify-center px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-red-600 font-bold border border-slate-200 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors">
                                    <Trash2 className="w-5 h-5 mr-2" />
                                    {tr('Delete', 'Supprimer')}
                                </button>
                                <button onClick={() => handleDecision(activeTimesheet.id ?? activeTimesheet.Id, 'reject')} className="flex items-center justify-center px-4 py-3 rounded-xl bg-red-50 text-red-600 font-bold border border-red-100 hover:bg-red-100 transition-colors">
                                    <XCircle className="w-5 h-5 mr-2" />
                                    {tr('Reject', 'Rejeter')}
                                </button>
                                <button onClick={() => handleDecision(activeTimesheet.id ?? activeTimesheet.Id, 'approve')} className="flex items-center justify-center px-4 py-3 rounded-xl bg-emerald-50 text-emerald-600 font-bold border border-emerald-100 hover:bg-emerald-100 transition-colors">
                                    <CheckCircle2 className="w-5 h-5 mr-2" />
                                    {tr('Approve', 'Approuver')}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {status && (
                <div className={`fixed bottom-10 right-10 p-5 rounded-2xl border shadow-xl font-bold flex items-center z-50 ${status.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}>
                    {status.type === 'success' ? <CheckCircle2 className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                    {status.message}
                </div>
            )}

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
                                <XCircle className="w-5 h-5 text-slate-400" />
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
                                    onClick={() => { exportPdf(); setShowExportModal(false); }}
                                    className="flex flex-col items-center justify-center p-4 rounded-2xl bg-red-50 text-red-600 font-bold border border-red-100 hover:bg-red-100 transition-colors"
                                >
                                    <FileText className="w-8 h-8 mb-2" />
                                    PDF
                                </button>
                                <button 
                                    onClick={exportExcel}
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
        </div>
    );
};

export default ManagerTimesheets;
