import { motion } from 'framer-motion';
import { Zap, RefreshCw, FolderKanban, MessageSquare } from 'lucide-react';
import TiltCard from '../interactive/TiltCard';
import { useTheme } from '../../context/ThemeContext';

const features = [
    {
        icon: Zap,
        title: 'Adaptive Learning Engine',
        description: 'AI continuously adjusts difficulty, pacing, and content based on your unique cognitive patterns.',
    },
    {
        icon: RefreshCw,
        title: 'Smart Revision System',
        description: 'Spaced repetition powered by forgetting curves ensures you retain everything long-term.',
    },
    {
        icon: FolderKanban,
        title: 'Real-World Projects',
        description: 'Apply what you learn through guided projects with milestones, feedback, and portfolio integration.',
    },
    {
        icon: MessageSquare,
        title: 'Interview Simulation',
        description: 'Practice with AI mock interviews that adapt to your target role, experience, and skill gaps.',
    },
];

export default function Features() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <section id="features" className="relative py-28 overflow-hidden">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="text-center mb-16"
                >
                    <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold leading-tight ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>
                        An adaptive system built for
                        <br />
                        <span className={isDark ? 'text-white/40' : 'text-[#6B6B75]'}>how you actually learn.</span>
                    </h2>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <TiltCard
                                intensity={8}
                                className={`rounded-2xl p-8 backdrop-blur-sm transition-all duration-500 h-full border
                                    ${isDark
                                        ? 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.15] hover:bg-white/[0.04]'
                                        : 'bg-white border-transparent shadow-md shadow-black/5 hover:shadow-xl hover:shadow-black/10'
                                    }`}
                            >
                                <div className="relative z-10">
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5
                                        ${isDark ? 'bg-white/[0.05]' : 'bg-[#F1F1F1]'}`}>
                                        <feature.icon className={`w-6 h-6 ${isDark ? 'text-white/60' : 'text-[#3A3A45]'}`} />
                                    </div>
                                    <h3 className={`text-lg font-bold mb-3 ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>{feature.title}</h3>
                                    <p className={`text-sm leading-relaxed ${isDark ? 'text-white/30' : 'text-[#6B6B75]'}`}>{feature.description}</p>
                                </div>
                            </TiltCard>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
