import { motion } from 'framer-motion';
import { MonitorX, BrainCog, Compass } from 'lucide-react';
import TiltCard from '../interactive/TiltCard';
import { useTheme } from '../../context/ThemeContext';

const problems = [
      {
            icon: MonitorX,
            title: 'Passive consumption',
            description: 'Watching hours of tutorials without active engagement leads to an illusion of knowledge.',
      },
      {
            icon: BrainCog,
            title: 'No retention strategy',
            description: 'Without spaced repetition and testing, 80% of what you learn is forgotten within a week.',
      },
      {
            icon: Compass,
            title: 'No career direction',
            description: 'Scattered learning with no roadmap leaves you skilled on paper but lost in practice.',
      },
];

export default function ProblemSection() {
      const { theme } = useTheme();
      const isDark = theme === 'dark';

      return (
            <section className="relative py-28 overflow-hidden">
                  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.5 }}
                              viewport={{ once: true }}
                              className="text-center mb-16"
                        >
                              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold leading-tight ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>
                                    Traditional learning is static.
                              </h2>
                              <p className={`text-2xl sm:text-3xl md:text-4xl font-bold mt-2 ${isDark ? 'text-white/30' : 'text-[#6B6B75]'}`}>
                                    Your growth isn't.
                              </p>
                        </motion.div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              {problems.map((problem, index) => (
                                    <motion.div
                                          key={index}
                                          initial={{ opacity: 0, y: 25 }}
                                          whileInView={{ opacity: 1, y: 0 }}
                                          transition={{ duration: 0.5, delay: index * 0.12 }}
                                          viewport={{ once: true }}
                                    >
                                          <TiltCard className={`rounded-2xl p-8 backdrop-blur-sm transition-all duration-500 h-full border
                                                ${isDark
                                                      ? 'bg-white/[0.02] border-white/[0.06] hover:border-white/[0.15] hover:bg-white/[0.04]'
                                                      : 'bg-white border-transparent shadow-md shadow-black/5 hover:shadow-xl hover:shadow-black/10'
                                                }`}>
                                                <div className="relative z-10">
                                                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-colors
                                                            ${isDark ? 'bg-white/[0.05] group-hover:bg-white/[0.08]' : 'bg-[#F1F1F1] group-hover:bg-gray-100'}`}>
                                                            <problem.icon className={`w-6 h-6 ${isDark ? 'text-white/60' : 'text-[#3A3A45]'}`} />
                                                      </div>
                                                      <h3 className={`text-lg font-bold mb-3 ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>{problem.title}</h3>
                                                      <p className={`text-sm leading-relaxed ${isDark ? 'text-white/30' : 'text-[#6B6B75]'}`}>{problem.description}</p>
                                                </div>
                                          </TiltCard>
                                    </motion.div>
                              ))}
                        </div>
                  </div>
            </section>
      );
}
