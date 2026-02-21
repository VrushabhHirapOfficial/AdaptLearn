import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import AIBackground from '../interactive/AIBackground';
import {
      Cpu,
      Database,
      Globe,
      Layers,
      Lock,
      Server,
      Workflow,
      Code,
      Brain,
      Cloud,
      Layout,
      Terminal
} from 'lucide-react';

// ─── Data ───
const SKILL_CATEGORIES = [
      {
            id: 'ai-engineering',
            name: 'AI Engineering',
            icon: <Brain className="w-4 h-4" />,
            instructor: {
                  name: "Dr. Aris Thorne",
                  role: "Lead AI Researcher",
                  image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=400",
                  bio: "Ex-DeepMind researcher specializing in LLMs and reinforcement learning.",
                  students: "42k+"
            },
            skills: [
                  { id: 'llm-ops', title: 'LLM Ops', level: 'Advanced', desc: 'Deploy & fine-tune large language models.', color: 'from-purple-500 to-indigo-600' },
                  { id: 'rag', title: 'RAG Systems', level: 'Intermediate', desc: 'Build context-aware AI applications.', color: 'from-blue-500 to-cyan-500' },
                  { id: 'agents', title: 'AI Agents', level: 'Advanced', desc: 'Autonomous multi-agent workflows.', featured: true, color: 'from-emerald-500 to-teal-500' },
                  { id: 'prompt', title: 'Prompt Eng.', level: 'Beginner', desc: 'Optimize inputs for maximum model performance.', color: 'from-orange-500 to-amber-500' },
            ]
      },
      {
            id: 'full-stack',
            name: 'Full Stack',
            icon: <Layout className="w-4 h-4" />,
            instructor: {
                  name: "Jaxon Dev",
                  role: "Senior Staff Engineer",
                  image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400",
                  bio: "Building scalable web apps for 15+ years. Core contributor to React ecosystem.",
                  students: "85k+"
            },
            skills: [
                  { id: 'react', title: 'Advanced React', level: 'Expert', desc: 'Concurrent patterns, Suspense, & Server Components.', color: 'from-cyan-500 to-blue-600' },
                  { id: 'nextjs', title: 'Next.js 14', level: 'Intermediate', desc: 'App router, server actions & streaming.', color: 'from-slate-800 to-black' },
                  { id: 'ts', title: 'TypeScript', level: 'Advanced', desc: 'Type-safe scalable architecture.', color: 'from-blue-600 to-indigo-700' },
                  
                  { id: 'node', title: 'Node.js Perf.', level: 'Advanced', desc: 'Event loop mastery & worker threads.', color: 'from-green-600 to-emerald-700' },
            ]
      },
      {
            id: 'system-design',
            name: 'System Design',
            icon: <Server className="w-4 h-4" />,
            instructor: {
                  name: "Elena Architect",
                  role: "Principal Architect",
                  image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
                  bio: "Designed systems handling 10M+ RPS at Big Tech. Expert in distributed systems.",
                  students: "30k+"
            },
            skills: [
                  { id: 'microservices', title: 'Microservices', level: 'Advanced', desc: 'Event-driven architecture at scale.', color: 'from-indigo-500 to-purple-600' },
                  { id: 'dist-sys', title: 'Distributed Sys.', level: 'Expert', desc: 'Consistency, availability, & partition tolerance.', color: 'from-rose-500 to-pink-600' },
                  { id: 'scaling', title: 'High Scaling', level: 'Intermediate', desc: 'Load balancing & horizontal scaling strategies.', color: 'from-amber-500 to-orange-600' },
            ]
      },
      {
            id: 'cloud-devops',
            name: 'Cloud & DevOps',
            icon: <Cloud className="w-4 h-4" />,
            instructor: {
                  name: "Ops Olivia",
                  role: "Cloud Consultant",
                  image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=400",
                  bio: "CNCF Ambassador. Helping companies migrate to Kubernetes and serverless.",
                  students: "25k+"
            },
            skills: [
                  { id: 'aws', title: 'AWS Solutions', level: 'Advanced', desc: 'Serverless, EC2, & VPC networking.', color: 'from-orange-500 to-yellow-500' },
                  { id: 'k8s', title: 'Kubernetes', level: 'Expert', desc: 'Container orchestration & pod management.', color: 'from-blue-600 to-cyan-600' },
                  { id: 'ci-cd', title: 'CI/CD Pipelines', level: 'Intermediate', desc: 'Automated testing & deployment flows.', color: 'from-green-500 to-emerald-600' },
            ]
      },
      {
            id: 'security',
            name: 'Cybersecurity',
            icon: <Lock className="w-4 h-4" />,
            instructor: {
                  name: "Cipher Kai",
                  role: "Ethical Hacker",
                  image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400",
                  bio: "Red team specialist. Found critical vulnerabilities in major fintech apps.",
                  students: "18k+"
            },
            skills: [
                  { id: 'app-sec', title: 'App Security', level: 'Advanced', desc: 'OWASP Top 10 mitigation & secure coding.', color: 'from-red-600 to-rose-700' },
                  { id: 'auth', title: 'Auth Architecture', level: 'Intermediate', desc: 'OAuth 2.0, OIDC, & JWT best practices.', color: 'from-indigo-600 to-violet-700' },
            ]
      },
];

export default function SkillShowcase() {
      const { theme } = useTheme();
      const isDark = theme === 'dark';
      const [activeTab, setActiveTab] = useState(SKILL_CATEGORIES[0].id);
      const containerRef = useRef(null);

      const activeCategory = SKILL_CATEGORIES.find(c => c.id === activeTab);
      const Instructor = activeCategory?.instructor;

      return (
            <section id="skills" ref={containerRef} className="relative py-24 overflow-hidden">
                  {/* Background Layer */}
                  <div className={`absolute inset-0 transition-colors duration-500 
                ${isDark ? 'bg-[#0A0A0F]' : 'bg-[#F1F1F1]'}`}>
                        <AIBackground containerRef={containerRef} />
                  </div>

                  <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
                        {/* Header */}
                        <div className="text-center max-w-3xl mx-auto mb-16">
                              <motion.h2
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className={`text-3xl md:text-5xl font-bold tracking-tight mb-6
                            ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}
                              >
                                    Skills That Power the Future
                              </motion.h2>
                              <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 0.1 }}
                                    className={`text-lg md:text-xl leading-relaxed
                            ${isDark ? 'text-gray-400' : 'text-[#3A3A45]'}`}
                              >
                                    From AI Engineering to Cloud, System Design, and Data Science —
                                    our adaptive engine evolves with your ambition.
                              </motion.p>
                        </div>

                        {/* Categories Tabs */}
                        <div className="flex justify-center mb-12">
                              <div className={`flex overflow-x-auto pb-4 gap-2 md:gap-3 no-scrollbar max-w-full px-4
                        ${isDark ? '' : ''}`}
                              >
                                    {SKILL_CATEGORIES.map((cat) => (
                                          <button
                                                key={cat.id}
                                                onClick={() => setActiveTab(cat.id)}
                                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-300 whitespace-nowrap
                                    ${activeTab === cat.id
                                                            ? (isDark
                                                                  ? 'bg-white text-black shadow-lg shadow-white/10 scale-105'
                                                                  : 'bg-[#1E1E24] text-white shadow-lg shadow-black/20 scale-105')
                                                            : (isDark
                                                                  ? 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                                                                  : 'bg-white text-[#6B6B75] hover:bg-white hover:text-[#1E1E24] hover:shadow-md border border-black/5 shadow-sm')
                                                      }`}
                                          >
                                                {cat.icon}
                                                {cat.name}
                                          </button>
                                    ))}
                              </div>
                        </div>

                        {/* Content Grid (Instructor + Skills) */}
                        <div className="min-h-[400px]">
                              <AnimatePresence mode="wait">
                                    <div key={activeTab} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

                                          {/* Instructor Card (Left - 4 cols) */}
                                          <motion.div
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ duration: 0.3 }}
                                                className={`lg:col-span-4 rounded-3xl p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden group
                                            ${isDark
                                                            ? 'bg-white/5 border border-white/10'
                                                            : 'bg-white border border-black/5 shadow-lg shadow-black/5'}`}
                                          >
                                                {/* Instructor Background Gradient */}
                                                <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${activeCategory?.skills[0].color} opacity-[0.15] blur-3xl rounded-bl-full pointer-events-none`} />

                                                <div>
                                                      <div className="flex items-center gap-4 mb-6">
                                                            <div className="relative">
                                                                  <div className={`absolute inset-0 rounded-full blur bg-gradient-to-tr ${activeCategory?.skills[0].color} opacity-40`}></div>
                                                                  <img
                                                                        src={Instructor?.image}
                                                                        alt={Instructor?.name}
                                                                        className="w-16 h-16 rounded-full object-cover relative z-10 border-2 border-white/10"
                                                                  />
                                                            </div>
                                                            <div>
                                                                  <h4 className={`text-lg font-bold leading-tight ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>
                                                                        {Instructor?.name}
                                                                  </h4>
                                                                  <p className={`text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                                                                        {Instructor?.role}
                                                                  </p>
                                                            </div>
                                                      </div>

                                                      <p className={`text-sm leading-relaxed mb-6 italic
                                                ${isDark ? 'text-gray-300' : 'text-[#3A3A45]'}`}>
                                                            "{Instructor?.bio}"
                                                      </p>

                                                      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-6
                                                ${isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black'}`}>
                                                            <Globe className="w-3 h-3" />
                                                            {Instructor?.students} Students Mentored
                                                      </div>
                                                </div>

                                                <button className={`w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2
                                            ${isDark
                                                            ? 'bg-white text-black hover:bg-gray-200'
                                                            : 'bg-[#1E1E24] text-white hover:bg-black/90'}`}>
                                                      View Profile
                                                </button>
                                          </motion.div>

                                          {/* Skills Grid (Right - 8 cols) */}
                                          <motion.div
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                                transition={{ duration: 0.3, delay: 0.1 }}
                                                className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5"
                                          >
                                                {activeCategory?.skills.map((skill, idx) => (
                                                      <div
                                                            key={skill.id}
                                                            className={`group relative p-5 rounded-2xl transition-all duration-300 hover:-translate-y-1 overflow-hidden
                                                    ${isDark
                                                                        ? 'bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.15] hover:shadow-xl hover:shadow-blue-500/10'
                                                                        : 'bg-white border border-black/[0.04] shadow-sm hover:shadow-xl hover:shadow-black/5'}`}
                                                      >
                                                            {/* Thumbnail Gradient */}
                                                            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${skill.color} opacity-[0.08] blur-2xl rounded-bl-full pointer-events-none group-hover:opacity-[0.15] transition-opacity duration-500`} />

                                                            {/* AI Personalization Badge */}
                                                            {skill.featured && (
                                                                  <div className={`absolute top-4 right-4 text-[9px] font-bold px-2 py-0.5 rounded-full border tracking-wide uppercase
                                                        ${isDark
                                                                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                                              : 'bg-blue-50 text-blue-600 border-blue-100'}`}
                                                                  >
                                                                        AI Custom
                                                                  </div>
                                                            )}

                                                            {/* Level Badge */}
                                                            <div className={`inline-block mb-3 text-[10px] font-semibold px-2 py-0.5 rounded-full border
                                                    ${isDark
                                                                        ? 'bg-white/5 text-gray-400 border-white/10'
                                                                        : 'bg-gray-100 text-gray-600 border-gray-200'}`}
                                                            >
                                                                  {skill.level}
                                                            </div>

                                                            <h3 className={`text-base font-bold mb-1.5 pr-8
                                                    ${isDark ? 'text-white' : 'text-[#1E1E24]'}`}>
                                                                  {skill.title}
                                                            </h3>

                                                            <p className={`text-sm leading-relaxed mb-0
                                                    ${isDark ? 'text-gray-400' : 'text-[#6B6B75]'}`}>
                                                                  {skill.desc}
                                                            </p>

                                                            {/* Bottom highlight bar */}
                                                            <div className={`absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500 bg-gradient-to-r ${skill.color}`} />
                                                      </div>
                                                ))}
                                          </motion.div>
                                    </div>
                              </AnimatePresence>
                        </div>

                        {/* Bottom CTA */}
                        <div className="mt-16 text-center">
                              <p className={`text-sm font-medium mb-4 uppercase tracking-wider
                        ${isDark ? 'text-gray-500' : 'text-[#6B6B75]'}`}>
                                    Not static courses. <span className={isDark ? 'text-blue-400' : 'text-blue-600'}>AI-adapted mastery.</span>
                              </p>
                              <button className={`inline-flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all duration-300 group
                        ${isDark
                                          ? 'bg-white text-black hover:bg-gray-200'
                                          : 'bg-[#1E1E24] text-white hover:bg-black hover:shadow-lg'}`}
                              >
                                    Explore All Skills
                                    <Workflow className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </button>
                        </div>
                  </div>
            </section>
      );
}
