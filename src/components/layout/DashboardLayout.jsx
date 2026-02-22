import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
      Home, GraduationCap, BookOpen, History, FolderKanban,
      MessageSquare, BarChart3, User, Settings, LogOut,
      Search, Sun, Moon, Menu, X, Flame, ChevronRight, ChevronLeft
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useSearch } from '../../context/SearchContext';
import { useAuth } from '../../context/AuthContext';
import { useDailyVisit } from '../../hooks/useDailyVisit';
import Logo from '../ui/Logo';
import { useAuth } from '../../context/AuthContext';
import { ref, onValue } from 'firebase/database';
import { db } from '../../firebase/config';

const navItems = [
      { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/dashboard' },
      { id: 'courses', label: 'Courses', icon: GraduationCap, path: '/courses' },
      { id: 'my-learning', label: 'My Learning', icon: BookOpen, path: '/my-learning' },
      { id: 'revision', label: 'Revision', icon: History, path: '/revision', badge: '3' },
      { id: 'projects', label: 'Projects', icon: FolderKanban, path: '/projects' },
      { id: 'interview-prep', label: 'Interview Prep', icon: MessageSquare, path: '/interview-prep' },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
      { id: 'profile', label: 'Profile', icon: User, path: '/profile' },
];

export default function DashboardLayout({ children }) {
      const { theme, toggleTheme } = useTheme();
      const { globalSearchQuery, setGlobalSearchQuery } = useSearch();
      const { currentUser } = useAuth();
      const location = useLocation();
      const [sidebarOpen, setSidebarOpen] = useState(false);

      // Record a visit entry for today's date in Firebase (once per day)
      useDailyVisit(currentUser);

      const userInitial = (currentUser?.displayName || currentUser?.email || 'U').charAt(0).toUpperCase();
      const [isCollapsed, setIsCollapsed] = useState(() => {
            const saved = localStorage.getItem('sidebarCollapsed');
            return saved ? JSON.parse(saved) : false;
      });

      const { currentUser } = useAuth();
      const [revisionBadge, setRevisionBadge] = useState(0);

      useEffect(() => {
            if (!currentUser) return;
            const unsub = onValue(ref(db, `users/${currentUser.uid}/courses`), (snap) => {
                  if (snap.exists()) {
                        const count = Object.values(snap.val()).filter(c => c.revisionMetadata?.needsRevision).length;
                        setRevisionBadge(count);
                  } else {
                        setRevisionBadge(0);
                  }
            });
            return () => unsub();
      }, [currentUser]);

      const toggleCollapse = () => {
            setIsCollapsed(prev => {
                  const newState = !prev;
                  localStorage.setItem('sidebarCollapsed', JSON.stringify(newState));
                  return newState;
            });
      };

      const isActive = (path) => location.pathname === path;

      const SidebarContent = ({ isMobile = false }) => {
            const collapsed = !isMobile && isCollapsed;
            return (
                  <>
                        <div className={`p-6 pb-2 flex items-center ${collapsed ? 'justify-center px-0' : 'justify-between'}`}>
                              <div className="flex-shrink-0 transition-opacity duration-300 -ml-[22px]">
                                    <Logo size="md" iconOnly={collapsed} />
                              </div>
                        </div>

                        <nav className={`flex-1 ${collapsed ? 'px-2' : 'px-3'} py-4 space-y-1 overflow-y-auto no-scrollbar overflow-x-hidden`}>
                              {navItems.map((item) => {
                                    const badgeText = item.id === 'revision' ? (revisionBadge > 0 ? revisionBadge : null) : item.badge;
                                    return (
                                          <Link
                                                key={item.id}
                                                to={item.path}
                                                onClick={() => isMobile && setSidebarOpen(false)}
                                                title={collapsed ? item.label : undefined}
                                                className={`w-full flex items-center ${collapsed ? 'justify-center p-3' : 'justify-between px-4 py-3'} rounded-xl transition-all duration-200 group relative ${isActive(item.path)
                                                      ? 'bg-foreground text-background font-semibold'
                                                      : 'text-foreground/50 hover:bg-foreground/[0.05] hover:text-foreground'
                                                      }`}
                                          >
                                                <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3 min-w-0'}`}>
                                                      <item.icon size={20} className="shrink-0" />
                                                      {!collapsed && <span className="font-medium text-sm truncate transition-opacity">{item.label}</span>}
                                                </div>
                                                {!collapsed && badgeText && (
                                                      <span className={`shrink-0 text-[10px] px-2 py-0.5 rounded-full font-bold ml-2 ${isActive(item.path) ? 'bg-background/20 text-background' : 'bg-foreground/10 text-foreground/60'
                                                            }`}>
                                                            {badgeText}
                                                      </span>
                                                )}
                                          </Link>
                                    )
                              })}
                        </nav>

                        <div className={`p-4 space-y-3 border-t border-border ${collapsed ? 'px-2' : ''}`}>
                              {!collapsed && (
                                    <div className="bg-foreground/[0.03] border border-foreground/[0.06] rounded-2xl p-4 transition-opacity duration-300">
                                          <div className="flex items-center justify-between mb-2">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/40">Daily Streak</span>
                                                <Flame className="text-foreground/40" size={16} />
                                          </div>
                                          <div className="flex items-center gap-2">
                                                <span className="text-2xl font-bold">12</span>
                                                <span className="text-sm text-foreground/40">Days</span>
                                          </div>
                                          <div className="mt-3 h-1.5 w-full bg-foreground/[0.06] rounded-full overflow-hidden">
                                                <div className="h-full bg-foreground/30 w-[60%] rounded-full" />
                                          </div>
                                    </div>
                              )}

                              <Link to="/profile" title={collapsed ? "Settings" : undefined} onClick={() => isMobile && setSidebarOpen(false)} className={`w-full flex items-center ${collapsed ? 'justify-center' : 'gap-3 px-4'} py-2.5 text-foreground/40 hover:text-foreground transition-all duration-300 text-sm font-medium rounded-xl hover:bg-foreground/[0.05]`}>
                                    <Settings size={18} className="shrink-0" />
                                    {!collapsed && <span>Settings</span>}
                              </Link>
                              <Link to="/" title={collapsed ? "Logout" : undefined} onClick={() => isMobile && setSidebarOpen(false)} className={`w-full flex items-center ${collapsed ? 'justify-center' : 'gap-3 px-4'} py-2.5 text-foreground/30 hover:text-foreground transition-all duration-300 text-sm font-medium rounded-xl hover:bg-foreground/[0.03]`}>
                                    <LogOut size={18} className="shrink-0" />
                                    {!collapsed && <span>Logout</span>}
                              </Link>
                        </div>
                  </>
            );
      };

      return (
            <div className="min-h-screen bg-background text-foreground flex transition-colors duration-300">
                  {/* Background Grid */}
                  <div
                        className="fixed inset-0 opacity-[0.04] dark:opacity-[0.06] pointer-events-none"
                        style={{
                              backgroundImage: theme === 'dark'
                                    ? 'radial-gradient(rgb(255 255 255 / 0.3) 1px, transparent 1px)'
                                    : 'radial-gradient(rgb(0 0 0 / 0.2) 1px, transparent 1px)',
                              backgroundSize: '24px 24px',
                        }}
                  />

                  {/* Desktop Sidebar (Fixed) */}
                  <aside className={`hidden lg:flex flex-col sticky top-0 h-screen bg-card/80 backdrop-blur-xl border-r border-border shrink-0 transition-all duration-300 z-50 ${isCollapsed ? 'w-[88px]' : 'w-[280px]'}`}>
                        <SidebarContent isMobile={false} />

                        {/* Collapse Toggle Button */}
                        <button
                              onClick={toggleCollapse}
                              className="absolute -right-3 top-8 w-6 h-6 bg-background border border-border rounded-full flex items-center justify-center text-foreground/50 hover:text-foreground hover:bg-foreground/[0.05] transition-colors z-[60] shadow-sm cursor-pointer"
                        >
                              {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                        </button>
                  </aside>

                  {/* Mobile Sidebar Overlay */}
                  <AnimatePresence>
                        {sidebarOpen && (
                              <>
                                    <motion.div
                                          initial={{ opacity: 0 }}
                                          animate={{ opacity: 1 }}
                                          exit={{ opacity: 0 }}
                                          onClick={() => setSidebarOpen(false)}
                                          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                                    />
                                    <motion.aside
                                          initial={{ x: -300 }}
                                          animate={{ x: 0 }}
                                          exit={{ x: -300 }}
                                          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                          className="fixed left-0 top-0 bottom-0 w-[280px] bg-card border-r border-border z-50 flex flex-col lg:hidden"
                                    >
                                          <div className="absolute top-4 right-4 z-50">
                                                <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-xl hover:bg-foreground/[0.05] transition-colors bg-background/50 backdrop-blur-md">
                                                      <X size={20} />
                                                </button>
                                          </div>
                                          <SidebarContent isMobile={true} />
                                    </motion.aside>
                              </>
                        )}
                  </AnimatePresence>

                  {/* Main Content Area */}
                  <div className="flex-1 flex flex-col min-w-0 z-10 transition-all duration-300">
                        {/* Top Navbar */}
                        <header className="h-16 border-b border-border bg-background/70 backdrop-blur-xl px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
                              <div className="flex items-center gap-4">
                                    <button
                                          onClick={() => setSidebarOpen(true)}
                                          className="p-2 rounded-xl hover:bg-foreground/[0.05] transition-colors lg:hidden"
                                    >
                                          <Menu size={22} />
                                    </button>
                                    <div className="lg:hidden tracking-tighter shrink-0 flex items-center">
                                          <Logo size="sm" />
                                    </div>
                              </div>

                              <div className="hidden md:block flex-1 max-w-xl mx-4 lg:mx-8">
                                    <div className="relative">
                                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" size={18} />
                                          <input
                                                type="text"
                                                placeholder="Search courses, concepts, or topics..."
                                                value={globalSearchQuery}
                                                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                                                className="w-full bg-foreground/[0.03] border border-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-foreground/10 outline-none transition-all"
                                          />
                                    </div>
                              </div>

                              <div className="flex items-center gap-3">
                                    <button
                                          onClick={toggleTheme}
                                          className="p-2.5 rounded-xl hover:bg-foreground/[0.05] transition-colors text-foreground/40 hover:text-foreground border border-border"
                                    >
                                          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                                    </button>
                                    <Link to="/profile" className="p-1 rounded-xl hover:bg-foreground/[0.05] transition-colors border border-border">
                                          <div className="w-8 h-8 rounded-lg bg-foreground text-background flex items-center justify-center text-xs font-bold">
                                                {userInitial}
                                          </div>
                                    </Link>
                              </div>
                        </header>

                        {/* Page Content */}
                        <main className="flex-1 p-4 lg:p-8 max-w-[1600px] mx-auto w-full">
                              {children}
                        </main>
                  </div>
            </div>
      );
}
