import { Link } from 'react-router-dom';
import ProblemSolutionCarousel from '../ui/ProblemSolutionCarousel';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';
import Logo from '../ui/Logo';

export default function AuthLayout({ children, title, subtitle }) {
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="min-h-screen grid lg:grid-cols-2 bg-background transition-colors duration-300">
            {/* Left Side - Dark Panel */}
            <div className="hidden lg:flex flex-col justify-between bg-black text-white relative overflow-hidden">
                {/* Dotted Grid Pattern */}
                <div
                    className="absolute inset-0 opacity-30 pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(rgb(255 255 255 / 0.15) 1.5px, transparent 1.5px)',
                        backgroundSize: '32px 32px'
                    }}
                />
                <ProblemSolutionCarousel />

                <div className="z-10 p-12 flex justify-between items-center">
                    <Logo size="md" variant="dark" />

                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full hover:bg-white/10 transition-colors text-white/50 hover:text-white"
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>

                <div className="z-10 p-12" />
            </div>

            {/* Right Side - Form */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-12 bg-background relative">
                <div className="w-full max-w-md space-y-8 bg-card p-8 rounded-2xl border border-border shadow-sm">
                    <div className="text-center">
                        {/* Mobile Logo */}
                        <div className="lg:hidden mb-8">
                            <Logo size="md" />
                        </div>

                        <h2 className="text-3xl font-bold tracking-tight text-foreground">{title}</h2>
                        <p className="mt-2 text-sm text-foreground/40">{subtitle}</p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
