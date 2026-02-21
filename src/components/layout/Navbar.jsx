import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import Logo from '../ui/Logo';
import MagneticButton from '../interactive/MagneticButton';
import { useTheme } from '../../context/ThemeContext';

const navLinks = [
    { label: 'Compare', href: '#compare' },
    { label: 'Features', href: '#features' },
    { label: 'Skills', href: '#skills' },
    { label: 'How it Works', href: '#how-it-works' },
];

const sectionIds = navLinks.map((l) => l.href.slice(1));

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('');
    const { theme, toggleThemeWithAnimation } = useTheme();
    const toggleBtnRef = useRef(null);

    const isDark = theme === 'dark';

    // ── Scroll detection ──
    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // ── Active section detection ──
    useEffect(() => {
        const observers = [];
        sectionIds.forEach((id) => {
            const el = document.getElementById(id);
            if (!el) return;
            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) setActiveSection(id);
                },
                { threshold: 0.35, rootMargin: '-80px 0px -40% 0px' }
            );
            observer.observe(el);
            observers.push(observer);
        });
        return () => observers.forEach((o) => o.disconnect());
    }, []);

    // ── Smooth scroll handler ──
    const handleNavClick = useCallback((e, href) => {
        e.preventDefault();
        const id = href.slice(1);
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setIsOpen(false);
    }, []);

    // ── Theme toggle ──
    const handleThemeToggle = useCallback(() => {
        if (toggleBtnRef.current) {
            const rect = toggleBtnRef.current.getBoundingClientRect();
            toggleThemeWithAnimation(rect);
        }
    }, [toggleThemeWithAnimation]);

    return (
        <nav
            className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
            style={{ padding: '10px 16px 0' }}
        >
            <div
                className={`
                    max-w-6xl mx-auto rounded-2xl transition-all duration-300
                    border backdrop-blur-2xl
                    ${isDark
                        ? isScrolled
                            ? 'bg-white/[0.07] border-white/[0.12] shadow-lg shadow-black/30'
                            : 'bg-white/[0.04] border-white/[0.06] shadow-md shadow-black/10'
                        : isScrolled
                            ? 'bg-white/70 border-[#1E1E24]/[0.08] shadow-lg shadow-[#1E1E24]/[0.05]'
                            : 'bg-white/50 border-[#1E1E24]/[0.05] shadow-sm shadow-[#1E1E24]/[0.02]'
                    }
                `}
                style={{
                    backdropFilter: isScrolled ? 'blur(30px) saturate(1.4)' : 'blur(20px) saturate(1.2)',
                    WebkitBackdropFilter: isScrolled ? 'blur(30px) saturate(1.4)' : 'blur(20px) saturate(1.2)',
                }}
            >
                {/* Subtle top gradient shine */}
                <div
                    className="absolute inset-x-0 top-0 h-[1px] rounded-t-2xl pointer-events-none"
                    style={{
                        background: isDark
                            ? 'linear-gradient(90deg, transparent 10%, rgba(255,255,255,0.08) 50%, transparent 90%)'
                            : 'linear-gradient(90deg, transparent 10%, rgba(0,0,0,0.04) 50%, transparent 90%)',
                    }}
                />

                <div className="px-5 sm:px-6">
                    <div className="flex justify-between items-center h-14">
                        {/* ── Left: Logo ── */}
                        <MagneticButton strength={0.2}>
                            <Logo size="md" variant={isDark ? 'dark' : 'light'} />
                        </MagneticButton>

                        {/* ── Center: Nav links ── */}
                        <div className="hidden md:flex items-center gap-1">
                            {navLinks.map((link) => {
                                const isActive = activeSection === link.href.slice(1);
                                return (
                                    <a
                                        key={link.label}
                                        href={link.href}
                                        onClick={(e) => handleNavClick(e, link.href)}
                                        className={`group relative px-4 py-2 text-[13px] font-medium transition-all duration-300
                                            ${isActive
                                                ? isDark ? 'text-white' : 'text-[#1E1E24]'
                                                : isDark ? 'text-white/50 hover:text-white/90' : 'text-[#6B6B75] hover:text-[#1E1E24]'
                                            }`}
                                    >
                                        {link.label}
                                        {/* Underline — active or hover */}
                                        <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 h-[1.5px] rounded-full transition-all duration-300 ease-out
                                            ${isDark ? 'bg-white/60' : 'bg-gray-800/60'}
                                            ${isActive ? 'w-3/5' : 'w-0 group-hover:w-3/5'}`}
                                        />
                                    </a>
                                );
                            })}
                        </div>

                        {/* ── Right: Theme toggle + Auth ── */}
                        <div className="hidden md:flex items-center gap-2">
                            {/* Theme toggle button */}
                            <button
                                ref={toggleBtnRef}
                                onClick={handleThemeToggle}
                                className={`group relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300
                                    ${isDark
                                        ? 'bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08]'
                                        : 'bg-black/[0.04] hover:bg-black/[0.08] border border-black/[0.06]'
                                    }`}
                                style={{
                                    backdropFilter: 'blur(12px)',
                                    WebkitBackdropFilter: 'blur(12px)',
                                }}
                                aria-label="Toggle theme"
                            >
                                <div className="relative w-4 h-4">
                                    {/* Sun icon */}
                                    <Sun
                                        className={`w-4 h-4 absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                            ${isDark
                                                ? 'opacity-100 rotate-0 scale-100'
                                                : 'opacity-0 -rotate-180 scale-50'
                                            }
                                            ${isDark ? 'text-amber-300/80' : 'text-amber-500'}`}
                                    />
                                    {/* Moon icon */}
                                    <Moon
                                        className={`w-4 h-4 absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]
                                            ${isDark
                                                ? 'opacity-0 rotate-180 scale-50'
                                                : 'opacity-100 rotate-0 scale-100'
                                            }
                                            ${isDark ? 'text-blue-300' : 'text-indigo-400'}`}
                                    />
                                </div>
                                {/* Hover glow */}
                                <div className={`absolute inset-0 rounded-full transition-opacity duration-300 opacity-0 group-hover:opacity-100
                                    ${isDark
                                        ? 'shadow-[0_0_12px_rgba(255,200,50,0.15)]'
                                        : 'shadow-[0_0_12px_rgba(99,102,241,0.15)]'
                                    }`}
                                />
                            </button>

                            <div className={`w-px h-5 mx-1 ${isDark ? 'bg-white/[0.08]' : 'bg-black/[0.06]'}`} />

                            <Link
                                to="/login"
                                className={`text-[13px] font-medium transition-all duration-300 px-3 py-2
                                    ${isDark ? 'text-white/40 hover:text-white/80' : 'text-gray-400 hover:text-gray-700'}`}
                            >
                                Login
                            </Link>
                            <MagneticButton strength={0.35}>
                                <Link
                                    to="/signup"
                                    className={`group relative text-[13px] font-semibold px-5 py-2 rounded-xl transition-all duration-300 hover:scale-[1.04] active:scale-[0.97] overflow-hidden
                                        ${isDark ? 'bg-white text-black' : 'bg-gray-900 text-white'}`}
                                >
                                    <span className="relative z-10">Get Started</span>
                                    <div className={`absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300
                                        ${isDark
                                            ? 'bg-gradient-to-r from-violet-400/0 via-violet-400/20 to-blue-400/0'
                                            : 'bg-gradient-to-r from-violet-500/0 via-violet-500/15 to-blue-500/0'
                                        }`}
                                    />
                                </Link>
                            </MagneticButton>
                        </div>

                        {/* ── Mobile: toggle + hamburger ── */}
                        <div className="flex md:hidden items-center gap-2">
                            <button
                                ref={!toggleBtnRef.current ? toggleBtnRef : undefined}
                                onClick={handleThemeToggle}
                                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300
                                    ${isDark
                                        ? 'bg-white/[0.06] border border-white/[0.08]'
                                        : 'bg-black/[0.04] border border-black/[0.06]'
                                    }`}
                                aria-label="Toggle theme"
                            >
                                <div className="relative w-3.5 h-3.5">
                                    <Sun className={`w-3.5 h-3.5 absolute inset-0 transition-all duration-500 ${isDark ? 'opacity-100 rotate-0 scale-100 text-amber-300/80' : 'opacity-0 -rotate-180 scale-50 text-amber-500'}`} />
                                    <Moon className={`w-3.5 h-3.5 absolute inset-0 transition-all duration-500 ${isDark ? 'opacity-0 rotate-180 scale-50 text-blue-300' : 'opacity-100 rotate-0 scale-100 text-indigo-400'}`} />
                                </div>
                            </button>
                            <button
                                onClick={() => setIsOpen(!isOpen)}
                                className={`p-2 rounded-lg transition-colors ${isDark ? 'text-white/50 hover:text-white hover:bg-white/[0.05]' : 'text-gray-400 hover:text-gray-700 hover:bg-black/[0.04]'}`}
                            >
                                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Mobile menu ── */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className={`md:hidden mt-2 max-w-6xl mx-auto rounded-2xl border backdrop-blur-2xl shadow-xl overflow-hidden
                            ${isDark
                                ? 'border-white/[0.08] bg-black/80 shadow-black/40'
                                : 'border-black/[0.06] bg-white/80 shadow-lg shadow-black/[0.05]'
                            }`}
                        style={{
                            backdropFilter: 'blur(30px) saturate(1.4)',
                            WebkitBackdropFilter: 'blur(30px) saturate(1.4)',
                        }}
                    >
                        <div className="px-4 pt-3 pb-4 space-y-1">
                            {navLinks.map((link) => {
                                const isActive = activeSection === link.href.slice(1);
                                return (
                                    <a
                                        key={link.label}
                                        href={link.href}
                                        onClick={(e) => handleNavClick(e, link.href)}
                                        className={`block px-4 py-2.5 rounded-xl text-sm transition-all duration-200
                                            ${isActive
                                                ? isDark ? 'text-white bg-white/[0.08]' : 'text-gray-900 bg-black/[0.05]'
                                                : isDark ? 'text-white/50 hover:text-white hover:bg-white/[0.06]' : 'text-gray-500 hover:text-gray-800 hover:bg-black/[0.04]'
                                            }`}
                                    >
                                        {link.label}
                                    </a>
                                );
                            })}
                            <div className={`pt-3 mt-2 space-y-2 border-t ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
                                <Link
                                    to="/login"
                                    onClick={() => setIsOpen(false)}
                                    className={`block px-4 py-2.5 rounded-xl text-sm transition-all
                                        ${isDark ? 'text-white/50 hover:text-white hover:bg-white/[0.06]' : 'text-gray-500 hover:text-gray-800 hover:bg-black/[0.04]'}`}
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    onClick={() => setIsOpen(false)}
                                    className={`block px-4 py-2.5 rounded-xl text-sm text-center font-semibold transition-all
                                        ${isDark ? 'text-black bg-white hover:bg-white/90' : 'text-white bg-gray-900 hover:bg-gray-800'}`}
                                >
                                    Get Started
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
