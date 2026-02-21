import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const slides = [
    {
        id: 1,
        title: "Cognitive Challenges",
        problem: "Different speeds, memory decay & unknown patterns.",
        solution: "Personalized paths & Spaced repetition AI.",
        color: "from-blue-600 to-indigo-600",
        illustration: (isSolution) => (
            <svg viewBox="0 0 400 300" className="w-full h-full">
                {/* Brain/Memory Illustration */}
                <motion.path
                    d="M200 50 Q250 50 280 100 Q310 150 280 200 Q250 250 200 250 Q150 250 120 200 Q90 150 120 100 Q150 50 200 50"
                    fill="none"
                    stroke={isSolution ? "#60A5FA" : "#334155"}
                    strokeWidth="4"
                    strokeDasharray="10 5"
                    animate={{ strokeDashoffset: [0, -30] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <motion.circle
                    cx="200" cy="150" r={isSolution ? 60 : 40}
                    fill={isSolution ? "rgba(59, 130, 246, 0.2)" : "rgba(51, 65, 85, 0.2)"}
                    animate={{ scale: isSolution ? [1, 1.1, 1] : 1 }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
                {/* Solution Sparkles */}
                {isSolution && (
                    <g>
                        <motion.circle cx="280" cy="80" r="4" fill="#F59E0B" animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} />
                        <motion.circle cx="120" cy="220" r="4" fill="#F59E0B" animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }} />
                    </g>
                )}
            </svg>
        )
    },
    {
        id: 2,
        title: "Behavioral Challenges",
        problem: "Passive consumption & low engagement.",
        solution: "Active learning & gamified focus streaks.",
        color: "from-emerald-600 to-teal-600",
        illustration: (isSolution) => (
            <svg viewBox="0 0 400 300" className="w-full h-full">
                {/* Screen/Engagement Illustration */}
                <rect x="100" y="80" width="200" height="140" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                <motion.rect
                    x="120" y="100" width="160" height="10" rx="5" fill="#334155"
                    animate={{ width: isSolution ? [40, 160] : 40 }}
                    transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }}
                />
                <motion.circle
                    cx="200" cy="160" r={isSolution ? 30 : 20}
                    fill={isSolution ? "#10B981" : "#475569"}
                    animate={{ rotate: isSolution ? 360 : 0 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                />
                {isSolution && (
                    <motion.path
                        d="M180 160 L195 175 L225 145"
                        stroke="white"
                        strokeWidth="4"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                    />
                )}
            </svg>
        )
    },
    {
        id: 3,
        title: "Career Clarity",
        problem: "No clear path after course completion.",
        solution: "Structured roadmap & project guidance.",
        color: "from-purple-600 to-pink-600",
        illustration: (isSolution) => (
            <svg viewBox="0 0 400 300" className="w-full h-full">
                {/* Roadmap Illustration */}
                <path d="M50 250 L150 200 L250 220 L350 150" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" />
                {isSolution && (
                    <motion.path
                        d="M50 250 L150 200 L250 220 L350 150"
                        stroke="#EC4899"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                )}
                <circle cx="50" cy="250" r="10" fill="#334155" />
                <motion.circle cx="350" cy="150" r="10" fill={isSolution ? "#EC4899" : "#334155"} animate={{ scale: isSolution ? [1, 1.5, 1] : 1 }} transition={{ repeat: Infinity, duration: 1 }} />
            </svg>
        )
    },
    {
        id: 4,
        title: "Skill Application",
        problem: "Weak performance in viva & interviews.",
        solution: "Mock interviews & deep conceptual clarity.",
        color: "from-amber-600 to-orange-600",
        illustration: (isSolution) => (
            <svg viewBox="0 0 400 300" className="w-full h-full">
                {/* Interview/Chat Illustration */}
                <rect x="80" y="100" width="100" height="60" rx="10" fill="#1E40AF" opacity="0.6" />
                <rect x="220" y="140" width="100" height="60" rx="10" fill={isSolution ? "#F59E0B" : "#334155"} />
                {isSolution && (
                    <motion.g animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                        <circle cx="270" cy="170" r="15" fill="white" opacity="0.2" />
                        <path d="M260 170 L268 178 L282 162" stroke="white" strokeWidth="3" fill="none" />
                    </motion.g>
                )}
            </svg>
        )
    },
    {
        id: 5,
        title: "Content Relevance",
        problem: "Time wasted on outdated topics.",
        solution: "Industry-aligned & prioritized content.",
        color: "from-cyan-600 to-blue-600",
        illustration: (isSolution) => (
            <svg viewBox="0 0 400 300" className="w-full h-full">
                {/* Feed/Content Illustration */}
                <rect x="120" y="50" width="160" height="200" rx="4" fill="#1E293B" stroke="#334155" strokeWidth="2" />
                <motion.g animate={{ y: isSolution ? [-20, 0] : 0 }} transition={{ duration: 0.5, repeat: isSolution ? Infinity : 0, repeatDelay: 2 }}>
                    <rect x="140" y="70" width="120" height="30" rx="2" fill={isSolution ? "#06B6D4" : "#334155"} opacity="0.6" />
                    <rect x="140" y="110" width="120" height="30" rx="2" fill="#334155" />
                    <rect x="140" y="150" width="120" height="30" rx="2" fill={isSolution ? "#22D3EE" : "#334155"} opacity="0.6" />
                </motion.g>
            </svg>
        )
    }
];

import { useTheme } from '../../context/ThemeContext';

export default function ProblemSolutionCarousel() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isSolution, setIsSolution] = useState(false);
    const { theme } = useTheme();

    useEffect(() => {
        const slideTimer = setInterval(() => {
            setIsSolution(false);
            setTimeout(() => {
                setIsSolution(true);
            }, 3000); // Switch to solution after 3s

            setTimeout(() => {
                setCurrentSlide((prev) => (prev + 1) % slides.length);
            }, 6000); // Change slide after 6s
        }, 6000);

        // Initial solution toggle
        setTimeout(() => setIsSolution(true), 3000);

        return () => clearInterval(slideTimer);
    }, []);

    const slide = slides[currentSlide];

    return (
        <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-transparent overflow-hidden">
            {/* Background Glow */}
            <motion.div
                key={slide.id + (isSolution ? "-sol" : "-prob")}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.05 }}
                className={`absolute inset-0 bg-gradient-to-br ${slide.color} blur-[120px] transition-colors duration-1000`}
            />

            <div className="relative z-10 w-full max-w-xl px-12 space-y-12">
                {/* Illustration Container */}
                <div className="h-64 flex items-center justify-center">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={slide.id + isSolution}
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.1, y: -20 }}
                            transition={{ duration: 0.5 }}
                            className="w-full h-full"
                        >
                            {slide.illustration(isSolution)}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Text Area */}
                <div className="text-center space-y-6">
                    <motion.div
                        key={slide.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-block px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold tracking-wider uppercase text-zinc-300"
                    >
                        {slide.title}
                    </motion.div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={slide.id + isSolution}
                            initial={{ opacity: 0, x: isSolution ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: isSolution ? -20 : 20 }}
                            transition={{ duration: 0.5 }}
                            className="space-y-4"
                        >
                            <h3 className={`text-3xl font-bold tracking-tight ${isSolution ? 'text-blue-400' : 'text-zinc-100'}`}>
                                {isSolution ? "The Solution" : "The Problem"}
                            </h3>
                            <p className="text-lg text-zinc-300 leading-relaxed font-light">
                                {isSolution ? slide.solution : slide.problem}
                            </p>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Controls / Progress */}
                <div className="flex justify-center items-center gap-3 pt-4">
                    {slides.map((_, idx) => (
                        <motion.div
                            key={idx}
                            className={`h-1 rounded-full transition-all duration-500 ${idx === currentSlide ? 'w-8 bg-blue-500' : 'w-2 bg-zinc-800'
                                }`}
                        />
                    ))}
                </div>
            </div>

            {/* Texture Overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none mix-blend-overlay"></div>
        </div>
    );
}
