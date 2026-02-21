import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const CODE_LINES = [
      { text: 'def train_model(data, epochs=50):', type: 'def' },
      { text: '    model = NeuralNetwork(layers=[128, 64, 32])', type: 'code' },
      { text: '    optimizer = AdaptiveOptimizer(lr=0.001)', type: 'code' },
      { text: '', type: 'blank' },
      { text: '    for epoch in range(epochs):', type: 'loop' },
      { text: '        loss = model.forward(data.batch())', type: 'code' },
      { text: '        model.backward(loss)', type: 'code' },
      { text: '        optimizer.step()', type: 'code' },
      { text: '', type: 'blank' },
      { text: '        if epoch % 10 == 0:', type: 'cond' },
      { text: '            accuracy = evaluate(model, data.test)', type: 'code' },
      { text: '            adapt_difficulty(accuracy)', type: 'highlight' },
      { text: '', type: 'blank' },
      { text: '    return model.state_dict()', type: 'return' },
];

const AI_INSIGHTS = [
      { label: 'Difficulty', value: 'Intermediate → Advanced', icon: '↑' },
      { label: 'Comprehension', value: '87%', icon: '◉' },
      { label: 'Retention Score', value: '92%', icon: '◈' },
      { label: 'Next Review', value: '2 days', icon: '◷' },
      { label: 'Weak Spot', value: 'Backpropagation', icon: '⚡' },
];

export default function CodeEditorDemo() {
      const [visibleLines, setVisibleLines] = useState(0);
      const [activeInsight, setActiveInsight] = useState(0);
      const [isTyping, setIsTyping] = useState(true);
      const [isInView, setIsInView] = useState(false);
      const [hasPlayed, setHasPlayed] = useState(false);
      const containerRef = useRef(null);

      // IntersectionObserver — only animate when visible
      useEffect(() => {
            const el = containerRef.current;
            if (!el) return;
            const observer = new IntersectionObserver(
                  ([entry]) => setIsInView(entry.isIntersecting),
                  { threshold: 0.1 }
            );
            observer.observe(el);
            return () => observer.disconnect();
      }, []);

      const { theme } = useTheme(); // Hook obtained from top-level import
      const isDark = theme === 'dark';

      // Typing effect — only when in view, single playthrough
      useEffect(() => {
            if (!isInView || hasPlayed) return;

            if (visibleLines < CODE_LINES.length) {
                  const timer = setTimeout(() => {
                        setVisibleLines(prev => prev + 1);
                  }, 300 + Math.random() * 200);
                  return () => clearTimeout(timer);
            } else {
                  setIsTyping(false);
                  setHasPlayed(true);
            }
      }, [visibleLines, isInView, hasPlayed]);

      // Insight rotation — only when in view
      useEffect(() => {
            if (!isInView) return;
            const interval = setInterval(() => {
                  setActiveInsight(prev => (prev + 1) % AI_INSIGHTS.length);
            }, 2000);
            return () => clearInterval(interval);
      }, [isInView]);

      const getLineColor = (type) => {
            if (!isDark) {
                  // Light Mode Syntax Highlighting
                  switch (type) {
                        case 'def': return 'text-purple-700 font-semibold';
                        case 'loop': return 'text-pink-600 font-semibold';
                        case 'cond': return 'text-pink-600 font-semibold';
                        case 'highlight': return 'text-blue-700 font-bold bg-blue-50/50 rounded px-1 -mx-1';
                        case 'return': return 'text-purple-700';
                        case 'code': return 'text-gray-800';
                        default: return 'text-gray-500';
                  }
            }
            // Dark Mode Syntax Highlighting (Mac-like Vivid)
            switch (type) {
                  case 'def': return 'text-purple-400';
                  case 'loop': return 'text-pink-400';
                  case 'cond': return 'text-pink-400';
                  case 'highlight': return 'text-white font-bold bg-white/10 rounded px-1 -mx-1';
                  case 'return': return 'text-purple-400';
                  case 'code': return 'text-blue-200'; // Light blue for general code
                  default: return 'text-gray-400';
            }
      };

      return (
            <div ref={containerRef} className="w-full max-w-4xl mx-auto">
                  <div className={`rounded-2xl overflow-hidden transition-all duration-500
                        ${isDark
                              ? 'border border-white/[0.08] bg-white/[0.02] backdrop-blur-sm'
                              : 'border border-black/[0.06] bg-white shadow-2xl shadow-black/[0.08]'
                        }`}>
                        {/* Tab bar */}
                        <div className={`flex items-center gap-2 px-4 py-3 border-b
                            ${isDark ? 'border-white/[0.06] bg-white/[0.02]' : 'border-black/[0.05] bg-gray-50/80'}`}>
                              <div className="flex gap-1.5">
                                    {/* Mac Traffic Lights - Always Colored */}
                                    <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                                    <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                                    <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                              </div>
                              <span className={`ml-3 text-xs font-mono transition-colors ${isDark ? 'text-white/30' : 'text-gray-400'}`}>adaptive_engine.py</span>
                              <div className="ml-auto flex items-center gap-2">
                                    {isTyping && (
                                          <motion.div
                                                animate={{ opacity: [0.3, 1, 0.3] }}
                                                transition={{ duration: 1, repeat: Infinity }}
                                                className={`text-[10px] font-mono ${isDark ? 'text-white/40' : 'text-blue-600/70'}`}
                                          >
                                                AI analyzing...
                                          </motion.div>
                                    )}
                              </div>
                        </div>

                        <div className="flex">
                              {/* Code area */}
                              <div className="flex-1 p-5 font-mono text-sm overflow-hidden min-h-[340px]">
                                    {CODE_LINES.slice(0, visibleLines).map((line, i) => (
                                          <motion.div
                                                key={i}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ duration: 0.2 }}
                                                className={`flex items-center leading-7 ${getLineColor(line.type)}`}
                                          >
                                                <span className={`w-8 text-right mr-4 text-xs select-none ${isDark ? 'text-white/15' : 'text-gray-300'}`}>
                                                      {i + 1}
                                                </span>
                                                <span className={line.type === 'highlight' ? 'relative' : ''}>
                                                      {line.text}
                                                      {line.type === 'highlight' && (
                                                            <motion.span
                                                                  initial={{ width: 0 }}
                                                                  animate={{ width: '100%' }}
                                                                  transition={{ duration: 0.5, delay: 0.3 }}
                                                                  className={`absolute bottom-0 left-0 h-[1px] ${isDark ? 'bg-white/30' : 'bg-blue-500/30'}`}
                                                            />
                                                      )}
                                                </span>
                                          </motion.div>
                                    ))}
                                    {isTyping && visibleLines < CODE_LINES.length && (
                                          <div className="flex items-center leading-7">
                                                <span className={`w-8 text-right mr-4 text-xs ${isDark ? 'text-white/15' : 'text-gray-300'}`}>
                                                      {visibleLines + 1}
                                                </span>
                                                <motion.span
                                                      animate={{ opacity: [0, 1, 0] }}
                                                      transition={{ duration: 0.8, repeat: Infinity }}
                                                      className={`w-2 h-4 inline-block ${isDark ? 'bg-white/50' : 'bg-black/40'}`}
                                                />
                                          </div>
                                    )}
                              </div>

                              {/* AI Sidebar */}
                              <div className={`w-52 border-l p-4 hidden md:block transition-colors
                                    ${isDark ? 'border-white/[0.06]' : 'border-black/[0.05] bg-gray-50/50'}`}>
                                    <div className={`text-[10px] uppercase tracking-[0.2em] mb-4 font-medium ${isDark ? 'text-white/30' : 'text-gray-400'}`}>
                                          AI Analysis
                                    </div>
                                    <div className="space-y-4">
                                          {AI_INSIGHTS.map((insight, i) => (
                                                <motion.div
                                                      key={i}
                                                      animate={{
                                                            opacity: i === activeInsight ? 1 : 0.4,
                                                      }}
                                                      transition={{ duration: 0.5 }}
                                                      className="transition-all duration-300"
                                                >
                                                      <div className="flex items-center gap-2 mb-1">
                                                            <span className={`text-xs ${isDark ? 'text-white/40' : 'text-gray-500'}`}>{insight.icon}</span>
                                                            <span className={`text-[10px] uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-gray-500'}`}>{insight.label}</span>
                                                      </div>
                                                      <div className={`text-sm font-medium pl-5 ${isDark ? 'text-white/70' : 'text-gray-800'}`}>
                                                            {insight.value}
                                                      </div>
                                                      {i === activeInsight && (
                                                            <motion.div
                                                                  layoutId="insight-indicator"
                                                                  className={`h-[1px] mt-2 ${isDark ? 'bg-white/20' : 'bg-black/10'}`}
                                                                  initial={false}
                                                                  transition={{ duration: 0.3 }}
                                                            />
                                                      )}
                                                </motion.div>
                                          ))}
                                    </div>

                                    {/* Live progress bar */}
                                    <div className={`mt-6 pt-4 border-t ${isDark ? 'border-white/[0.06]' : 'border-black/[0.06]'}`}>
                                          <div className={`text-[10px] mb-2 uppercase tracking-wider ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Mastery</div>
                                          <div className={`h-1 rounded-full overflow-hidden ${isDark ? 'bg-white/[0.06]' : 'bg-gray-200'}`}>
                                                <motion.div
                                                      initial={{ width: '20%' }}
                                                      animate={{ width: isTyping ? `${Math.min(20 + visibleLines * 5, 87)}%` : '87%' }}
                                                      transition={{ duration: 0.5 }}
                                                      className={`h-full rounded-full ${isDark ? 'bg-white/30' : 'bg-blue-500/60'}`}
                                                />
                                          </div>
                                          <div className={`text-[10px] mt-1 ${isDark ? 'text-white/20' : 'text-gray-400'}`}>
                                                {isTyping ? `${Math.min(20 + visibleLines * 5, 87)}%` : '87%'}
                                          </div>
                                    </div>
                              </div>
                        </div>
                  </div>
            </div>
      );
}
