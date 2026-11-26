import { useState, useEffect } from 'react';
import { useLocation, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    UserPlus,
    ShieldPlus,
    UserCheck,
    Users,
    Briefcase,
    KeyRound,
    FileSpreadsheet,
    Bell,
    LogOut,
    Clock,
    DollarSign,
    BarChart3,
    MessageSquare,
    Calendar,
    User,
    Paperclip,
    Moon,
    Sun,
    Languages,
    Settings,
    Shield,
    CheckSquare,
    ClipboardList,
    X,
    CheckCircle2,
    Upload,
    Menu,
    FolderKanban,
    BarChart2,
    Archive,
    ArchiveRestore,
    Trash2
} from 'lucide-react';
import { useAuth } from '../AuthContext';
import { useThemeLanguage } from '../ThemeLanguageContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api';
import apiLateral from '../apiLateral';
import ChatWidget from './ChatWidget';

const SidebarLink = ({ to, icon: Icon, label, labelKey }) => {
    const { t } = useThemeLanguage();
    return (
        <NavLink
            to={to}
            end
            className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${isActive
                    ? 'text-white bg-blue-600'
                    : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                }`
            }
        >
            <Icon className="w-5 h-5 shrink-0" />
            <span className="font-medium">{label || (labelKey ? t(labelKey) : '')}</span>
        </NavLink >
    );
};

const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${h}:${m}:${s}`;
    };

const Layout = ({ children }) => {
    const { user, logout, login, activeSessionSeconds } = useAuth();
    const { theme, toggleTheme, language, setLanguage, t } = useThemeLanguage();
    const location = useLocation();
    const navigate = useNavigate();
    const isAdministrationMode = location.pathname.startsWith('/administration');
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);
    const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [profileImage, setProfileImage] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const profileApi = isAdministrationMode ? apiLateral : api;

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }

        return () => {
            document.documentElement.classList.remove('dark');
        };
    }, [theme]);

    const firstName = user?.firstName || '';
    const lastName = user?.lastName || '';
    const displayName = user ? `${firstName} ${lastName}`.trim() : user?.name || '';

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                console.log('Layout: fetching user profile');
                const profileRes = await profileApi.get('/User/me');
                const profile = profileRes.data;
                console.log('Layout: profile data', profile);
                if (profile && (profile.IsSuccess !== false && profile.isSuccess !== false)) {
                    let roleFromProfile = user?.role || 'employee';
                    const profileRoles = profile.Roles || profile.roles || [];
                    if (profileRoles.length > 0) {
                        roleFromProfile = profileRoles[0].Name || profileRoles[0].name || 'employee';
                    }
                    const pFirstName = profile.FirstName ?? profile.firstName ?? '';
                    const pLastName = profile.LastName ?? profile.lastName ?? '';
                    const pEmail = profile.Email ?? profile.email ?? '';
                    const pProfileImage = profile.ProfileImage ?? profile.profileImage;
                    const pId = profile.Id ?? profile.id;

                    const updatedUser = {
                        id: pId || user?.id,
                        name: `${pFirstName} ${pLastName}`.trim() || user?.name,
                        email: pEmail || user?.email,
                        firstName: pFirstName || user?.firstName,
                        lastName: pLastName || user?.lastName,
                        role: roleFromProfile,
                        roles: profileRoles,
                        profileImage: pProfileImage || user?.profileImage
                    };
                    console.log('Layout: updating user to', updatedUser);
                    localStorage.setItem('user', JSON.stringify(updatedUser));
                    login(updatedUser, localStorage.getItem('token'), false, true); // don't navigate, don't reset timer!
                    if (pProfileImage) {
                        setProfileImage(pProfileImage);
                    } else if (user?.profileImage) {
                        setProfileImage(user.profileImage);
                    }
                }
            } catch (err) {
                console.error('Layout: Error fetching user profile', err);
            }
        };

        const fetchNotifications = async () => {
            try {
                console.log('Layout: fetching notifications');
                const res = await profileApi.get('/Notification/me');
                console.log('Layout: notifications response', res.data);
                const items = res.data?.Items || (Array.isArray(res.data) ? res.data : []);
                console.log('Layout: notifications items', items);
                setNotifications(items);
                setUnreadCount(items.filter(n => !n.IsRead && !n.isRead).length);
            } catch (err) {
                console.error('Layout: Failed to fetch notifications', err);
            }
        };

        if (user) {
            fetchUserProfile();
            if (user.role !== 'admin' || isAdministrationMode === false) {
                fetchNotifications();
            }
        }
    }, [user, login, profileApi, isAdministrationMode]);

    // Poll notifications every 30 seconds so managers see new timesheet submissions
    useEffect(() => {
        if (!user || (user.role === 'admin' && isAdministrationMode)) return;
        const interval = setInterval(async () => {
            try {
                const res = await profileApi.get('/Notification/me');
                const items = res.data?.Items || (Array.isArray(res.data) ? res.data : []);
                setNotifications(items);
                setUnreadCount(items.filter(n => !n.IsRead && !n.isRead).length);
            } catch (err) {
                // silent – polling error, don't crash the UI
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [user, profileApi, isAdministrationMode]);

    const handleMarkAsRead = async (notificationId) => {
        try {
            await profileApi.post(`/Notification/mark-as-read/${notificationId}`);
            setNotifications(prev => prev.map(n =>
                (n.id || n.Id) === notificationId ? { ...n, IsRead: true, isRead: true } : n
            ));
            setUnreadCount(prev => Math.max(prev - 1, 0));
        } catch (err) {
            console.error('Failed to mark as read', err);
        }
    };

    const handleDeleteNotification = async (notificationId, e) => {
        e.stopPropagation();
        try {
            await profileApi.delete(`/Notification/${notificationId}`);
            setNotifications(prev => prev.filter(n => (n.id || n.Id) !== notificationId));
            setUnreadCount(prev => {
                const notif = notifications.find(n => (n.id || n.Id) === notificationId);
                return (notif && !notif.IsRead && !notif.isRead) ? Math.max(prev - 1, 0) : prev;
            });
        } catch (err) {
            console.error('Failed to delete notification', err);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        console.log('Layout: handleImageUpload, file', file);
        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64 = reader.result;
                console.log('Layout: base64 image (first 100 chars)', base64.substring(0, 100));
                setProfileImage(base64);
                console.log('Layout: uploading to PUT /User/me/profile-image');
                const uploadRes = await profileApi.put('/User/me/profile-image', { image: base64 });
                console.log('Layout: upload response', uploadRes);
                const updatedUser = { ...user, profileImage: base64 };
                console.log('Layout: updating user with profile image', updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser));
                login(updatedUser, localStorage.getItem('token'), false, true); // don't navigate, don't reset timer!
            };
            reader.readAsDataURL(file);
        } catch (err) {
            console.error('Failed to upload image', err);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-100 dark:bg-slate-900">
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            <motion.aside
                initial={false}
                animate={{
                    x: isSidebarOpen ? 0 : -260,
                    width: isSidebarOpen ? 260 : 0,
                    opacity: isSidebarOpen ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
                className="bg-slate-900 border-r border-slate-800 p-6 flex flex-col fixed top-0 left-0 bottom-0 z-50 overflow-hidden"
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                            {isAdministrationMode ? <Shield className="w-6 h-6 text-white" /> : <Clock className="w-6 h-6 text-white" />}
                        </div>
                        <h2 className="text-xl font-bold text-white">TimeSync</h2>
                    </div>
                </div>

                <div className="flex gap-2 mb-6">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold hover:bg-slate-700 transition-all"
                    >
                        {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-400" />}
                        <span>{theme === 'dark' ? t('layout.themeLight') : t('layout.themeDark')}</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold hover:bg-slate-700 transition-all"
                    >
                        <Languages className="w-4 h-4 text-slate-400" />
                        <span>{language === 'en' ? 'FR' : 'EN'}</span>
                    </button>
                </div>

                <nav className="space-y-2 flex-1 overflow-y-auto sidebar-scroll">
                    {isAdministrationMode ? (
                        <>
                            <SidebarLink to="/administration/dashboard" icon={LayoutDashboard} labelKey="layout.nav.dashboard" />
                            <SidebarLink to="/administration/users" icon={UserPlus} labelKey="layout.nav.createUser" />
                            <SidebarLink to="/administration/manage-users" icon={Users} labelKey="layout.nav.manageDirectory" />
                            <SidebarLink to="/administration/roles" icon={ShieldPlus} labelKey="layout.nav.allRoles" />
                        </>
                    ) : user?.role === 'manager' ? (
                        <>
                            <SidebarLink to="/manager-dashboard" icon={LayoutDashboard} labelKey="layout.nav.dashboard" />
                            <SidebarLink to="/manager-projects" icon={Briefcase} labelKey="layout.nav.projects" />
                            <SidebarLink to="/manager-tasks" icon={CheckSquare} labelKey="layout.nav.tasks" />
                            <SidebarLink to="/manager-timesheets" icon={FileSpreadsheet} labelKey="layout.nav.timesheets" />
                            <SidebarLink to="/manager-chat" icon={MessageSquare} label="AI Chatbot" />
                            <SidebarLink to="/notify" icon={Bell} labelKey="layout.nav.notify" />
                            <SidebarLink to="/manager-project-list" icon={FolderKanban} labelKey="layout.nav.projectList" />
                            <SidebarLink to="/manager-task-list" icon={ClipboardList} labelKey="layout.nav.taskList" />
                            <div className="pt-4 mt-3 border-t border-slate-800">
                                <div className="flex items-center gap-2 px-4 pb-2 text-xs font-black uppercase tracking-wider text-slate-500">
                                    <Archive className="w-4 h-4" />
                                    <span>Archive</span>
                                </div>
                                <div className="space-y-2">
                                    <SidebarLink to="/manager-project-archive" icon={ArchiveRestore} label="ProjectArchive" />
                                    <SidebarLink to="/manager-task-archive" icon={ArchiveRestore} label="TaskArchive" />
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <SidebarLink to="/user-dashboard" icon={LayoutDashboard} labelKey="layout.nav.dashboard" />
                            <SidebarLink to="/user-tasks" icon={CheckSquare} labelKey="layout.nav.tasks" />
                            <SidebarLink to="/user-timesheets" icon={Clock} labelKey="layout.nav.timesheets" />
                            <SidebarLink to="/user-notifications" icon={Bell} labelKey="layout.nav.notify" />
                            <SidebarLink to="/user-reporting" icon={BarChart2} labelKey="layout.nav.weeklyReporting" />
                        </>
                    )}
                </nav>

                <div className="mt-6 pt-4 border-t border-slate-800">
                    <button
                        onClick={logout}
                        className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800 hover:text-red-300 transition-all"
                    >
                        <LogOut className="w-5 h-5 shrink-0" />
                        <span className="font-medium">{t('layout.logout')}</span>
                    </button>
                </div>
            </motion.aside>

            <div className={`flex-1 flex flex-col w-full transition-all duration-300 ${isSidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}`}>
                <header className="bg-white shadow-sm px-6 py-4 sticky top-0 z-30 dark:bg-slate-800 dark:text-white">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => {
                                    setIsSidebarOpen(!isSidebarOpen);
                                }}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <Menu className="w-6 h-6 text-gray-600" />
                            </button>
                        </div>

                        <div className="flex items-center space-x-4">
                            {!isAdministrationMode && (
                                <div className="relative">
                                    <button
                                        onClick={() => {
                                            setShowNotificationsDropdown(!showNotificationsDropdown);
                                            setShowProfileDropdown(false);
                                        }}
                                        className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
                                    >
                                        <Bell className="w-6 h-6" />
                                        {unreadCount > 0 && (
                                            <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                                                {unreadCount}
                                            </span>
                                        )}
                                    </button>

                                    <AnimatePresence>
                                        {showNotificationsDropdown && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 z-50 max-h-96 overflow-y-auto"
                                            >
                                                <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                                                    <h3 className="font-bold text-lg dark:text-white">{t('layout.nav.notifications')}</h3>
                                                </div>
                                                <div className="divide-y divide-gray-200 dark:divide-slate-700">
                                                    {notifications.length === 0 ? (
                                                        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                                            {t('teamChat.empty')}
                                                        </div>
                                                    ) : (
                                                        notifications.map((notification, index) => (
                                                            <div
                                                                key={notification.id || notification.Id || index}
                                                                className="p-4 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer flex items-start justify-between group"
                                                                onClick={() => {
                                                                    if (!notification.IsRead && !notification.isRead) {
                                                                        handleMarkAsRead(notification.id || notification.Id);
                                                                    }
                                                                }}
                                                            >
                                                                <div className="flex-1 pr-2">
                                                                    <h4 className="font-semibold dark:text-white">{notification.title || notification.Title}</h4>
                                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{notification.message || notification.Message}</p>
                                                                    {(!notification.IsRead && !notification.isRead) && (
                                                                        <span className="inline-block w-2 h-2 bg-blue-500 rounded-full mt-2" />
                                                                    )}
                                                                </div>
                                                                <button
                                                                    onClick={(e) => handleDeleteNotification(notification.id || notification.Id, e)}
                                                                    className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                                    title={t('Delete')}
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                </button>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}

                            {!isAdministrationMode && (
                                <div className="relative">
                                    <button
                                        onClick={() => {
                                            setShowProfileDropdown(!showProfileDropdown);
                                            setShowNotificationsDropdown(false);
                                        }}
                                        className="flex items-center space-x-2"
                                    >
                                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                                            {profileImage ? (
                                                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                <span>{displayName.charAt(0) || 'U'}</span>
                                            )}
                                        </div>
                                        <span className="text-sm text-gray-700 hidden sm:block dark:text-gray-200">{user?.email}</span>
                                    </button>

                                    <AnimatePresence>
                                        {showProfileDropdown && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 z-50"
                                            >
                                                <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{t('layout.nav.profile')}</h3>
                                                    <button
                                                        onClick={() => setShowProfileDropdown(false)}
                                                        className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
                                                    >
                                                        <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                                                    </button>
                                                </div>
                                                <div className="p-4 space-y-4">
                                                    <div className="flex flex-col items-center space-y-2">
                                                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
                                                            {profileImage ? (
                                                                <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span>{displayName.charAt(0) || 'U'}</span>
                                                            )}
                                                        </div>
                                                        <label className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg cursor-pointer hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all">
                                                            <Upload className="w-4 h-4" />
                                                            <span className="text-sm font-bold">{t('userList.modifyProfile')}</span>
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={handleImageUpload}
                                                                className="hidden"
                                                            />
                                                        </label>
                                                    </div>

                                                    <div className="space-y-3">
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">First Name</label>
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{firstName || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Last Name</label>
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{lastName || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">Email</label>
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.email || '-'}</p>
                                                        </div>
                                                        <div>
                                                            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">{t('userDashboard.role')}</label>
                                                            <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">{user?.role || '-'}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6 lg:p-10 overflow-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        {children}
                    </motion.div>
                </main>
            </div>
            {user?.role === 'manager' && !isAdministrationMode && <ChatWidget />}
        </div>
    );
};

export default Layout;
