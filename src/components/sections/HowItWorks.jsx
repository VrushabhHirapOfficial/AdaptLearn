import { motion } from 'framer-motion';
import { BookOpen, BarChart3, RefreshCw, Rocket } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const steps = [
    { icon: BookOpen, label: 'Learn', description: 'Engage with adaptive content tailored to your pace.' },
    { icon: BarChart3, label: 'Analyze', description: 'AI tracks your patterns, strengths, and weak spots.' },
    { icon: RefreshCw, label: 'Adapt', description: 'Content difficulty and revision timing auto-adjust.' },
    { icon: Rocket, label: 'Apply', description: 'Build real projects and ace interviews with confidence.' },
];

export default function HowItWorks() {
    const { theme } = useTheme();
    const isDark = theme === 'dark';

    return (
        <section id="how-it-works" className="relative py-28 overflow-hidden">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    viewport={{ once: true }}
                    className="text-center mb-20"
                >
                    <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        How It Works
                    </h2>
                </motion.div>

                {/* Desktop horizontal timeline */}
                <div className="hidden md:block relative">
                    <div className={`absolute top-[36px] left-0 right-0 h-[2px] ${isDark ? 'bg-white/[0.06]' : 'bg-black/[0.06]'}`}>
                        <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: '100%' }}
                            transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
                            viewport={{ once: true }}
                            className={`h-full ${isDark
                                ? 'bg-gradient-to-r from-white/50 via-white to-white/50'
                                : 'bg-gradient-to-r from-gray-400/50 via-gray-600 to-gray-400/50'
                                }`}
                        />
                    </div>

                    <div className="grid grid-cols-4 gap-8">
                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.2 + index * 0.15 }}
                                viewport={{ once: true }}
                                className="flex flex-col items-center text-center"
                            >
                                <div className={`relative z-10 w-[72px] h-[72px] rounded-full border-2 flex items-center justify-center mb-6
                                    ${isDark ? 'bg-black border-white/10' : 'bg-white/80 border-white/50 shadow-sm'}`}>
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center
                                        ${isDark ? 'bg-white/[0.05]' : 'bg-indigo-50/50'}`}>
                                        <step.icon className={`w-6 h-6 ${isDark ? 'text-white/70' : 'text-gray-600'}`} />
                                    </div>
                                </div>
                                <span className={`text-[10px] font-bold uppercase tracking-[0.2em] mb-2 ${isDark ? 'text-white/40' : 'text-gray-500'}`}>
                                    Step {index + 1}
                                </span>
                                <h3 className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>{step.label}</h3>
                                <p className={`text-sm leading-relaxed max-w-[200px] ${isDark ? 'text-white/30' : 'text-gray-600'}`}>{step.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Mobile vertical timeline */}
                <div className="md:hidden space-y-10 relative">
                    <div className={`absolute left-6 top-0 bottom-0 w-[2px] ${isDark ? 'bg-white/[0.06]' : 'bg-black/[0.06]'}`} />
                    {steps.map((step, index) => (
                        <motion.div key={index} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: index * 0.1 }} viewport={{ once: true }} className="flex gap-5 items-start relative">
                            <div className={`relative z-10 w-12 h-12 shrink-0 rounded-full border-2 flex items-center justify-center
                                ${isDark ? 'bg-black border-white/10' : 'bg-white border-black/10'}`}>
                                <step.icon className={`w-5 h-5 ${isDark ? 'text-white/70' : 'text-gray-600'}`} />
                            </div>
                            <div>
                                <span className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDark ? 'text-white/40' : 'text-gray-400'}`}>Step {index + 1}</span>
                                <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{step.label}</h3>
                                <p className={`text-sm mt-1 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>{step.description}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
