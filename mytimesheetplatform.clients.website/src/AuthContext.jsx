import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSessionSeconds, setActiveSessionSeconds] = useState(0);
    const timerRef = useRef(null);
    const navigate = useNavigate();

    const normalizeUser = (rawUser) => {
        if (!rawUser) return null;
        let role = (rawUser.role ?? rawUser.Role ?? '').toLowerCase();
        if (role === 'administrator') role = 'admin';
        return {
            id: rawUser.id ?? rawUser.Id,
            name: rawUser.name ?? rawUser.Name,
            email: rawUser.email ?? rawUser.Email,
            firstName: rawUser.firstName ?? rawUser.FirstName,
            lastName: rawUser.lastName ?? rawUser.LastName,
            username: rawUser.username ?? rawUser.Username,
            role: role,
            roles: rawUser.roles ?? rawUser.Roles ?? [],
            profileImage: rawUser.profileImage ?? rawUser.ProfileImage
        };
    };

    const clearTimer = useCallback(() => {  
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const startTimer = useCallback(() => {
        let startTime = localStorage.getItem('sessionStartTime');
        if (!startTime) {
            startTime = Date.now().toString();
            localStorage.setItem('sessionStartTime', startTime);
            setActiveSessionSeconds(0);
        } else {
            const elapsedSeconds = Math.floor((Date.now() - parseInt(startTime, 10)) / 1000);
            setActiveSessionSeconds(elapsedSeconds);
        }

        if (!timerRef.current) {
            timerRef.current = setInterval(() => {
                const storedTime = localStorage.getItem('sessionStartTime');
                if (storedTime) {
                    const elapsed = Math.floor((Date.now() - parseInt(storedTime, 10)) / 1000);
                    setActiveSessionSeconds(elapsed);
                }
            }, 1000);
        }
    }, []);

    const stopTimer = useCallback(() => {
        clearTimer();
        localStorage.removeItem('sessionStartTime');
        setActiveSessionSeconds(0);
    }, [clearTimer]);

    const login = useCallback((userData, token, shouldNavigate = true, skipTimerReset = false) => {
        const normalizedUser = normalizeUser(userData);
        
        // Only reset timer on fresh login, not when updating user profile
        if (!skipTimerReset) {
            stopTimer();
            const newStartTime = Date.now().toString();
            localStorage.setItem('sessionStartTime', newStartTime);
            setActiveSessionSeconds(0);
        }
        
        setUser(normalizedUser);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(normalizedUser));
        
        const activeSessions = JSON.parse(localStorage.getItem('activeSessions') || '[]');
        const existingSessionIndex = activeSessions.findIndex(s => s.email === normalizedUser.email);
        const newSession = {
            id: normalizedUser.id,
            name: normalizedUser.name || `${normalizedUser.firstName} ${normalizedUser.lastName}`.trim(),
            email: normalizedUser.email,
            role: normalizedUser.role,
            loginTime: new Date().toISOString()
        };
        
        if (existingSessionIndex !== -1) {
            activeSessions[existingSessionIndex] = newSession;
        } else {
            activeSessions.push(newSession);
        }
        localStorage.setItem('activeSessions', JSON.stringify(activeSessions));
        
        const systemLogs = JSON.parse(localStorage.getItem('systemLogs') || '[]');
        systemLogs.unshift({
            id: Date.now(),
            message: `${newSession.name} (${newSession.email}) logged in`,
            timestamp: new Date().toISOString(),
            userName: newSession.name,
            userEmail: newSession.email,
            userRole: newSession.role
        });
        localStorage.setItem('systemLogs', JSON.stringify(systemLogs));
        
        if (shouldNavigate) {
            if (normalizedUser.role === 'admin') {
                localStorage.setItem('token_lateral', token);
                localStorage.setItem('admin_session', 'true');
                navigate('/dashboard');
            } else if (normalizedUser.role === 'manager') {
                navigate('/manager-dashboard');
            } else {
                navigate('/user-dashboard');
            }
        }
    }, [stopTimer, navigate]);

    const logout = useCallback(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const currentUser = JSON.parse(storedUser);
            const activeSessions = JSON.parse(localStorage.getItem('activeSessions') || '[]');
            const updatedSessions = activeSessions.filter(s => s.email !== currentUser.email);
            localStorage.setItem('activeSessions', JSON.stringify(updatedSessions));
        }
        
        stopTimer();
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('token_lateral');
        localStorage.removeItem('admin_session');
        navigate('/login', { replace: true });
    }, [stopTimer, navigate]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const normalizedUser = normalizeUser(JSON.parse(storedUser));
            setUser(normalizedUser);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        if (loading) return;

        if (user) {
            startTimer();
        } else {
            stopTimer();
        }

        return () => {
            clearTimer();
        };
    }, [user, loading, startTimer, stopTimer, clearTimer]);

    return (
        <AuthContext.Provider value={{ user, login, logout, loading, activeSessionSeconds }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
