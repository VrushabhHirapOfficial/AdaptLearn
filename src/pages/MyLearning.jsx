import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import {
      BookOpen, Clock, Trophy, Target,
      Play, Calendar, AlertCircle, ChevronRight, ChevronDown, ChevronUp, BookMarked,
      TrendingUp, Award, Zap, History, Layout, Brain
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';

// Markdown Renderer Component extracted for reuse
const renderMarkdown = (text) => {
      if (!text) return null;
      return text.split('\n').map((line, i) => {
            if (line.startsWith('# ')) return <h1 key={i} className="text-xl font-bold mt-4 mb-2 text-slate-900">{line.slice(2)}</h1>;
            if (line.startsWith('## ')) return <h2 key={i} className="text-base font-bold mt-5 mb-2 text-primary border-b border-primary/20 pb-1">{line.slice(3)}</h2>;
            if (line.startsWith('### ')) return <h3 key={i} className="text-sm font-semibold mt-3 mb-1 text-slate-800">{line.slice(4)}</h3>;
            if (line.startsWith('- ') || line.startsWith('* ')) {
                  const content = line.slice(2).replace(/\*\*(.+?)\*\*/g, '$1');
                  return <div key={i} className="flex gap-2 my-1"><span className="text-primary mt-1">•</span><span className="text-sm text-slate-600 leading-relaxed">{content}</span></div>;
            }
            if (line.trim() === '') return <div key={i} className="h-2" />;
            const parts = line.split(/(\*\*[^*]+\*\*)/);
            return (
                  <p key={i} className="text-sm text-slate-600 leading-relaxed my-1">
                        {parts.map((p, j) => p.startsWith('**') ? <strong key={j} className="text-slate-900">{p.slice(2, -2)}</strong> : p)}
                  </p>
            );
      });
};

export default function MyLearning() {
      const { currentUser } = useAuth();
      const [courses, setCourses] = useState([]);
      const [activity, setActivity] = useState([]);
      const [stats, setStats] = useState({
            totalHours: 0,
            coursesCompleted: 0,
            quizzesTaken: 0,
            avgScore: 0
      });
      const [loading, setLoading] = useState(true);
      const [expandedCourseId, setExpandedCourseId] = useState(null);

      // 1. Fetch Consolidated Course Data
      useEffect(() => {
            if (!currentUser) return;

            const coursesRef = ref(db, `users/${currentUser.uid}/courses`);
            const unsub = onValue(coursesRef, (snapshot) => {
                  if (snapshot.exists()) {
                        const data = snapshot.val();
                        const list = Object.entries(data).map(([id, val]) => {
                              const chaptersWithNotes = [];
                              if ((val.status === 'completed' || val.progress === 100) && val.chapters) {
                                    Object.entries(val.chapters).forEach(([chId, chVal]) => {
                                          if (chVal.notes) {
                                                chaptersWithNotes.push({ id: chId, title: chVal.title, notes: chVal.notes });
                                          }
                                    });
                              }

                              return {
                                    id,
                                    ...val,
                                    chaptersWithNotes
                              };
                        });
                        // Sort by last accessed
                        setCourses(list.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0)));
                  } else {
                        setCourses([]);
                  }
                  setLoading(false);
            });

            return () => unsub();
      }, [currentUser]);

      // 2. Fetch Activity & Stats
      useEffect(() => {
            if (!currentUser) return;

            const path = `users/${currentUser.uid}`;
            const activityUnsub = onValue(ref(db, `${path}/activity`), (snap) => {
                  if (snap.exists()) {
                        const list = Object.values(snap.val());
                        setActivity(list.sort((a, b) => b.time - a.time).slice(0, 5));
                  }
            });

            const statsUnsub = onValue(ref(db, `${path}/stats`), (snap) => {
                  if (snap.exists()) setStats(snap.val());
            });

            return () => {
                  activityUnsub();
                  statsUnsub();
            };
      }, [currentUser]);

      const revisionQueue = courses.filter(c => c.revisionMetadata?.needsRevision);

      const toggleCourseExpansion = (id) => {
            setExpandedCourseId(prev => prev === id ? null : id);
      };

      if (loading) {
            return (
                  <DashboardLayout>
                        <div className="flex items-center justify-center min-h-[60vh]">
                              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                  </DashboardLayout>
            );
      }

      return (
            <DashboardLayout>
                  <div className="space-y-8 pb-12">
                        {/* Revision Alert Banner */}
                        <AnimatePresence>
                              {revisionQueue.length > 0 && (
                                    <motion.div
                                          initial={{ opacity: 0, y: -20 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          exit={{ opacity: 0, y: -20 }}
                                          className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between gap-4"
                                    >
                                          <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-600">
                                                      <History size={20} />
                                                </div>
                                                <div>
                                                      <p className="text-sm font-bold text-amber-700">Memory Revision Required</p>
                                                      <p className="text-xs text-amber-600/80">You have {revisionQueue.length} lessons due for periodic review to maximize retention.</p>
                                                </div>
                                          </div>
                                          <Button variant="outline" className="border-amber-500/30 text-amber-700 hover:bg-amber-500/10 h-9 rounded-xl text-xs font-bold">
                                                Review Now
                                          </Button>
                                    </motion.div>
                              )}
                        </AnimatePresence>

                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                              <div className="space-y-1">
                                    <h1 className="text-3xl font-black tracking-tight">Learning Wall</h1>
                                    <p className="text-muted-foreground font-medium">Tracking your progress and knowledge retention.</p>
                              </div>

                              <div className="flex items-center gap-3">
                                    <div className="flex -space-x-2">
                                          {[1, 2, 3].map(i => (
                                                <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center overflow-hidden">
                                                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="user" />
                                                </div>
                                          ))}
                                    </div>
                                    <span className="text-xs font-bold text-muted-foreground">+12 others learning now</span>
                              </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid lg:grid-cols-12 gap-8">
                              {/* Left Column - Courses */}
                              <div className="lg:col-span-8 space-y-8">
                                    {/* Enrolled Courses */}
                                    <section className="space-y-4">
                                          <h2 className="text-lg font-black flex items-center gap-2">
                                                <Layout size={20} className="text-primary" />
                                                Your Path
                                          </h2>
                                          <div className="grid gap-4">
                                                {courses.length > 0 ? courses.map((course) => {
                                                      const isCompleted = course.progress === 100 || course.status === 'completed';
                                                      const isExpanded = expandedCourseId === course.id;

                                                      const CardInner = (
                                                            <div className="flex flex-col md:flex-row md:items-center gap-6">
                                                                  <div className="relative w-full md:w-32 aspect-video rounded-xl overflow-hidden bg-muted flex-shrink-0">
                                                                        <img
                                                                              src={`https://i.ytimg.com/vi/${course.videoId}/mqdefault.jpg`}
                                                                              alt={course.title}
                                                                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                                        />
                                                                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                                                                              <Play size={20} className="text-white fill-white" />
                                                                        </div>
                                                                  </div>

                                                                  <div className="flex-1 min-w-0 space-y-3">
                                                                        <div className="flex items-start justify-between gap-2">
                                                                              <div>
                                                                                    <h3 className="font-bold text-base truncate group-hover:text-primary transition-colors">{course.title}</h3>
                                                                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mt-0.5">{course.category}</p>
                                                                              </div>
                                                                              {course.revisionMetadata?.needsRevision && (
                                                                                    <div className="p-1 px-2 rounded-lg bg-amber-500/10 text-amber-600 ring-1 ring-amber-500/20">
                                                                                          <History size={12} />
                                                                                    </div>
                                                                              )}
                                                                        </div>

                                                                        <div className="space-y-2">
                                                                              <div className="flex justify-between text-[10px] font-bold">
                                                                                    <span className="text-muted-foreground">Mastery Progress</span>
                                                                                    <span className="text-primary">{course.progress || 0}%</span>
                                                                              </div>
                                                                              <ProgressBar value={course.progress || 0} size="sm" gradient />
                                                                        </div>
                                                                  </div>

                                                                  <div className="flex items-center gap-3 shrink-0 md:pl-4 md:border-l border-border/50">
                                                                        {isCompleted ? (
                                                                              <>
                                                                                    <Link to={`/courses/${course.id}${course.videoId ? `?video_id=${course.videoId}` : ''}`} onClick={(e) => e.stopPropagation()}>
                                                                                          <Button variant="outline" className="h-8 px-3 rounded-lg text-xs font-bold gap-1.5 hover:bg-primary/10 hover:text-primary hover:border-primary/20">
                                                                                                <Play size={12} /> Watch Video
                                                                                          </Button>
                                                                                    </Link>
                                                                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-foreground/5 text-foreground/50">
                                                                                          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                                                    </div>
                                                                              </>
                                                                        ) : (
                                                                              <div className="flex items-center gap-2 text-[10px] font-black uppercase text-muted-foreground">
                                                                                    <Clock size={12} className="text-primary" />
                                                                                    {course.lastAccessed ? new Date(course.lastAccessed).toLocaleDateString() : 'Just started'}
                                                                              </div>
                                                                        )}
                                                                  </div>
                                                            </div>
                                                      );

                                                      return (
                                                            <div key={course.id} className="w-full">
                                                                  {isCompleted ? (
                                                                        <motion.div
                                                                              whileHover={{ y: -2 }}
                                                                              className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all group relative cursor-pointer"
                                                                              onClick={() => toggleCourseExpansion(course.id)}
                                                                        >
                                                                              <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${course.color || 'from-primary to-blue-600'} opacity-80`} />
                                                                              <div className="p-5">
                                                                                    {CardInner}
                                                                              </div>
                                                                              <AnimatePresence>
                                                                                    {isExpanded && (
                                                                                          <motion.div
                                                                                                initial={{ height: 0, opacity: 0 }}
                                                                                                animate={{ height: 'auto', opacity: 1 }}
                                                                                                exit={{ height: 0, opacity: 0 }}
                                                                                                className="border-t border-border overflow-hidden bg-foreground/[0.01]"
                                                                                          >
                                                                                                <div className="p-6 md:p-8 space-y-8 cursor-default" onClick={(e) => e.stopPropagation()}>
                                                                                                      {course.chaptersWithNotes && course.chaptersWithNotes.length > 0 ? (
                                                                                                            course.chaptersWithNotes.map((chapter, idx) => (
                                                                                                                  <div key={chapter.id} className="relative pl-6 md:pl-8 border-l-2 border-primary/20">
                                                                                                                        <div className="absolute w-4 h-4 bg-background border-2 border-primary rounded-full -left-[9px] top-1" />
                                                                                                                        <h4 className="font-bold text-lg text-primary mb-3">Chapter {idx + 1}: {chapter.title}</h4>
                                                                                                                        <div className="bg-white/50 dark:bg-black/20 rounded-xl p-5 border border-border/50 text-[13px] text-muted-foreground leading-relaxed shadow-sm">
                                                                                                                              {renderMarkdown(chapter.notes)}
                                                                                                                        </div>
                                                                                                                  </div>
                                                                                                            ))
                                                                                                      ) : (
                                                                                                            <div className="text-center py-8 text-muted-foreground font-medium text-sm">
                                                                                                                  No chapter notes were generated for this course yet.<br />
                                                                                                                  Navigate to the course video and click "Generate Notes" on specific chapters to see them here!
                                                                                                            </div>
                                                                                                      )}
                                                                                                </div>
                                                                                          </motion.div>
                                                                                    )}
                                                                              </AnimatePresence>
                                                                        </motion.div>
                                                                  ) : (
                                                                        <Link to={`/courses/${course.id}${course.videoId ? `?video_id=${course.videoId}` : ''}`} className="block">
                                                                              <motion.div
                                                                                    whileHover={{ y: -2 }}
                                                                                    className="bg-card border border-border rounded-2xl p-5 hover:shadow-xl hover:shadow-primary/5 hover:border-primary/30 transition-all group relative overflow-hidden"
                                                                              >
                                                                                    <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${course.color || 'from-primary to-blue-600'} opacity-80`} />
                                                                                    {CardInner}
                                                                              </motion.div>
                                                                        </Link>
                                                                  )}
                                                            </div>
                                                      );
                                                }) : (
                                                      <div className="text-center py-12 bg-card border border-border rounded-2xl border-dashed">
                                                            <BookOpen size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                                                            <p className="text-muted-foreground font-medium">You haven't enrolled in any courses yet.</p>
                                                            <Link to="/courses">
                                                                  <Button variant="link" className="text-primary font-bold">Browse Courses</Button>
                                                            </Link>
                                                      </div>
                                                )}
                                          </div>
                                    </section>

                                    {/* Revision Focused View */}
                                    {revisionQueue.length > 0 && (
                                          <section className="space-y-4">
                                                <h2 className="text-lg font-black flex items-center gap-2">
                                                      <History size={20} className="text-amber-500" />
                                                      Revision Queue
                                                </h2>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                      {revisionQueue.map(course => (
                                                            <Link key={course.id} to={`/courses/${course.id}?video_id=${course.videoId}`}>
                                                                  <div className="bg-card border border-border rounded-2xl p-4 flex gap-4 hover:border-amber-500/30 transition-colors">
                                                                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 flex-shrink-0">
                                                                              <Brain size={24} />
                                                                        </div>
                                                                        <div className="min-w-0">
                                                                              <h3 className="font-bold text-sm truncate">{course.title}</h3>
                                                                              <p className="text-[10px] text-muted-foreground font-medium mt-1">Due for review</p>
                                                                        </div>
                                                                  </div>
                                                            </Link>
                                                      ))}
                                                </div>
                                          </section>
                                    )}
                              </div>

                              {/* Right Column - Stats & Activity */}
                              <div className="lg:col-span-4 space-y-8">
                                    {/* Summary Stats */}
                                    <section className="bg-card border border-border rounded-3xl p-6 space-y-6">
                                          <h2 className="font-bold flex items-center gap-2">
                                                <TrendingUp size={18} className="text-primary" />
                                                Performance Stats
                                          </h2>
                                          <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Hours Learned</p>
                                                      <p className="text-3xl font-black">{stats.totalHours || 0}</p>
                                                </div>
                                                <div className="space-y-1">
                                                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Completed</p>
                                                      <p className="text-3xl font-black">{stats.coursesCompleted || 0}</p>
                                                </div>
                                                <div className="space-y-1">
                                                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Quizzes</p>
                                                      <p className="text-3xl font-black">{stats.quizzesTaken || 0}</p>
                                                </div>
                                                <div className="space-y-1">
                                                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Avg Score</p>
                                                      <div className="flex items-baseline gap-1">
                                                            <p className="text-3xl font-black">{stats.avgScore || 0}</p>
                                                            <span className="text-xs font-bold text-emerald-500">%</span>
                                                      </div>
                                                </div>
                                          </div>
                                    </section>

                                    {/* Recent Activity */}
                                    <section className="bg-card border border-border rounded-3xl p-6 space-y-6">
                                          <h2 className="font-bold flex items-center gap-2">
                                                <Zap size={18} className="text-primary" />
                                                Recent Activity
                                          </h2>
                                          <div className="space-y-5">
                                                {activity.length > 0 ? activity.map((act, i) => (
                                                      <div key={i} className="flex gap-4 group">
                                                            <div className="w-1 pt-1">
                                                                  <div className="w-1 h-full bg-border rounded-full group-last:bg-transparent" />
                                                            </div>
                                                            <div className="space-y-1 pb-4 flex-1 min-w-0">
                                                                  <div className="flex items-center justify-between gap-2">
                                                                        <p className="text-xs font-bold truncate">{act.action}: {act.detail}</p>
                                                                        <span className="text-[9px] text-muted-foreground font-medium shrink-0">
                                                                              {act.time ? new Date(act.time).toLocaleDateString() : ''}
                                                                        </span>
                                                                  </div>
                                                                  <p className="text-[10px] text-muted-foreground">{act.course}</p>
                                                            </div>
                                                      </div>
                                                )) : (
                                                      <p className="text-xs text-muted-foreground text-center py-4 italic">No recent activity detected.</p>
                                                )}
                                          </div>
                                    </section>

                                    {/* Achievement Teaser */}
                                    <section className="bg-gradient-to-br from-primary to-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-primary/20">
                                          <Trophy size={24} className="mb-4 text-white/90" />
                                          <h3 className="font-bold text-lg leading-tight">Mastery Badges</h3>
                                          <p className="text-white/80 text-xs mt-2 leading-relaxed">You've earned {stats.badges || 0} badges so far. Complete tasks and quizzes to unlock more rewards.</p>
                                          <Link to="/profile">
                                                <Button className="w-full mt-4 bg-white/20 hover:bg-white/30 text-white border-0 h-10 rounded-xl text-xs font-bold">
                                                      View Achievements
                                                </Button>
                                          </Link>
                                    </section>
                              </div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
