import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle2, AlertCircle, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import apiLateral from '../apiLateral';
import { addTimesheetLine, createTimesheet, getMyTimesheets, submitTimesheet } from '../utils/timesheetApi';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { useAuth } from '../AuthContext';

// Helper to format local date as YYYY-MM-DDTHH:mm:ss to avoid UTC timezone slips
const toLocalISOString = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}T00:00:00`;
};

// Helper to get weeks in a month
const getWeeksInMonth = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const weeks = [];
  let currentWeek = [];

  let startDayOfWeek = firstDay.getDay() - 1;
  if (startDayOfWeek === -1) startDayOfWeek = 6;

  // Add days from previous month to complete first week (starting Monday)
  for (let i = startDayOfWeek; i > 0; i--) {
    const d = new Date(year, month, 1 - i);
    currentWeek.push(d);
  }

  // Add days of current month
  for (let i = 1; i <= lastDay.getDate(); i++) {
    if (currentWeek.length === 7) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
    currentWeek.push(new Date(year, month, i));
  }

  // Add days from next month to complete last week
  while (currentWeek.length < 7) {
    const d = new Date(year, month + 1, currentWeek.length - lastDay.getDate() + 1);
    currentWeek.push(d);
  }
  weeks.push(currentWeek);

  return weeks;
};

const dayNamesFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const getTaskItems = (raw) => {
  const items = raw?.items ?? raw?.Items ?? raw?.data ?? raw?.Data ?? raw;
  return Array.isArray(items) ? items : [];
};

// Helper to format decimal hours into hours and minutes
const formatHours = (decimalHours) => {
  if (!decimalHours) return "0h 0m";
  const h = Math.floor(decimalHours);
  const m = Math.round((decimalHours - h) * 60);
  if (m === 60) {
    return `${h + 1}h 0m`;
  }
  return `${h}h ${m}m`;
};

// Helper to convert HH:mm string to total minutes
const timeToMinutes = (timeStr) => {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const UserTimesheets = () => {
  const { language } = useThemeLanguage();
  const { user } = useAuth();
  const tr = (en, fr) => (language === 'fr' ? fr : en);

  // State
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [timesheetData, setTimesheetData] = useState({}); // key: date string, value: { startTime, break1, break2, endTime, taskId, description }
  const [addedWeeks, setAddedWeeks] = useState([0]); // Start with week 0
  const [status, setStatus] = useState({ type: '', message: '' });
  const [myTimesheets, setMyTimesheets] = useState([]);

  const dayNames = language === 'fr' ? dayNamesFr : dayNamesEn;

  const fetchMyTimesheets = async () => {
    try {
      console.log('Fetching my timesheets...');
      const items = await getMyTimesheets();
      console.log('My timesheets response:', items);
      setMyTimesheets(items);
    } catch (err) {
      console.error('Error fetching my timesheets:', err);
      setMyTimesheets([]);
    }
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        console.log('Fetching projects from FrontalService...');
        const res = await api.get('/Project');
        console.log('Projects response:', res.data);
        const raw = res.data;
        const items = raw?.items ?? raw?.Items ?? [];
        console.log('Projects items:', items);
        setProjects(Array.isArray(items) ? items : []);
      } catch (err) {
        try {
          console.log('Fetching projects from LateralService...');
          const res = await apiLateral.get('/Project');
          console.log('Projects response (Lateral):', res.data);
          const raw = res.data;
          const items = raw?.items ?? raw?.Items ?? [];
          console.log('Projects items (Lateral):', items);
          setProjects(Array.isArray(items) ? items : []);
        } catch (e) {
          console.error('Error fetching projects:', e);
          setProjects([]);
        }
      }
    };
    fetchProjects();

    const fetchTasks = async () => {
      try {
        console.log('Fetching tasks from FrontalService...');
        const res = await api.get('/WorkTask');
        console.log('Tasks response:', res.data);
        const items = getTaskItems(res.data);
        console.log('Tasks items:', items);
        setTasks(items.filter(t => String(t.status ?? t.Status ?? '').toLowerCase() !== 'archived'));
      } catch (err) {
        try {
          console.log('Fetching tasks from LateralService...');
          const res = await apiLateral.get('/WorkTask');
          console.log('Tasks response (Lateral):', res.data);
          const items = getTaskItems(res.data);
          console.log('Tasks items (Lateral):', items);
          setTasks(items.filter(t => String(t.status ?? t.Status ?? '').toLowerCase() !== 'archived'));
        } catch (e) {
          console.error('Error fetching tasks:', e);
          setTasks([]);
        }
      }
    };
    fetchTasks();

    fetchMyTimesheets();
  }, []);

  // Calculate total hours for a day
  const calculateDayTotal = (dayData) => {
    if (!dayData.startTime || !dayData.endTime) return 0;

    console.log('Calculating day total with data:', dayData);

    const [startH, startM] = dayData.startTime.split(':').map(Number);
    const [endH, endM] = dayData.endTime.split(':').map(Number);

    let startMinutes = startH * 60 + startM;
    let endMinutes = endH * 60 + endM;

    // If end is earlier than start, assume it's the next day (add 24h)
    if (endMinutes < startMinutes) {
      endMinutes += 24 * 60;
    }

    let totalMinutes = endMinutes - startMinutes;
    const break1Minutes = timeToMinutes(dayData.break1);
    const break2Minutes = timeToMinutes(dayData.break2);

    console.log(`startMinutes: ${startMinutes}, endMinutes: ${endMinutes}, break1: ${break1Minutes}, break2: ${break2Minutes}`);

    totalMinutes -= break1Minutes;
    totalMinutes -= break2Minutes;

    const totalHours = Math.max(0, totalMinutes / 60);
    console.log(`Calculated total hours: ${totalHours}`);
    return totalHours;
  };

  // Calculate weekly totals
  const getWeekTotals = (weekDays) => {
    let totalHours = 0;
    console.log('Calculating week totals for days:', weekDays.map(d => d.toDateString()));
    weekDays.forEach(day => {
      const dateStr = day.toISOString().split('T')[0];
      const dayData = timesheetData[dateStr];
      if (dayData) {
        const dayHours = calculateDayTotal(dayData);
        console.log(`Day ${dateStr} hours: ${dayHours}`);
        totalHours += dayHours;
      }
    });
    console.log('Week total hours:', totalHours);

    // Assume a default hourly rate, or we could get from user data
    const hourlyRate = 25;
    const billableTotal = totalHours * hourlyRate;

    return { totalHours, hourlyRate, billableTotal };
  };

  // Handle input changes
  const handleDayChange = (date, field, value) => {
    const dateStr = toLocalISOString(date).split('T')[0];
    setTimesheetData(prev => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        [field]: value
      }
    }));
  };

  const filteredTasks = selectedProjectId
    ? tasks.filter(t => String(t.projectId ?? t.ProjectId) === String(selectedProjectId))
    : tasks;
  console.log('selectedProjectId:', selectedProjectId);
  console.log('all tasks:', tasks);
  console.log('filteredTasks:', filteredTasks);

  const handleAddWeek = () => {
    const weeksInMonth = getWeeksInMonth(selectedMonth);
    const nextWeekIndex = addedWeeks.length;
    if (nextWeekIndex < weeksInMonth.length) {
      setAddedWeeks(prev => [...prev, nextWeekIndex]);
    }
  };

  const handleRemoveWeek = (weekIndex) => {
    if (addedWeeks.length > 1) {
      setAddedWeeks(prev => prev.filter(i => i !== weekIndex));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log('=== Starting Timesheet Submission ===');

      // Create a timesheet for the month
      const startDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), 1);
      const endDate = new Date(selectedMonth.getFullYear(), selectedMonth.getMonth() + 1, 0);
      console.log('Start Date:', startDate);
      console.log('End Date:', endDate);
      console.log('Timesheet Data:', timesheetData);
      console.log('Selected Project ID:', selectedProjectId);

      // Validate that no day exceeds 24 hours
      for (const weekIndex of addedWeeks) {
        const week = weeksInMonth[weekIndex];
        for (const day of week) {
          const dateStr = toLocalISOString(day).split('T')[0];
          const dayData = timesheetData[dateStr];
          if (dayData && dayData.taskId) {
            const totalHours = calculateDayTotal(dayData);
            if (totalHours > 24) {
              setStatus({ type: 'error', message: tr('You cannot log more than 24 hours in a single day.', 'Vous ne pouvez pas enregistrer plus de 24 heures en une seule journée.') });
              setTimeout(() => setStatus({ type: '', message: '' }), 5000);
              return;
            }
          }
        }
      }

      const timesheetPayload = {
        startDate: toLocalISOString(startDate),
        endDate: toLocalISOString(endDate),
        comment: `Timesheet for ${selectedMonth.getMonth() + 1}/${selectedMonth.getFullYear()}`,
        periodRef: `${selectedMonth.getMonth() + 1}-${selectedMonth.getFullYear()}`
      };
      console.log('Create Timesheet Payload:', timesheetPayload);

      const createRes = await createTimesheet(timesheetPayload);
      console.log('Create Timesheet Response:', createRes);

      const timesheetId = createRes?.id || createRes?.Id;
      console.log('Created Timesheet ID:', timesheetId);

      if (timesheetId) {
        const weeksInMonth = getWeeksInMonth(selectedMonth);
        for (const weekIndex of addedWeeks) {
          const week = weeksInMonth[weekIndex];
          for (const day of week) {
            const dateStr = toLocalISOString(day).split('T')[0];
            const dayData = timesheetData[dateStr];
            console.log(`Day ${dateStr} data:`, dayData);

            if (dayData && dayData.taskId) {
              const totalHours = calculateDayTotal(dayData);
              const linePayload = {
                taskId: dayData.taskId,
                workDate: toLocalISOString(day),
                startTime: dayData.startTime ? `${dayData.startTime}:00` : null,
                break1Duration: timeToMinutes(dayData.break1) / 60,
                break2Duration: timeToMinutes(dayData.break2) / 60,
                endTime: dayData.endTime ? `${dayData.endTime}:00` : null,
                workedHours: totalHours,
                description: dayData.description
              };
              console.log('Adding line with payload:', linePayload);

              const lineRes = await addTimesheetLine(timesheetId, linePayload);
              console.log('Add Line Response:', lineRes);
            } else {
              console.log(`Skipping day ${dateStr} - no taskId or data`);
            }
          }
        }

        console.log('Submitting timesheet...');
        const submitRes = await submitTimesheet(timesheetId);
        console.log('Submit Timesheet Response:', submitRes);
        window.dispatchEvent(new Event('timesheets:changed'));

        // Notify managers
        try {
          console.log('Fetching users to find managers...');
          const usersRes = await api.get('/User');
          const allUsers = usersRes.data?.items || usersRes.data?.Items || (Array.isArray(usersRes.data) ? usersRes.data : []);

          const managers = allUsers.filter(u => {
            const userRoles = u.roles || u.Roles || [];
            return userRoles.some(r => String(r.name || r.Name).toLowerCase() === 'manager');
          });

          const userName = user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name : 'An employee';

          if (managers.length > 0) {
            for (const manager of managers) {
              await api.post('/Notification/create', {
                userId: manager.id || manager.Id,
                title: tr('New Timesheet Submitted', 'Nouvelle feuille de temps soumise'),
                message: tr(`${userName} has submitted a new timesheet for review.`, `${userName} a soumis une nouvelle feuille de temps pour révision.`),
                type: 'Info'
              });
            }
            console.log(`Notified ${managers.length} managers.`);
          } else {
            console.log('No managers found to notify.');
          }
        } catch (notifErr) {
          console.error('Failed to notify managers:', notifErr);
        }
      }

      console.log('=== Timesheet Submission Complete ===');
      await fetchMyTimesheets(); // Refresh the list of timesheets
      setStatus({ type: 'success', message: tr('Timesheet submitted successfully!', 'Feuille de temps soumise avec succès !') });
      setTimeout(() => setStatus({ type: '', message: '' }), 5000);
    } catch (err) {
      console.error('=== Error Submitting Timesheet ===');
      console.error('Error:', err);
      console.error('Response:', err.response);
      setStatus({ type: 'error', message: tr('Failed to submit timesheet.', 'Échec de la soumission de la feuille de temps.') });
      setTimeout(() => setStatus({ type: '', message: '' }), 5000);
    }
  };

  const weeksInMonth = getWeeksInMonth(selectedMonth);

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
    }
    return statusVal;
  };

  return (
    <div className="w-full h-full flex flex-col space-y-8 px-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
            <Clock className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-secondary tracking-tight">{tr('Timesheets', 'Feuilles de temps')}</h2>
            <p className="text-gray-500">{tr('Submit your working hours here.', 'Soumettez vos heures de travail ici.')}</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Year Selector */}
          <div className="flex items-center space-x-2 bg-white/70 border border-gray-100 rounded-2xl px-4 py-2 shadow-sm">
            <button
              onClick={() => {
                const newDate = new Date(selectedMonth.getFullYear() - 1, selectedMonth.getMonth(), 1);
                setSelectedMonth(newDate);
                setAddedWeeks([0]);
              }}
              className="p-2 hover:bg-gray-100 rounded-xl transition-all"
            >
              ←
            </button>
            <span className="text-xl font-bold text-secondary w-20 text-center">
              {selectedMonth.getFullYear()}
            </span>
            <button
              onClick={() => {
                const newDate = new Date(selectedMonth.getFullYear() + 1, selectedMonth.getMonth(), 1);
                setSelectedMonth(newDate);
                setAddedWeeks([0]);
              }}
              className="p-2 hover:bg-gray-100 rounded-xl transition-all"
            >
              →
            </button>
          </div>

          {/* Month Grid */}
          <div className="flex items-center space-x-2 bg-white/70 border border-gray-100 rounded-2xl px-4 py-2 shadow-sm">
            {[
              { en: "Jan", fr: "Janv." }, { en: "Feb", fr: "Févr." },
              { en: "Mar", fr: "Mars" }, { en: "Apr", fr: "Avr." },
              { en: "May", fr: "Mai" }, { en: "Jun", fr: "Juin" },
              { en: "Jul", fr: "Juill." }, { en: "Aug", fr: "Août" },
              { en: "Sep", fr: "Sept." }, { en: "Oct", fr: "Oct." },
              { en: "Nov", fr: "Nov." }, { en: "Dec", fr: "Déc." }
            ].map((month, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSelectedMonth(new Date(selectedMonth.getFullYear(), idx, 1));
                  setAddedWeeks([0]);
                }}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${selectedMonth.getMonth() === idx
                    ? 'gradient-primary text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                  }`}
              >
                {language === 'fr' ? month.fr : month.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] p-8 border border-white/50 shadow-xl space-y-6 flex flex-col flex-1 min-h-0">
        <div className="space-y-2">
          <label className="text-sm font-bold text-secondary tracking-tight">{tr('Select Project', 'Sélectionner un projet')}</label>
          <select
            className="w-full px-6 py-4 bg-white/50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700 text-gray-900 dark:text-white rounded-2xl outline-none focus:ring-4 focus:ring-primary/10 transition-all font-medium"
            value={selectedProjectId}
            onChange={(e) => {
              console.log('Selected project ID:', e.target.value);
              setSelectedProjectId(e.target.value);
            }}
          >
            <option value="">{tr('Select Project', 'Sélectionner un projet')}</option>
            {projects.map((p) => {
              console.log('Project option:', p);
              return (
                <option key={p.id ?? p.Id} value={String(p.id ?? p.Id)}>{p.name ?? p.Name}</option>
              );
            })}
          </select>
        </div>

        <div className="space-y-6 flex-1 overflow-y-auto min-h-0">
          {addedWeeks.map((weekIndex) => {
            const week = weeksInMonth[weekIndex];
            const weekTotals = getWeekTotals(week);
            return (
              <div key={weekIndex} className="space-y-4 border-b pb-6 last:border-b-0">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold text-gray-700 dark:text-gray-300">{tr('Week', 'Semaine')} {weekIndex + 1}</h3>
                  {addedWeeks.length > 1 && (
                    <button
                      onClick={() => handleRemoveWeek(weekIndex)}
                      className="p-2 bg-red-100 text-red-600 rounded-xl hover:bg-red-200 transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <div className="rounded-3xl shadow-xl overflow-hidden border border-white/50">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gradient-to-r from-primary to-indigo-700 text-black">
                          <th className="p-5 text-left font-bold text-lg rounded-tl-3xl">{tr('Day of Week', 'Jour de la semaine')}</th>
                          <th className="p-5 text-center font-bold text-lg">{tr('Start Time', 'Heure de début')}</th>
                          <th className="p-5 text-center font-bold text-lg">{tr('Break 1 (HH:mm)', 'Pause 1 (HH:mm)')}</th>
                          <th className="p-5 text-center font-bold text-lg">{tr('Break 2 (HH:mm)', 'Pause 2 (HH:mm)')}</th>
                          <th className="p-5 text-center font-bold text-lg">{tr('End Time', 'Heure de fin')}</th>
                          <th className="p-5 text-center font-bold text-lg rounded-tr-3xl">{tr('Total Hours', 'Heures totales')}</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {week.map((day, dayIndex) => {
                          const dateStr = toLocalISOString(day).split('T')[0];
                          const dayData = timesheetData[dateStr] || {};
                          const dayTotal = calculateDayTotal(dayData);

                          return (
                            <tr key={dayIndex} className="border-b border-gray-100 hover:bg-blue-50/50 transition-colors">
                              <td className="p-5 font-semibold text-gray-700">
                                {dayNames[day.getDay()]} {day.getDate()}/{day.getMonth() + 1}
                              </td>
                              <td className="p-3">
                                <input
                                  type="time"
                                  value={dayData.startTime || ''}
                                  onChange={(e) => handleDayChange(day, 'startTime', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary/30 focus:border-primary transition-all"
                                />
                              </td>
                              <td className="p-3">
                                <input
                                  type="time"
                                  value={dayData.break1 || ''}
                                  onChange={(e) => handleDayChange(day, 'break1', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary/30 focus:border-primary transition-all"
                                />
                              </td>
                              <td className="p-3">
                                <input
                                  type="time"
                                  value={dayData.break2 || ''}
                                  onChange={(e) => handleDayChange(day, 'break2', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary/30 focus:border-primary transition-all"
                                />
                              </td>
                              <td className="p-3">
                                <input
                                  type="time"
                                  value={dayData.endTime || ''}
                                  onChange={(e) => handleDayChange(day, 'endTime', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-4 focus:ring-primary/30 focus:border-primary transition-all"
                                />
                              </td>
                              <td className="p-5 text-center">
                                <span className={`inline-block px-6 py-2 rounded-full font-bold text-xl ${dayTotal > 24
                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400'
                                    : (dayTotal > 0
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400'
                                      : 'bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-400')
                                  }`}>
                                  {formatHours(dayTotal)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-50 to-blue-50 dark:from-emerald-900/20 dark:to-blue-900/20 border border-emerald-100 dark:border-emerald-800/30 shadow-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-gray-700 dark:text-gray-300">{tr('Total hours for the week', 'Total d\'heures pour la semaine')}</span>
                    <span className="font-black text-4xl text-emerald-700 dark:text-emerald-400">
                      {formatHours(weekTotals.totalHours)}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-secondary tracking-tight">{tr('Select Task', 'Sélectionner une tâche')}</label>
                  <select
                    className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-900 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-primary/30"
                    onChange={(e) => {
                      const taskId = e.target.value;
                      console.log('Selected task ID:', taskId);
                      // Apply this task to all days in the week
                      week.forEach(day => {
                        const dateStr = day.toISOString().split('T')[0];
                        handleDayChange(day, 'taskId', taskId);
                      });
                    }}
                  >
                    <option value="">{tr('Select Task', 'Sélectionner une tâche')}</option>
                    {filteredTasks.map((t) => {
                      console.log('Task option:', t);
                      return (
                        <option key={t.id ?? t.Id} value={String(t.id ?? t.Id)}>{t.name ?? t.Name}</option>
                      );
                    })}
                  </select>
                </div>
              </div>
            );
          })}

          {addedWeeks.length < weeksInMonth.length && (
            <button
              onClick={handleAddWeek}
              className="w-full py-5 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl text-gray-500 dark:text-gray-400 font-bold hover:border-primary/50 hover:text-primary flex items-center justify-center space-x-3 transition-all"
            >
              <Plus className="w-6 h-6" />
              <span>{tr('Add Another Week', 'Ajouter une autre semaine')}</span>
            </button>
          )}
        </div>

        <div className="mt-auto">
          <button
            onClick={handleSubmit}
            className="w-full py-5 gradient-primary text-white font-bold rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all text-lg"
          >
            {tr('Submit Monthly Timesheet', 'Soumettre la feuille de temps mensuelle')}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {status.message && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className={`fixed bottom-10 right-10 p-6 rounded-3xl shadow-2xl z-[100] flex items-center space-x-4 border-2 ${status.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'}`}
          >
            {status.type === 'success' ? <CheckCircle2 className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
            <span className="font-bold">{status.message}</span>
            <button onClick={() => setStatus({ type: '', message: '' })} className="p-1 hover:bg-black/5 rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserTimesheets;
