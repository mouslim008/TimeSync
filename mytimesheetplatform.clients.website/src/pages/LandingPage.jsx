import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaGithub, FaLinkedin } from 'react-icons/fa';
import { useThemeLanguage } from '../ThemeLanguageContext';
import {
    Clock,
    CheckCircle2,
    ShieldCheck,
    BarChart3,
    ArrowRight,
    Users,
    Briefcase,
    Zap,
    LayoutDashboard,
    Bell,
    FolderKanban,
    Plug,
    BookOpen,
    PlayCircle,
    MessageSquare
} from 'lucide-react';

const LandingPage = () => {
    const navigate = useNavigate();
    const { t } = useThemeLanguage();

    const handleAuthRedirect = () => {
        navigate('/login');
    };

    const fadeInUp = {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.6 }
    };

    return (
        <div className="min-h-screen font-sans text-white selection:bg-white/20 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
            {/* Abstract wave background (CSS decorative elements) */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -right-32 top-20 w-[800px] h-[600px] bg-gradient-to-br from-cyan-500/40 to-blue-600/60 rounded-full blur-3xl transform rotate-12"></div>
                <div className="absolute -right-64 bottom-0 w-[900px] h-[500px] bg-gradient-to-tl from-blue-700/30 to-cyan-500/50 rounded-full blur-3xl"></div>
            </div>

            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-sm">
                <div className="mx-auto px-10 h-24 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-10 h-10 border-2 border-white rounded-xl flex items-center justify-center">
                            <Clock className="text-white w-6 h-6" />
                        </div>
                        <span className="text-2xl font-black tracking-tight text-white">TimeSync</span>
                    </div>

                    <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-white/90">
                        <a href="#features" className="hover:text-white transition-colors">{t('landing.features')}</a>
                        <a href="#roles" className="hover:text-white transition-colors">{t('landing.roles')}</a>
                        <a href="#pricing" className="hover:text-white transition-colors">{t('landing.pricing')}</a>
                        <a href="#resources" className="hover:text-white transition-colors">{t('landing.resources')}</a>
                    </div>

                    <div className="flex items-center space-x-4">
                        <button
                            onClick={handleAuthRedirect}
                            className="bg-white text-blue-900 text-sm font-bold px-8 py-3 rounded-full hover:bg-white/90 transition-all"
                        >
                            {t('landing.login')}
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-40 pb-20 px-10 relative z-10">
                <div className="mx-auto text-left max-w-3xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="inline-flex items-center space-x-2 bg-white/10 text-white text-xs font-bold px-4 py-2 rounded-full mb-8"
                    >
                        <span className="flex h-2 w-2 rounded-full bg-white animate-pulse" />
                        <span>{t('landing.timesheetManagement20')}</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-7xl font-black text-white tracking-tight mb-8 leading-[1.1]"
                    >
                        {t('landing.effortlessTimeTracking')} <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-300">{t('landing.forModernTeams')}</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="max-w-2xl text-lg text-white/80 font-medium mb-12 leading-relaxed"
                    >
                        {t('landing.heroDesc')}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex flex-col sm:flex-row items-start"
                    >
                        <button
                            onClick={handleAuthRedirect}
                            className="px-8 py-4 bg-white text-blue-900 font-bold rounded-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all flex items-center justify-center space-x-2"
                        >
                            <span>{t('landing.startFreeTrial')}</span>
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </motion.div>

                    {/* App Preview Mockup */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="mt-20 relative max-w-5xl mx-auto"
                    >
                        <div className="absolute -inset-4 bg-gradient-to-b from-cyan-400/20 to-transparent rounded-[2.5rem] blur-3xl -z-10 opacity-50" />
                        <div className="bg-white/10 backdrop-blur-sm rounded-[2rem] border border-white/20 overflow-hidden p-4">
                            <div className="bg-white/5 rounded-[1.5rem] border border-white/10 p-8 flex flex-col items-start text-left">
                                <div className="flex items-center space-x-4 mb-8">
                                    <div className="w-12 h-12 bg-white/20 rounded-xl border border-white/30 flex items-center justify-center">
                                        <LayoutDashboard className="text-cyan-400 w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white">Timesheet Overview</h3>
                                        <p className="text-xs text-white/70">Manage your weekly activity</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6 w-full mb-8">
                                    <div className="bg-white/10 p-6 rounded-2xl border border-white/20">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Project Progress</span>
                                            <Zap className="text-cyan-300 w-4 h-4" />
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <div className="w-16 h-16 rounded-full border-4 border-cyan-400 border-r-transparent rotate-45 flex items-center justify-center">
                                                <span className="text-sm font-bold text-white -rotate-45">75%</span>
                                            </div>
                                            <div>
                                                <p className="text-xl font-black text-white">240 Hours</p>
                                                <p className="text-xs text-white/70">Total spent this month</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white/10 p-6 rounded-2xl border border-white/20">
                                        <div className="flex items-center justify-between mb-4">
                                            <span className="text-xs font-bold text-white/60 uppercase tracking-widest">Weekly Activity</span>
                                            <BarChart3 className="text-cyan-400 w-4 h-4" />
                                        </div>
                                        <div className="flex items-end space-x-2 h-16">
                                            <div className="w-full bg-cyan-400/10 rounded-t-lg h-1/2" />
                                            <div className="w-full bg-cyan-400/20 rounded-t-lg h-3/4" />
                                            <div className="w-full bg-cyan-400 rounded-t-lg h-full" />
                                            <div className="w-full bg-cyan-400/40 rounded-t-lg h-2/3" />
                                            <div className="w-full bg-cyan-400/10 rounded-t-lg h-1/3" />
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full bg-white/10 rounded-2xl border border-white/20 overflow-hidden">
                                    <div className="px-6 py-4 border-b border-white/10 flex justify-between items-center">
                                        <span className="text-xs font-bold text-white/80 uppercase tracking-widest">Recent Entries</span>
                                        <ArrowRight className="text-white/40 w-4 h-4" />
                                    </div>
                                    <div className="divide-y divide-white/10">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="px-6 py-4 flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-lg bg-cyan-400/10 flex items-center justify-center text-xs font-bold text-cyan-400">PR</div>
                                                    <span className="text-sm font-medium text-white">Project Apollo</span>
                                                </div>
                                                <span className="text-sm text-white/70">8.0 Hours</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Features - Role Based */}
            <section id="roles" className="py-32 px-10 relative z-10">
                <div className=" mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-white tracking-tight mb-4">{t('landing.tailoredForEveryRole')}</h2>
                        <p className="text-white/80 font-medium max-w-xl mx-auto">{t('landing.tailoredDesc')}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                title: t('landing.forEmployees'),
                                desc: t('landing.forEmployeesDesc'),
                                icon: Users,
                                color: "bg-cyan-500",
                                features: [
                                    t('landing.oneClickTimeEntries'),
                                    t('landing.clearSummaryEarnings'),
                                    t('landing.realTimeStatusTracking')
                                ]
                            },
                            {
                                title: t('landing.forManagers'),
                                desc: t('landing.forManagersDesc'),
                                icon: Briefcase,
                                color: "bg-blue-500",
                                features: [
                                    t('landing.bulkApprovalsRejections'),
                                    t('landing.teamUtilizationInsights'),
                                    t('landing.automatedLateAlerts')
                                ]
                            },
                            {
                                title: t('landing.forAdmins'),
                                desc: t('landing.forAdminsDesc'),
                                icon: ShieldCheck,
                                color: "bg-indigo-500",
                                features: [
                                    t('landing.globalUserManagement'),
                                    t('landing.projectBillingSetup'),
                                    t('landing.companyWideReporting')
                                ]
                            }
                        ].map((role, i) => (
                            <motion.div
                                key={i}
                                {...fadeInUp}
                                className="bg-white/10 backdrop-blur-sm p-10 rounded-[2.5rem] border border-white/20 hover:bg-white/20 transition-all group"
                            >
                                <div className={`w-14 h-14 ${role.color} rounded-2xl flex items-center justify-center shadow-lg mb-8 group-hover:-translate-y-1 transition-transform`}>
                                    <role.icon className="text-white w-7 h-7" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-4">{role.title}</h3>
                                <p className="text-white/70 text-sm font-medium mb-8 leading-relaxed">{role.desc}</p>
                                <div className="space-y-4">
                                    {role.features.map((feat, j) => (
                                        <div key={j} className="flex items-center space-x-3 text-sm font-bold text-white/90">
                                            <CheckCircle2 className={`w-5 h-5 ${role.color.replace('bg-', 'text-')}`} />
                                            <span>{feat}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Functionality Section */}
            <section id="features" className="py-32 px-10 relative z-10">
                <div className="mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-white tracking-tight mb-4">{t('landing.features')}</h2>
                        <p className="text-white/80 font-medium max-w-xl mx-auto">{t('landing.everythingYouNeed')}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                title: t('landing.easyTimeTracking'),
                                desc: t('landing.easyTimeTrackingDesc'),
                                icon: Clock
                            },
                            {
                                title: t('landing.automatedReminders'),
                                desc: t('landing.automatedRemindersDesc'),
                                icon: Bell
                            },
                            {
                                title: t('landing.comprehensiveReporting'),
                                desc: t('landing.comprehensiveReportingDesc'),
                                icon: BarChart3
                            },
                            {
                                title: t('landing.projectManagement'),
                                desc: t('landing.projectManagementDesc'),
                                icon: FolderKanban
                            },
                            {
                                title: t('landing.integrationReady'),
                                desc: t('landing.integrationReadyDesc'),
                                icon: Plug
                            },
                            {
                                title: t('landing.teamCollaboration'),
                                desc: t('landing.teamCollaborationDesc'),
                                icon: MessageSquare
                            }
                        ].map((feature, i) => (
                            <motion.div
                                key={i}
                                {...fadeInUp}
                                className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all"
                            >
                                <feature.icon className="text-cyan-400 w-10 h-10 mb-6" />
                                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                                <p className="text-white/70 font-medium">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-32 px-10 relative z-10">
                <div className="mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-white tracking-tight mb-4">{t('landing.pricing')}</h2>
                        <p className="text-white/80 font-medium max-w-xl mx-auto">{t('landing.simpleTransparentPricing')}</p>
                    </div>
                    <div className="max-w-lg mx-auto">
                        <motion.div
                            {...fadeInUp}
                            className="bg-white/10 backdrop-blur-sm rounded-3xl p-10 text-center border border-white/20"
                        >
                            <div className="inline-flex items-center space-x-2 bg-cyan-400/20 text-cyan-400 text-xs font-bold px-4 py-2 rounded-full mb-8">
                                <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                                <span>{t('landing.limitedTimeOffer')}</span>
                            </div>
                            <h3 className="text-3xl font-black text-white mb-4">{t('landing.freeForever')}</h3>
                            <div className="mb-8">
                                <span className="text-6xl font-black text-white">€0</span>
                                <span className="text-white/70 font-medium ml-2">{t('landing.perMonth')}</span>
                            </div>
                            <p className="text-white/80 font-medium mb-10">{t('landing.freeForeverDesc')}</p>
                            <ul className="space-y-4 mb-10 text-left max-w-xs mx-auto">
                                {[
                                    t('landing.unlimitedUsers'),
                                    t('landing.unlimitedProjects'),
                                    t('landing.unlimitedTimeTracking'),
                                    t('landing.basicReporting'),
                                    t('landing.emailSupport')
                                ].map((item, i) => (
                                    <li key={i} className="flex items-center space-x-3 text-white font-medium">
                                        <CheckCircle2 className="text-cyan-400 w-5 h-5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                            <button
                                onClick={handleAuthRedirect}
                                className="w-full py-4 bg-white text-blue-900 font-bold rounded-full hover:-translate-y-1 transition-all"
                            >
                                {t('landing.getStartedNow')}
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Resources Section */}
            <section id="resources" className="py-32 px-10 relative z-10">
                <div className="mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl font-black text-white tracking-tight mb-4">{t('landing.resources')}</h2>
                        <p className="text-white/80 font-medium max-w-xl mx-auto">{t('landing.helpfulGuides')}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        {[
                            {
                                title: t('landing.gettingStartedGuide'),
                                desc: t('landing.gettingStartedGuideDesc'),
                                icon: BookOpen
                            },
                            {
                                title: t('landing.videoTutorials'),
                                desc: t('landing.videoTutorialsDesc'),
                                icon: PlayCircle
                            }
                        ].map((resource, i) => (
                            <motion.div
                                key={i}
                                {...fadeInUp}
                                className="bg-white/10 backdrop-blur-sm p-10 rounded-2xl border border-white/20 hover:bg-white/20 transition-all flex items-start space-x-6"
                            >
                                <div className="w-14 h-14 bg-cyan-400/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                                    <resource.icon className="text-cyan-400 w-7 h-7" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-white mb-2">{resource.title}</h3>
                                    <p className="text-white/70 font-medium">{resource.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Feature Showcase - Approval */}
            <section className="py-32 px-10 relative z-10 overflow-hidden">
                <div className="mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <motion.div {...fadeInUp}>
                            <span className="text-xs font-bold text-cyan-400 bg-cyan-400/20 px-4 py-2 rounded-full mb-6 inline-block">
                                {t('landing.managerView')}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-8 leading-tight">
                                {t('landing.approveTimesheetsSeconds')}
                            </h2>
                            <p className="text-lg text-white/80 font-medium mb-10 leading-relaxed">
                                {t('landing.managerViewDesc')}
                            </p>
                            <button className="text-white font-black border-b-2 border-cyan-400 pb-1 hover:text-cyan-400 transition-colors">
                                {t('landing.exploreManagerFeatures')}
                            </button>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative"
                        >
                            <div className="absolute -inset-10 bg-cyan-400/10 rounded-full blur-3xl -z-10" />
                            <div className="bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20 p-4 rotate-2">
                                <div className="rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-cyan-500/20 to-blue-600/20 flex items-center justify-center">
                                    <Briefcase className="text-white w-32 h-32 opacity-80" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Feature Showcase - Admin */}
            <section className="py-32 px-10 relative z-10 overflow-hidden">
                <div className="mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="relative order-2 lg:order-1"
                        >
                            <div className="absolute -inset-10 bg-blue-500/10 rounded-full blur-3xl -z-10" />
                            <div className="bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20 p-4 -rotate-2">
                                <div className="rounded-2xl overflow-hidden aspect-video bg-gradient-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center">
                                    <ShieldCheck className="text-white w-32 h-32 opacity-80" />
                                </div>
                            </div>
                        </motion.div>

                        <motion.div {...fadeInUp} className="order-1 lg:order-2">
                            <span className="text-xs font-bold text-blue-400 bg-blue-400/20 px-4 py-2 rounded-full mb-6 inline-block">
                                {t('landing.adminView')}
                            </span>
                            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-8 leading-tight">
                                {t('landing.totalControl')}
                            </h2>
                            <p className="text-lg text-white/80 font-medium mb-10 leading-relaxed">
                                {t('landing.adminViewDesc')}
                            </p>
                            <button className="text-white font-black border-b-2 border-blue-400 pb-1 hover:text-blue-400 transition-colors">
                                {t('landing.exploreAdminFeatures')}
                            </button>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-32 px-10 relative z-10">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="mx-auto bg-white/10 backdrop-blur-sm rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden border border-white/20"
                >
                    <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/20 blur-[120px] rounded-full -mr-48 -mt-48" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full -ml-48 -mb-48" />

                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-8 leading-tight">
                            {t('landing.readyToTransform')} <br className="hidden md:block" /> {t('landing.timeTracking')}
                        </h2>
                        <p className="text-xl text-white/80 font-medium mb-12 max-w-xl mx-auto">
                            {t('landing.joinThousands')}
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center">
                            <button
                                onClick={handleAuthRedirect}
                                className="w-full sm:w-auto px-10 py-5 bg-white text-blue-900 font-black rounded-full hover:-translate-y-1 transition-all"
                            >
                                {t('landing.getStartedNow')}
                            </button>
                        </div>
                    </div>
                </motion.div>
            </section>
{/* Footer */}
<footer className="py-20 px-10 relative z-10 border-t border-white/20">
    <div className="mx-auto">
        <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">

            {/* Logo */}
            <div className="flex items-center space-x-2">
                <div className="w-8 h-8 border-2 border-white rounded-lg flex items-center justify-center">
                    <Clock className="text-white w-5 h-5" />
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                    TimeSync
                </span>
            </div>

            {/* Creator Information */}
            <div className="lg:absolute lg:left-1/2 lg:-translate-x-1/2 text-center">
                <p className="text-white font-semibold mb-2">
                    Created by{" "}
                    <span className="text-cyan-400">
                        MOUSLIM ABDELMOUGHIT
                    </span>
                </p>

                <div className="flex items-center justify-center gap-4 text-sm text-white/80">
                    <a
                        href="https://github.com/mouslim008"
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-cyan-400 transition-colors"
                    >
                        <FaGithub size={20} />
                    </a>

                    <a
                        href="https://linkedin.com/in/abdelmoughit-mouslim-495965235"
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-cyan-400 transition-colors"
                    >
                        <FaLinkedin size={20} />
                    </a>

                    <a
                        href="mailto:moughitmouslim81@gmail.com"
                        className="hover:text-cyan-400 transition-colors"
                    >
                        moughitmouslim81@gmail.com
                    </a>
                </div>
            </div>

            {/* Footer Links */}
            <div className="flex items-center space-x-6 text-sm font-bold text-white/80">
                <span>© 2026 TimeSync</span>
                <a href="#" className="hover:text-white transition-colors">
                    {t('landing.privacy')}
                </a>
                <a href="#" className="hover:text-white transition-colors">
                    {t('landing.terms')}
                </a>
                <a href="#" className="hover:text-white transition-colors">
                    {t('landing.security')}
                </a>
            </div>

        </div>
    </div>
</footer>
        </div>
    );
};

export default LandingPage;
