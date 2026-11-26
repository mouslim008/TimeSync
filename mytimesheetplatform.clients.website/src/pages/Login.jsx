import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';
import apiLateral from '../apiLateral';
import { useThemeLanguage } from '../ThemeLanguageContext';

const Login = () => {
    const navigate = useNavigate();
    const { t } = useThemeLanguage();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Strict restriction: admin@gmail.com cannot use this portal
        if (username.toLowerCase() === 'admin@gmail.com') {
            setError(t('login.adminMustUseAdminPortal'));
            return;
        }

        try {
            let response = null;
            let authClient = api;
            const loginBody = {
                languageCode: 'en',
                callingChannelCode: 'Web',
                callerId: username,
                email: username,
                password: password
            };

            try {
                response = await api.post('/Auth/login', loginBody);
            } catch (err) {
                if (err.response) {
                    throw err;
                }

                authClient = apiLateral;
                response = await apiLateral.post('/Auth/login', loginBody);
            }

            const data = response.data;

            if (data.isSuccess === false || data.IsSuccess === false) {
                setError(data.warningMessage || data.WarningMessage || t('login.loginFailed'));
                return;
            }

            const token = data.accessToken || data.AccessToken || data.token;

            // Decodes standard JWT tokens
            const parseJwt = (jwtToken) => {
                try {
                    const base64Url = jwtToken.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
                        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                    }).join(''));
                    return JSON.parse(jsonPayload);
                } catch (e) {
                    return null;
                }
            };

            const decoded = parseJwt(token);
            let decodedUser = null;
            if (decoded) {
                let role = decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || decoded['role'] || 'employee';
                if (Array.isArray(role)) {
                    role = role[0];
                }
                decodedUser = {
                    id: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier'] || decoded['nameid'],
                    name: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/name'] || decoded['unique_name'] || username,
                    email: decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/email'] || decoded['email'],
                    role: role.toLowerCase()
                };
            }

            let profileData = decodedUser || { name: username, role: 'employee' };
            try {
                const profileRes = await authClient.get('/User/me');
                const profile = profileRes.data;
                if (profile && profile.IsSuccess !== false) {
                    let roleFromProfile = 'employee';
                    if (profile.Roles && profile.Roles.length > 0) {
                        roleFromProfile = profile.Roles[0].Name || 'employee';
                    }
                    profileData = {
                        id: profile.Id ?? profile.id ?? decodedUser?.id,
                        name: `${profile.FirstName ?? profile.firstName ?? ''} ${profile.LastName ?? profile.lastName ?? ''}`.trim() || decodedUser?.name || username,
                        email: profile.Email ?? profile.email ?? decodedUser?.email,
                        firstName: profile.FirstName ?? profile.firstName,
                        lastName: profile.LastName ?? profile.lastName,
                        role: roleFromProfile,
                        roles: profile.Roles ?? profile.roles ?? [],
                        profileImage: profile.ProfileImage ?? profile.profileImage
                    };
                }
            } catch (e) {
                console.error("Login: Error fetching user profile from frontal service", e);
            }

            login(profileData, token);
        } catch (err) {
            if (!err.response) {
                setError(t('login.cannotConnectToServer'));
                return;
            }
            const msg = err.response?.data?.warningMessage || err.response?.data?.WarningMessage || err.response?.data?.message || t('login.loginFailed');
            setError(msg);
        }
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
            {/* Left side - Hero */}
            <div className="hidden lg:flex lg:w-1/2 relative z-10 overflow-hidden">
                {/* Abstract wave background elements - kept within left half */}
                <div className="absolute -right-10 top-20 w-[600px] h-[500px] bg-gradient-to-br from-cyan-500/40 to-blue-600/60 rounded-full blur-3xl transform rotate-12"></div>
                <div className="absolute -right-20 bottom-0 w-[700px] h-[400px] bg-gradient-to-tl from-blue-700/30 to-cyan-500/50 rounded-full blur-3xl"></div>
                {/* Content */}
                <div className="relative z-10 p-12 flex flex-col justify-between w-full">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold text-white">TimeSync</span>
                    </div>

                    {/* Large Centered Logo to Fill Empty Space */}
                    <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                        <div className="flex items-center space-x-6">
                            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center border border-white/30">
                                <Clock className="w-14 h-14 text-white" />
                            </div>
                        </div>
                        <div className="flex flex-col items-center space-y-2">
                            <span className="text-6xl font-bold text-white">TimeSync</span>
                            <p className="text-slate-300 text-lg">{t('login.simplifyYourTimesheets')}</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div className="space-y-6">
                            <p className="text-3xl text-white leading-relaxed">
                                {t('login.testimonial')}
                            </p>
                            <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                                    SJ
                                </div>
                                <div>
                                    <p className="text-white font-semibold">Sarah Jenkins</p>
                                    <p className="text-slate-300 text-sm">{t('login.testimonialAuthor')}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side - Login form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-12 bg-slate-50 relative z-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-200"
                >
                    <div className="space-y-8">
                        <div className="text-left">
                            <h1 className="text-3xl font-bold text-slate-900">{t('login.welcomeBack')}</h1>
                            <p className="text-slate-500 mt-2">{t('login.logInToContinue')}</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">{t('login.workEmail')}</label>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="sarah@company.com"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">{t('login.password')}</label>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            {error && (
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-red-500 text-sm font-medium text-center"
                                >
                                    {error}
                                </motion.p>
                            )}

                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                type="submit"
                                className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-sm"
                            >
                                <span>{t('login.logIn')}</span>
                            </motion.button>

                            <div className="text-center">
                                <p className="text-slate-500 text-sm">
                                    {t('login.needHelpLoggingIn')}{' '}
                                    <a href="mailto:moughitmouslim81@gmail.com" className="text-blue-600 hover:text-blue-700 font-medium">
                                        {t('login.contactSupport')}
                                    </a>
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => navigate('/')}
                                className="w-full py-3 px-4 border border-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-50 transition-colors"
                            >
                                {t('login.backToHome')}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
