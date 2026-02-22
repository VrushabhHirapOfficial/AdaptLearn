import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FolderKanban, ArrowRight, Layers, Sparkles, Loader2, Target, Network, Workflow, CheckCircle, Brain, RotateCcw } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { ref, get, push, set } from 'firebase/database';
import { generateProjectRecommendations } from '../services/projectRecommendationService';

const difficultyConfig = {
      Beginner: { color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
      Intermediate: { color: 'text-amber-600', bg: 'bg-amber-500/10' },
      Advanced: { color: 'text-red-600', bg: 'bg-red-500/10' },
};

export default function Projects() {
      const { currentUser } = useAuth();
      const [aiProjects, setAiProjects] = useState([]);
      const [loading, setLoading] = useState(true);
      const [startingId, setStartingId] = useState(null);
      const [targetDiff, setTargetDiff] = useState('Beginner');
      const [isFallback, setIsFallback] = useState(false);
      const [error, setError] = useState(null);

      useEffect(() => {
            const fetchRecommendations = async () => {
                  if (!currentUser) return;
                  try {
                        const userSnap = await get(ref(db, `users/${currentUser.uid}`));
                        const userData = userSnap.val() || {};
                        const stats = userData.stats || {};
                        const coursesArray = userData.courses ? Object.entries(userData.courses).map(([id, val]) => ({ id, ...val })) : [];

                        // Sort by last accessed to prioritize current learning
                        const sortedCourses = coursesArray.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));

                        const res = await generateProjectRecommendations({
                              courses: sortedCourses,
                              stats: stats
                        });
                        if (res.status === 'success') {
                              setAiProjects(res.projects);
                              setTargetDiff(res.targetDifficulty);
                              setIsFallback(!!res.isFallback);
                              setError(null);
                        } else {
                              setError(res.error || "Unable to generate projects.");
                        }
                  } catch (err) {
                        console.error(err);
                        setError("A system error occurred while generating recommendations.");
                  } finally {
                        setLoading(false);
                  }
            };

            fetchRecommendations();
      }, [currentUser]);

      const handleStart = async (project) => {
            if (!currentUser) return;
            setStartingId(project.title);
            try {
                  await push(ref(db, `users/${currentUser.uid}/activeProjects`), {
                        ...project,
                        startedAt: new Date().toISOString(),
                        status: 'In Progress'
                  });
                  // Optionally redirect or show success toast
                  alert(`Project "${project.title}" added to your active list!`);
            } catch (err) {
                  console.error(err);
            } finally {
                  setStartingId(null);
            }
      };
      return (
            <DashboardLayout>
                  <div className="space-y-8">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                              <div>
                                    <h1 className="text-2xl font-bold flex items-center gap-3">
                                          <FolderKanban className="text-primary" size={28} />
                                          Adaptive Projects
                                    </h1>
                                    <p className="text-sm text-muted-foreground mt-1">
                                          Generating {targetDiff} projects based on your {targetDiff === 'Beginner' ? 'emerging' : 'growing'} expertise
                                    </p>
                              </div>
                              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary/5 border border-primary/20">
                                    <Target size={16} className="text-primary" />
                                    <span className="text-xs font-bold text-primary uppercase tracking-widest">{targetDiff} Level</span>
                              </div>
                        </div>


                        {loading ? (
                              <div className="flex flex-col items-center justify-center py-20 bg-card border border-border rounded-3xl space-y-4">
                                    <Loader2 className="animate-spin text-primary" size={40} />
                                    <div className="text-center">
                                          <p className="font-bold uppercase tracking-widest text-xs tracking-[0.2em]">Architecting Ideas...</p>
                                          <p className="text-[10px] opacity-60 mt-1 uppercase font-medium">Analyzing your learning path to suggest relevant challenges</p>
                                    </div>
                              </div>
                        ) : error ? (
                              <div className="flex flex-col items-center justify-center py-20 bg-card border border-border rounded-3xl space-y-4">
                                    <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
                                          <Brain size={32} />
                                    </div>
                                    <div className="text-center">
                                          <p className="font-bold text-foreground">{error}</p>
                                          <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto">Try completing more course modules to get better recommendations.</p>
                                          <Button variant="outline" size="sm" className="mt-6 rounded-xl" onClick={() => window.location.reload()}>
                                                <RotateCcw size={14} className="mr-2" /> Retry Generation
                                          </Button>
                                    </div>
                              </div>
                        ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {aiProjects.map((project, i) => {
                                          const diff = difficultyConfig[project.difficulty] || difficultyConfig.Beginner;
                                          return (
                                                <motion.div
                                                      key={i}
                                                      initial={{ opacity: 0, scale: 0.95 }}
                                                      animate={{ opacity: 1, scale: 1 }}
                                                      transition={{ delay: i * 0.1 }}
                                                      className="bg-card border border-border rounded-3xl overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 group flex flex-col h-full"
                                                >
                                                      <div className="p-6 flex flex-col flex-1">
                                                            <div className="flex items-start justify-between mb-6">
                                                                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300">
                                                                        <Network size={24} />
                                                                  </div>
                                                                  <div className={`px-3 py-1 rounded-full ${diff.bg} ${diff.color} text-[10px] font-black uppercase tracking-widest border border-current/10`}>
                                                                        {project.difficulty}
                                                                  </div>
                                                            </div>

                                                            <h3 className="text-xl font-black mb-3 group-hover:text-primary transition-colors line-clamp-2 leading-tight">
                                                                  {project.title}
                                                            </h3>

                                                            <p className="text-xs text-muted-foreground/80 mb-6 line-clamp-4 leading-relaxed font-medium capitalize">
                                                                  <span className="text-primary/60 font-black uppercase text-[9px] block mb-1">Use Case</span>
                                                                  {project.useCase}
                                                            </p>

                                                            <div className="mb-6 p-4 rounded-2xl bg-muted/30 border border-border">
                                                                  <div className="flex items-center gap-2 mb-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                                        <Workflow size={12} /> System Flow
                                                                  </div>
                                                                  <p className="text-[11px] leading-relaxed line-clamp-3">
                                                                        {project.flow}
                                                                  </p>
                                                            </div>

                                                            <div className="space-y-4 mt-auto">
                                                                  <div>
                                                                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-2">Tech Stack</p>
                                                                        <div className="flex flex-wrap gap-1.5">
                                                                              {project.techStack.map((tech) => (
                                                                                    <span key={tech} className="px-2.5 py-1 rounded-lg bg-muted border border-border text-[10px] font-bold text-foreground/70">
                                                                                          {tech}
                                                                                    </span>
                                                                              ))}
                                                                        </div>
                                                                  </div>

                                                                  <Button
                                                                        onClick={() => handleStart(project)}
                                                                        disabled={startingId === project.title}
                                                                        className="w-full h-12 rounded-2xl font-black uppercase tracking-widest text-[11px] shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 active:scale-95 transition-all"
                                                                  >
                                                                        {startingId === project.title ? (
                                                                              <Loader2 className="animate-spin mr-2" size={14} />
                                                                        ) : (
                                                                              <Sparkles size={14} className="mr-2" />
                                                                        )}
                                                                        Start Implementation
                                                                  </Button>
                                                            </div>
                                                      </div>
                                                </motion.div>
                                          );
                                    })}
                              </div>
                        )}
                  </div>
            </DashboardLayout>
      );
}
