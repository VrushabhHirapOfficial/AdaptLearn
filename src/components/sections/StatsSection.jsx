import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const stats = [
      { value: 10000, suffix: '+', label: 'Active Learners' },
      { value: 95, suffix: '%', label: 'Retention Rate' },
      { value: 50, suffix: '+', label: 'AI-Adapted Courses' },
      { value: 4.9, suffix: '★', label: 'Average Rating', isDecimal: true },
];

function AnimatedCounter({ value, suffix, isDecimal = false, shouldAnimate }) {
      const [count, setCount] = useState(0);

      useEffect(() => {
            if (!shouldAnimate) return;

            let start = 0;
            const duration = 2000;
            const stepTime = 16;
            const totalSteps = duration / stepTime;
            const increment = value / totalSteps;
            let current = 0;

            const timer = setInterval(() => {
                  current += increment;
                  if (current >= value) {
                        setCount(value);
                        clearInterval(timer);
                  } else {
                        setCount(current);
                  }
            }, stepTime);

            return () => clearInterval(timer);
      }, [shouldAnimate, value]);

      const display = isDecimal
            ? count.toFixed(1)
            : Math.floor(count).toLocaleString();

      return (
            <span className="tabular-nums font-mono">
                  {display}{suffix}
            </span>
      );
}

export default function StatsSection() {
      const ref = useRef(null);
      const isInView = useInView(ref, { once: true, margin: '-100px' });
      const { theme } = useTheme();
      const isDark = theme === 'dark';

      return (
            <section ref={ref} className="relative py-20 overflow-hidden">
                  {/* Subtle divider lines */}
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent to-transparent ${isDark ? 'via-white/[0.08]' : 'via-black/[0.06]'}`} />
                  <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[1px] bg-gradient-to-r from-transparent to-transparent ${isDark ? 'via-white/[0.08]' : 'via-black/[0.06]'}`} />

                  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
                              {stats.map((stat, i) => (
                                    <motion.div
                                          key={i}
                                          initial={{ opacity: 0, y: 20 }}
                                          whileInView={{ opacity: 1, y: 0 }}
                                          transition={{ duration: 0.5, delay: i * 0.1 }}
                                          viewport={{ once: true }}
                                          className="text-center"
                                    >
                                          <div className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-2 tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                <AnimatedCounter
                                                      value={stat.value}
                                                      suffix={stat.suffix}
                                                      isDecimal={stat.isDecimal}
                                                      shouldAnimate={isInView}
                                                />
                                          </div>
                                          <div className={`text-xs sm:text-sm uppercase tracking-[0.15em] font-medium ${isDark ? 'text-white/30' : 'text-gray-500'}`}>
                                                {stat.label}
                                          </div>
                                    </motion.div>
                              ))}
                        </div>
                  </div>
            </section>
      );
}
