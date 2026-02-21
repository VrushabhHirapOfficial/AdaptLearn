import { useState, useRef, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';
import { BookOpen, Brain, BarChart3, Zap, TrendingUp, Target, RefreshCw, Cpu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const beforeItems = [
      { icon: BookOpen, label: 'Fixed curriculum', opacity: 0.3 },
      { icon: BarChart3, label: 'No progress tracking', opacity: 0.25 },
      { icon: Target, label: 'One-size-fits-all', opacity: 0.3 },
      { icon: RefreshCw, label: 'No spaced repetition', opacity: 0.25 },
];

const afterItems = [
      { icon: Brain, label: 'AI-adapted paths', opacity: 0.8 },
      { icon: TrendingUp, label: 'Real-time analytics', opacity: 0.7 },
      { icon: Cpu, label: 'Personalized pace', opacity: 0.8 },
      { icon: Zap, label: 'Smart revision cycles', opacity: 0.7 },
];

export default function BeforeAfter() {
      const [sliderPos, setSliderPos] = useState(50);
      const containerRef = useRef(null);
      const isDragging = useRef(false);
      const sectionRef = useRef(null);
      const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
      const { theme } = useTheme();
      const isDark = theme === 'dark';

      const handleMove = useCallback((clientX) => {
            if (!containerRef.current || !isDragging.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const x = ((clientX - rect.left) / rect.width) * 100;
            setSliderPos(Math.min(95, Math.max(5, x)));
      }, []);

      const handleMouseDown = () => { isDragging.current = true; };
      const handleMouseUp = () => { isDragging.current = false; };
      const handleMouseMove = (e) => handleMove(e.clientX);
      const handleTouchMove = (e) => handleMove(e.touches[0].clientX);

      return (
            <section id="compare" ref={sectionRef} className="relative py-28 overflow-hidden">
                  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <motion.div
                              initial={{ opacity: 0, y: 20 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.5 }}
                              viewport={{ once: true }}
                              className="text-center mb-16"
                        >
                              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-bold leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    See the difference.
                              </h2>
                              <p className={`text-lg mt-3 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Drag to compare traditional vs adaptive learning.</p>
                        </motion.div>

                        <motion.div
                              initial={{ opacity: 0, y: 30 }}
                              whileInView={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6, delay: 0.2 }}
                              viewport={{ once: true }}
                        >
                              <div
                                    ref={containerRef}
                                    className={`relative rounded-2xl border overflow-hidden h-[400px] md:h-[340px] cursor-col-resize select-none
                                          ${isDark
                                                ? 'border-white/[0.08] bg-white/[0.01]'
                                                : 'border-white/50 bg-white/40 shadow-sm backdrop-blur-md'
                                          }`}
                                    onMouseMove={handleMouseMove}
                                    onMouseUp={handleMouseUp}
                                    onMouseLeave={handleMouseUp}
                                    onTouchMove={handleTouchMove}
                                    onTouchEnd={handleMouseUp}
                              >
                                    {/* BEFORE SIDE (left) */}
                                    <div
                                          className="absolute inset-0 flex flex-col justify-center px-8 md:px-16"
                                          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                                    >
                                          <div className="mb-6">
                                                <span className={`text-[10px] font-bold uppercase tracking-[0.25em] px-3 py-1 rounded-full border
                                                ${isDark ? 'text-white/20 border-white/[0.08]' : 'text-gray-500 border-black/[0.06] bg-white/50'}`}>
                                                      Before
                                                </span>
                                                <h3 className={`text-2xl font-bold mt-4 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Traditional Learning</h3>
                                          </div>
                                          <div className="space-y-4">
                                                {beforeItems.map((item, i) => (
                                                      <div key={i} className="flex items-center gap-3" style={{ opacity: item.opacity }}>
                                                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0
                                                            ${isDark ? 'bg-white/[0.04]' : 'bg-black/[0.03]'}`}>
                                                                  <item.icon className={`w-4 h-4 ${isDark ? 'text-white/40' : 'text-gray-400'}`} />
                                                            </div>
                                                            <span className={`text-sm line-through ${isDark ? 'text-white/30 decoration-white/10' : 'text-gray-500 decoration-gray-300'}`}>{item.label}</span>
                                                      </div>
                                                ))}
                                          </div>
                                          {/* Faded overlay for "broken" feel */}
                                          <div className={`absolute inset-0 bg-gradient-to-r from-transparent pointer-events-none
                                                ${isDark ? 'to-black/30' : 'to-white/30'}`} />
                                    </div>

                                    {/* AFTER SIDE (right) */}
                                    <div
                                          className="absolute inset-0 flex flex-col justify-center items-end px-8 md:px-16"
                                          style={{ clipPath: `inset(0 0 0 ${sliderPos}%)` }}
                                    >
                                          <div className="mb-6 text-right">
                                                <span className={`text-[10px] font-bold uppercase tracking-[0.25em] px-3 py-1 rounded-full border
                                                      ${isDark ? 'text-white/50 border-white/[0.15]' : 'text-indigo-700 border-indigo-100 bg-white/80 shadow-sm'}`}>
                                                      After
                                                </span>
                                                <h3 className={`text-2xl font-bold mt-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>AdaptLearn</h3>
                                          </div>
                                          <div className="space-y-4">
                                                {afterItems.map((item, i) => (
                                                      <div key={i} className="flex items-center gap-3 flex-row-reverse" style={{ opacity: item.opacity }}>
                                                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border
                                                                  ${isDark ? 'bg-white/[0.08] border-white/[0.06]' : 'bg-white border-white/60 shadow-sm text-indigo-600'}`}>
                                                                  <item.icon className={`w-4 h-4 ${isDark ? 'text-white/70' : 'text-gray-700'}`} />
                                                            </div>
                                                            <span className={`text-sm font-medium ${isDark ? 'text-white/60' : 'text-gray-600'}`}>{item.label}</span>
                                                      </div>
                                                ))}
                                          </div>
                                          {/* Glow effect for "premium" feel */}
                                          <div className={`absolute inset-0 bg-gradient-to-l from-transparent pointer-events-none
                                                ${isDark ? 'to-white/[0.02]' : 'to-black/[0.01]'}`} />
                                    </div>

                                    {/* SLIDER HANDLE */}
                                    <div
                                          className="absolute top-0 bottom-0 z-20 cursor-col-resize"
                                          style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
                                          onMouseDown={handleMouseDown}
                                          onTouchStart={handleMouseDown}
                                    >
                                          {/* Vertical line */}
                                          <div className={`absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] ${isDark ? 'bg-white/30' : 'bg-black/20'}`} />
                                          {/* Handle grip */}
                                          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full backdrop-blur-md flex items-center justify-center border
                                                ${isDark ? 'bg-white/10 border-white/20' : 'bg-black/10 border-black/15'}`}>
                                                <div className="flex gap-1">
                                                      <div className={`w-[2px] h-4 rounded-full ${isDark ? 'bg-white/40' : 'bg-black/30'}`} />
                                                      <div className={`w-[2px] h-4 rounded-full ${isDark ? 'bg-white/40' : 'bg-black/30'}`} />
                                                </div>
                                          </div>
                                    </div>
                              </div>
                        </motion.div>
                  </div>
            </section>
      );
}
