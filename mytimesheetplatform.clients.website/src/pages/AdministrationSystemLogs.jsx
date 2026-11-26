import React, { useState, useEffect } from 'react';
import { Clock, ArrowLeft, LogIn, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function AdministrationSystemLogs() {
  const navigate = useNavigate();
  const [systemLogs, setSystemLogs] = useState([]);
  const [selectedLogs, setSelectedLogs] = useState(new Set());

  const loadLogs = () => {
    console.log('Reading system logs from localStorage');
    const logs = JSON.parse(localStorage.getItem('systemLogs') || '[]');
    console.log('Loaded logs:', logs);
    setSystemLogs(logs);
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleToggleSelect = (logId) => {
    const newSelected = new Set(selectedLogs);
    if (newSelected.has(logId)) {
      newSelected.delete(logId);
    } else {
      newSelected.add(logId);
    }
    setSelectedLogs(newSelected);
  };

  const handleDeleteSelected = () => {
    console.log('Deleting selected logs:', Array.from(selectedLogs));
    const newLogs = systemLogs.filter(log => !selectedLogs.has(log.id));
    console.log('New logs array:', newLogs);
    localStorage.setItem('systemLogs', JSON.stringify(newLogs));
    console.log('localStorage after set:', localStorage.getItem('systemLogs'));
    setSystemLogs(newLogs);
    setSelectedLogs(new Set());
  };

  const handleDeleteAll = () => {
    console.log('Deleting all logs');
    localStorage.setItem('systemLogs', '[]');
    console.log('localStorage after delete all:', localStorage.getItem('systemLogs'));
    setSystemLogs([]);
    setSelectedLogs(new Set());
  };

  return (
    <div className="space-y-10">
      <div className="flex items-center space-x-4 mb-8">
        <button 
          onClick={() => navigate('/administration')}
          className="p-3 bg-white/70 dark:bg-slate-800/70 rounded-2xl hover:bg-white dark:hover:bg-slate-700 transition-all shadow-sm"
        >
          <ArrowLeft className="w-6 h-6 text-secondary" />
        </button>
        <div className="flex-1">
          <h1 className="text-4xl font-black text-secondary tracking-tight">System Logs</h1>
          <p className="text-gray-500 mt-2">View all user login activity</p>
        </div>
        {systemLogs.length > 0 && (
          <div className="flex gap-3">
            <button
              onClick={handleDeleteSelected}
              disabled={selectedLogs.size === 0}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <Trash2 className="w-5 h-5" />
              Delete Selected
            </button>
            <button
              onClick={handleDeleteAll}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all shadow-sm"
            >
              <Trash2 className="w-5 h-5" />
              Delete All
            </button>
          </div>
        )}
      </div>

      <div className="glass rounded-[2.5rem] p-10 shadow-xl border border-white/50">
        {systemLogs.length === 0 ? (
          <div className="text-center py-20">
            <LogIn className="w-16 h-16 mx-auto opacity-20 mb-6" />
            <p className="text-gray-500 font-medium text-lg">No login activity recorded yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedLogs.size === systemLogs.length && systemLogs.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedLogs(new Set(systemLogs.map(log => log.id)));
                    } else {
                      setSelectedLogs(new Set());
                    }
                  }}
                  className="w-4 h-4 accent-blue-600"
                />
                <span className="text-sm font-medium text-gray-700">Select All</span>
              </label>
            </div>
            {systemLogs.map((log) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                key={log.id}
                className={`flex items-start gap-6 p-6 border rounded-2xl transition-all ${selectedLogs.has(log.id) ? 'bg-blue-50 border-blue-200' : 'bg-gray-50 dark:bg-slate-900/50 border-gray-100 dark:border-slate-800'}`}
              >
                <input
                  type="checkbox"
                  checked={selectedLogs.has(log.id)}
                  onChange={() => handleToggleSelect(log.id)}
                  className="mt-2 w-4 h-4 accent-blue-600"
                />
                <div className="mt-1 w-3 h-3 rounded-full bg-emerald-500" />
                <div className="flex-1 space-y-2">
                  <p className="text-lg font-bold text-secondary">{log.message}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400 font-bold uppercase tracking-wider text-xs">Date & Time</p>
                      <p className="text-gray-700 dark:text-slate-300 font-medium">{new Date(log.timestamp).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold uppercase tracking-wider text-xs">User Email</p>
                      <p className="text-gray-700 dark:text-slate-300 font-medium">{log.userEmail}</p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold uppercase tracking-wider text-xs">Role</p>
                      <p className="text-gray-700 dark:text-slate-300 font-medium capitalize">{log.userRole}</p>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-2">Time</p>
                  <p className="text-primary font-black text-xl">{new Date(log.timestamp).toLocaleTimeString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
