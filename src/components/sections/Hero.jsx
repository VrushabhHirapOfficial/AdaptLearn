import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import AIBackground from '../interactive/AIBackground';
import CodeEditorDemo from '../interactive/CodeEditorDemo';
import TextScramble from '../interactive/TextScramble';
import MagneticButton from '../interactive/MagneticButton';
import { useTheme } from '../../context/ThemeContext';

export default function Hero() {
    const heroRef = useRef(null);
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <section id="hero" ref={heroRef} className="relative min-h-screen overflow-hidden">
            {/* AI Interactive Background — particles, cursor glow, keywords, neural lines */}
            <AIBackground containerRef={heroRef} />

            {/* Hero Content */}
            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-32 pb-16">
                {/* Tag */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className={`inline-flex items-center gap-2 backdrop-blur-md text-sm font-medium px-5 py-2.5 rounded-full mb-10 border
                        ${isDark
                            ? 'bg-white/[0.04] text-white/50 border-white/[0.08]'
                            : 'bg-white/80 text-[#3A3A45] border-[#1E1E24]/10 shadow-sm'
                        }`}
                >
                    <Sparkles size={14} className={isDark ? 'text-white/40' : 'text-amber-500/80'} />
                    AI-Powered Learning Engine
                </motion.div>

                {/* Headline with TextScramble */}
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6">
                    <TextScramble
                        text="Learn at the speed"
                        className={`${isDark ? 'text-white' : 'text-[#1E1E24]'} block`}
                        delay={300}
                        speed={25}
                    />
                    <TextScramble
                        text="AI is growing."
                        className={`${isDark ? 'text-white/40' : 'text-[#3A3A45]'} block`}
                        delay={900}
                        speed={25}
                    />
                </h1>

                {/* Second line */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 1.5 }}
                    className={`text-lg md:text-xl mb-5 font-medium ${isDark ? 'text-white/30' : 'text-[#3A3A45]'}`}
                >
                    Your potential shouldn't grow slower than technology.
                </motion.p>

                {/* Subtext */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 1.7 }}
                    className={`max-w-2xl mx-auto text-sm md:text-base mb-12 leading-relaxed ${isDark ? 'text-white/20' : 'text-[#6B6B75]'}`}
                >
                    Personalized learning paths, adaptive quizzes, smart revision cycles,
                    and real-world project guidance — all powered by AI.
                </motion.p>

                {/* CTAs with Magnetic effect */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 1.9 }}
                    className="flex flex-col sm:flex-row justify-center gap-4 mb-20"
                >
                    <MagneticButton strength={0.4}>
                        <Link
                            to="/signup"
                            className={`group relative inline-flex items-center px-8 py-4 rounded-xl font-semibold text-base transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]
                                ${isDark ? 'bg-white text-black' : 'bg-[#1E1E24] text-white shadow-lg shadow-[#1E1E24]/20'}`}
                        >
                            Start Learning
                            <div className={`absolute inset-0 rounded-xl blur-xl opacity-15 group-hover:opacity-30 transition-opacity duration-300 -z-10
                                ${isDark ? 'bg-white' : 'bg-[#1E1E24]'}`} />
                        </Link>
                    </MagneticButton>
                    <MagneticButton strength={0.3}>
                        <a
                            href="#how-it-works"
                            className={`inline-flex items-center px-8 py-4 rounded-xl font-semibold text-base border transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] backdrop-blur-sm
                                ${isDark
                                    ? 'bg-white/[0.04] text-white/60 border-white/[0.08] hover:bg-white/[0.06] hover:border-white/[0.15] hover:text-white'
                                    : 'bg-[#F1F1F1] text-[#3A3A45] border-[#1E1E24]/10 hover:bg-white hover:border-[#1E1E24]/20 hover:text-[#1E1E24] shadow-sm'
                                }`}
                        >
                            See How It Works
                        </a>
                    </MagneticButton>
                </motion.div>
            </div>

            {/* Interactive Code Editor Demo */}
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 2.1 }}
                className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20"
            >
                <CodeEditorDemo />
            </motion.div>
        </section>
    );
}
