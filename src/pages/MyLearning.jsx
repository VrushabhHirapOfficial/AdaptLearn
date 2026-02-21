import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, Clock, Target, CheckCircle2, PlayCircle, TrendingUp, ChevronRight } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { myLearningData, courses } from '../data/mockData';

export default function MyLearning() {
      return (
            <DashboardLayout>
                  <div className="space-y-8">
                        {/* Header */}
                        <div>
                              <h1 className="text-2xl font-bold flex items-center gap-3">
                                    <BookOpen className="text-primary" size={28} />
                                    My Learning
                              </h1>
                              <p className="text-sm text-muted-foreground mt-1">Track your progress and pick up where you left off</p>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                              {[
                                    { label: 'Total Hours', value: myLearningData.stats.totalHours, icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                                    { label: 'Completed', value: myLearningData.stats.coursesCompleted, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                                    { label: 'Quizzes Taken', value: myLearningData.stats.quizzesTaken, icon: Target, color: 'text-purple-500', bg: 'bg-purple-500/10' },
                                    { label: 'Avg Score', value: `${myLearningData.stats.avgScore}%`, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                              ].map((stat, i) => (
                                    <motion.div
                                          key={stat.label}
                                          initial={{ opacity: 0, y: 15 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          transition={{ delay: i * 0.06 }}
                                          className="bg-card border border-border rounded-2xl p-5"
                                    >
                                          <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-3`}>
                                                <stat.icon size={20} />
                                          </div>
                                          <p className="text-2xl font-bold">{stat.value}</p>
                                          <p className="text-xs text-muted-foreground">{stat.label}</p>
                                    </motion.div>
                              ))}
                        </div>

                        {/* Enrolled Courses */}
                        <div className="space-y-4">
                              <h2 className="text-lg font-bold">Enrolled Courses</h2>
                              <div className="space-y-3">
                                    {myLearningData.enrolledCourses.map((item, i) => {
                                          const course = courses.find(c => c.id === item.id) || courses[0];
                                          return (
                                                <motion.div
                                                      key={item.id}
                                                      initial={{ opacity: 0, x: -15 }}
                                                      animate={{ opacity: 1, x: 0 }}
                                                      transition={{ delay: i * 0.06 }}
                                                >
                                                      <Link
                                                            to={`/courses/${item.id}`}
                                                            className="flex items-center gap-5 bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:shadow-primary/5 transition-all group hover:border-primary/30"
                                                      >
                                                            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${course.color} flex items-center justify-center shrink-0`}>
                                                                  <BookOpen size={24} className="text-white/80" />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                  <h3 className="font-bold group-hover:text-primary transition-colors">{item.title}</h3>
                                                                  <p className="text-xs text-muted-foreground mt-0.5">Last accessed {item.lastAccessed}</p>
                                                                  <ProgressBar value={item.progress} size="sm" gradient className="mt-3" />
                                                            </div>
                                                            <div className="flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                                                  <PlayCircle size={18} />
                                                                  <span className="text-sm font-semibold hidden sm:inline">Continue</span>
                                                            </div>
                                                      </Link>
                                                </motion.div>
                                          );
                                    })}
                              </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="space-y-4">
                              <h2 className="text-lg font-bold">Recent Activity</h2>
                              <div className="bg-card border border-border rounded-2xl p-6">
                                    <div className="relative">
                                          <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />
                                          <div className="space-y-6">
                                                {myLearningData.recentActivity.map((activity, i) => (
                                                      <motion.div
                                                            key={activity.id}
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            transition={{ delay: i * 0.08 }}
                                                            className="flex items-start gap-4 pl-2"
                                                      >
                                                            <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 relative z-10 border-2 border-background">
                                                                  <CheckCircle2 size={12} />
                                                            </div>
                                                            <div className="min-w-0 pt-0.5">
                                                                  <p className="text-sm font-medium">
                                                                        {activity.action}: <span className="text-primary">{activity.detail}</span>
                                                                  </p>
                                                                  <p className="text-[10px] text-muted-foreground mt-0.5">{activity.course} · {activity.time}</p>
                                                            </div>
                                                      </motion.div>
                                                ))}
                                          </div>
                                    </div>
                              </div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
