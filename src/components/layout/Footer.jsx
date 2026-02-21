import { Github, Twitter, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../ui/Logo';
import { useTheme } from '../../context/ThemeContext';

export default function Footer() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <footer className={`relative border-t pt-16 pb-8 transition-colors duration-300
            ${isDark ? 'border-white/[0.06]' : 'border-black/[0.08]'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
                    <div className="col-span-1 md:col-span-1">
                        <div className="mb-4">
                            <Logo size="sm" variant={isDark ? 'dark' : 'light'} />
                        </div>
                        <p className={`text-sm ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                            Personalized learning powered by cognitive science and adaptive algorithms.
                        </p>
                    </div>

                    <div>
                        <h4 className={`font-semibold mb-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Platform</h4>
                        <ul className={`space-y-2.5 text-sm ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                            <li><a href="#features" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Features</a></li>
                            <li><a href="#how-it-works" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>How it Works</a></li>
                            <li><a href="#compare" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Compare</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className={`font-semibold mb-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Resources</h4>
                        <ul className={`space-y-2.5 text-sm ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                            <li><a href="#" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Blog</a></li>
                            <li><a href="#" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Community</a></li>
                            <li><a href="#" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Help Center</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className={`font-semibold mb-4 text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>Legal</h4>
                        <ul className={`space-y-2.5 text-sm ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                            <li><Link to="/privacy" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Privacy Policy</Link></li>
                            <li><Link to="/terms" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-gray-800'}`}>Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className={`flex flex-col md:flex-row justify-between items-center pt-8 border-t
                    ${isDark ? 'border-white/[0.06]' : 'border-black/[0.08]'}`}>
                    <p className={`text-sm mb-4 md:mb-0 ${isDark ? 'text-white/20' : 'text-gray-300'}`}>
                        © {new Date().getFullYear()} AdaptLearn. All rights reserved.
                    </p>
                    <div className="flex space-x-5">
                        <a href="#" className={`transition-colors ${isDark ? 'text-white/20 hover:text-white/60' : 'text-gray-300 hover:text-gray-500'}`}><Github className="w-4 h-4" /></a>
                        <a href="#" className={`transition-colors ${isDark ? 'text-white/20 hover:text-white/60' : 'text-gray-300 hover:text-gray-500'}`}><Twitter className="w-4 h-4" /></a>
                        <a href="#" className={`transition-colors ${isDark ? 'text-white/20 hover:text-white/60' : 'text-gray-300 hover:text-gray-500'}`}><Linkedin className="w-4 h-4" /></a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
