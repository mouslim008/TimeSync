import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { ThemeLanguageProvider } from './ThemeLanguageContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Layout from './components/Layout';
import AdministrationLogin from './pages/AdministrationLogin';
import AdministrationHome from './pages/AdministrationHome';
import AdministrationUsers from './pages/AdministrationUsers';
import AdministrationUserList from './pages/AdministrationUserList';
import AdministrationRoles from './pages/AdministrationRoles';
import AdministrationSystemLogs from './pages/AdministrationSystemLogs';

import AdminDashboard from './pages/AdminDashboard';
import CreateUser from './pages/CreateUser';
import AssignRoles from './pages/AssignRoles';
import AddProject from './pages/AddProject';
import ResetPassword from './pages/ResetPassword';
import Notify from './pages/Notify';
import ExportData from './pages/ExportData';
import UserDashboard from './pages/UserDashboard';
import UserNotifications from './pages/UserNotifications';
import UserReporting from './pages/UserReporting';
import UserCollaboration from './pages/UserCollaboration';

import WorkAttachments from './pages/WorkAttachments';
import UserTimesheets from './pages/UserTimesheets';
import UserExpenses from './pages/UserExpenses';
import TeamChat from './pages/TeamChat';
import AdminLeaveRequests from './pages/AdminLeaveRequests';
import AllRoles from './pages/AllRoles';
import UserList from './pages/UserList';
import AdminList from './pages/AdminList';
import ProjectList from './pages/ProjectList';
import ProjectArchiveDetail from './pages/ProjectArchiveDetail';
import ManagerDashboard from './pages/ManagerDashboard';
import ManagerProjects from './pages/ManagerProjects';
import ManagerTasks from './pages/ManagerTasks';
import ManagerProjectList from './pages/ManagerProjectList';
import ManagerTaskList from './pages/ManagerTaskList';
import ManagerTimesheets from './pages/ManagerTimesheets';
import ManagerChatPage from './pages/ManagerChatPage';
import UserTasks from './pages/UserTasks';

const getAdminSession = () => Boolean(localStorage.getItem('token_lateral'));

const AdministrationRoute = ({ children }) => {
    const isAdmin = localStorage.getItem('token_lateral') && localStorage.getItem('admin_email') === 'admin@gmail.com';
    if (!isAdmin) return <Navigate to="/administration/login" replace />;
    return <Layout>{children}</Layout>;
};

const BackNavigationSecurity = () => {
    const { logout, user } = useAuth();

    useEffect(() => {
        const handleSecurity = () => {
            const hasSession = localStorage.getItem('token') ||
                localStorage.getItem('token_lateral') ||
                localStorage.getItem('user');

            if (hasSession || user) {
                logout();
                window.location.replace('/login');
            }
        };

        window.addEventListener('popstate', handleSecurity);

        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                handleSecurity();
            }
        });

        return () => {
            window.removeEventListener('popstate', handleSecurity);
            window.removeEventListener('pageshow', handleSecurity);
        };
    }, [logout, user]);

    return null;
};

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (!user) return <Navigate to="/login" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;

    return <Layout>{children}</Layout>;
};

function App() {
    return (
        <Router>
            <ThemeLanguageProvider>
                <AuthProvider>
                    <BackNavigationSecurity />
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/administration/login" element={<AdministrationLogin />} />
                        <Route path="/administration" element={
                            <AdministrationRoute>
                                <AdministrationHome />
                            </AdministrationRoute>
                        } />
                        <Route path="/administration/dashboard" element={
                            <AdministrationRoute>
                                <AdministrationHome />
                            </AdministrationRoute>
                        } />
                        <Route path="/administration/users" element={
                            <AdministrationRoute>
                                <AdministrationUsers />
                            </AdministrationRoute>
                        } />
                        <Route path="/administration/manage-users" element={
                            <AdministrationRoute>
                                <AdministrationUserList />
                            </AdministrationRoute>
                        } />
                        <Route path="/administration/roles" element={
                            <AdministrationRoute>
                                <AdministrationRoles />
                            </AdministrationRoute>
                        } />
                        <Route path="/administration/system-logs" element={
                            <AdministrationRoute>
                                <AdministrationSystemLogs />
                            </AdministrationRoute>
                        } />


                        {/* SuperAdmin Routes */}
                        <Route path="/dashboard" element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminDashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/team-chat" element={
                            <ProtectedRoute roles={['admin']}>
                                <TeamChat />
                            </ProtectedRoute>
                        } />
                        <Route path="/admin-leave-requests" element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminLeaveRequests />
                            </ProtectedRoute>
                        } />

                        <Route path="/user-dashboard" element={
                            <ProtectedRoute roles={['user', 'employee', 'hr', 'admin']}>
                                <UserDashboard />
                            </ProtectedRoute>
                        } />

                        <Route path="/user-tasks" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserTasks />
                            </ProtectedRoute>
                        } />
                        <Route path="/tasks" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserTasks />
                            </ProtectedRoute>
                        } />

                        <Route path="/manager-dashboard" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerDashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-projects" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerProjects />
                            </ProtectedRoute>
                        } />
                        <Route path="/projects" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerProjects />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-tasks" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerTasks />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-project-list" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerProjectList />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-project-archive" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerProjectList archiveView />
                            </ProtectedRoute>
                        } />
                        <Route path="/projects-list" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerProjectList />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-task-list" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerTaskList />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-task-archive" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerTaskList archiveView />
                            </ProtectedRoute>
                        } />
                        <Route path="/tasks-list" element={
                            <ProtectedRoute roles={['manager', 'user', 'employee', 'hr']}>
                                <ManagerTaskList />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-timesheets" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerTimesheets />
                            </ProtectedRoute>
                        } />
                        <Route path="/manager-chat" element={
                            <ProtectedRoute roles={['manager']}>
                                <ManagerChatPage />
                            </ProtectedRoute>
                        } />

                        <Route path="/user-notifications" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserNotifications />
                            </ProtectedRoute>
                        } />
                        <Route path="/user-reporting" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserReporting />
                            </ProtectedRoute>
                        } />
                        <Route path="/user-collaboration" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserCollaboration />
                            </ProtectedRoute>
                        } />
                        <Route path="/user-timesheets" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserTimesheets />
                            </ProtectedRoute>
                        } />
                        <Route path="/user-expenses" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr']}>
                                <UserExpenses />
                            </ProtectedRoute>
                        } />
                        <Route path="/work-attachments" element={
                            <ProtectedRoute roles={['user', 'employee', 'manager', 'hr', 'admin']}>
                                <WorkAttachments />
                            </ProtectedRoute>
                        } />


                        {/* SuperAdmin Only Routes */}
                        <Route path="/create-user" element={
                            <ProtectedRoute roles={['admin']}>
                                <CreateUser key="create-user-form" role="user" />
                            </ProtectedRoute>
                        } />
                        <Route path="/create-admin" element={
                            <ProtectedRoute roles={['admin']}>
                                <CreateUser key="create-admin-form" role="admin" />
                            </ProtectedRoute>
                        } />
                        <Route path="/assign-roles" element={
                            <ProtectedRoute roles={['admin']}>
                                <AssignRoles />
                            </ProtectedRoute>
                        } />
                        <Route path="/all-roles" element={
                            <ProtectedRoute roles={['admin']}>
                                <AllRoles />
                            </ProtectedRoute>
                        } />
                        <Route path="/add-project" element={
                            <ProtectedRoute roles={['admin']}>
                                <AddProject />
                            </ProtectedRoute>
                        } />
                        <Route path="/reset-password" element={
                            <ProtectedRoute roles={['admin']}>
                                <ResetPassword />
                            </ProtectedRoute>
                        } />
                        <Route path="/export-timesheets" element={
                            <ProtectedRoute roles={['admin']}>
                                <ExportData type="timesheets" />
                            </ProtectedRoute>
                        } />
                        <Route path="/export-expenses" element={
                            <ProtectedRoute roles={['admin']}>
                                <ExportData type="expenses" />
                            </ProtectedRoute>
                        } />
                        <Route path="/notify" element={
                            <ProtectedRoute roles={['admin', 'manager', 'user', 'employee', 'hr']}>
                                <Notify />
                            </ProtectedRoute>
                        } />
                        <Route path="/notifications" element={
                            <ProtectedRoute roles={['admin', 'manager', 'user', 'employee', 'hr']}>
                                <UserNotifications />
                            </ProtectedRoute>
                        } />


                        <Route path="/users-list" element={
                            <ProtectedRoute roles={['admin']}>
                                <UserList />
                            </ProtectedRoute>
                        } />
                        <Route path="/admins-list" element={
                            <ProtectedRoute roles={['admin']}>
                                <AdminList />
                            </ProtectedRoute>
                        } />
                        <Route path="/projects-list" element={
                            <ProtectedRoute roles={['admin']}>
                                <ProjectList />
                            </ProtectedRoute>
                        } />
                        <Route path="/project-archive/:id" element={
                            <ProtectedRoute roles={['admin']}>
                                <ProjectArchiveDetail />
                            </ProtectedRoute>
                        } />

                        {/* Default Route */}
                        <Route path="/" element={<Navigate to="/login" />} />
                    </Routes>
                </AuthProvider>
            </ThemeLanguageProvider>
        </Router>
    );
}

export default App;
