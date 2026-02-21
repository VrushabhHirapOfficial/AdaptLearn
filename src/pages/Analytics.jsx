import { motion } from 'framer-motion';
import { BarChart3, Clock, Target, TrendingUp, Brain } from 'lucide-react';
import {
      BarChart, Bar, LineChart, Line, AreaChart, Area,
      XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import DashboardLayout from '../components/layout/DashboardLayout';
import { analyticsData } from '../data/mockData';

const CustomTooltip = ({ active, payload, label }) => {
      if (active && payload && payload.length) {
            return (
                  <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-lg">
                        <p className="text-xs font-bold">{label}</p>
                        {payload.map((p, i) => (
                              <p key={i} className="text-xs text-muted-foreground">
                                    {p.name}: <span className="font-semibold text-foreground">{p.value}</span>
                              </p>
                        ))}
                  </div>
            );
      }
      return null;
};

export default function Analytics() {
      return (
            <DashboardLayout>
                  <div className="space-y-8">
                        {/* Header */}
                        <div>
                              <h1 className="text-2xl font-bold flex items-center gap-3">
                                    <BarChart3 className="text-primary" size={28} />
                                    Analytics
                              </h1>
                              <p className="text-sm text-muted-foreground mt-1">Detailed insights into your learning journey</p>
                        </div>

                        {/* Summary Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                              {[
                                    { label: 'Avg. Daily Time', value: '2.7h', icon: Clock, color: 'text-blue-500', bg: 'bg-blue-500/10', change: '+12%' },
                                    { label: 'Quiz Accuracy', value: '88%', icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-500/10', change: '+5%' },
                                    { label: 'Concepts Mastered', value: '47', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-500/10', change: '+8' },
                                    { label: 'Weekly Progress', value: '92%', icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10', change: '+3%' },
                              ].map((stat, i) => (
                                    <motion.div
                                          key={stat.label}
                                          initial={{ opacity: 0, y: 15 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          transition={{ delay: i * 0.06 }}
                                          className="bg-card border border-border rounded-2xl p-5"
                                    >
                                          <div className="flex items-center justify-between mb-3">
                                                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                                                      <stat.icon size={20} />
                                                </div>
                                                <span className="text-xs font-bold text-emerald-500">{stat.change}</span>
                                          </div>
                                          <p className="text-2xl font-bold">{stat.value}</p>
                                          <p className="text-xs text-muted-foreground">{stat.label}</p>
                                    </motion.div>
                              ))}
                        </div>

                        {/* Charts Grid */}
                        <div className="grid lg:grid-cols-2 gap-6">
                              {/* Learning Time */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-card border border-border rounded-2xl p-6 space-y-4"
                              >
                                    <div className="flex items-center justify-between">
                                          <h3 className="font-bold flex items-center gap-2">
                                                <Clock size={18} className="text-blue-500" />
                                                Learning Time
                                          </h3>
                                          <span className="text-xs text-muted-foreground">This Week</span>
                                    </div>
                                    <div className="h-64">
                                          <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={analyticsData.learningTime}>
                                                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                                      <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                                                      <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                                                      <Tooltip content={<CustomTooltip />} />
                                                      <Bar dataKey="hours" name="Hours" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                                                </BarChart>
                                          </ResponsiveContainer>
                                    </div>
                              </motion.div>

                              {/* Accuracy Over Time */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="bg-card border border-border rounded-2xl p-6 space-y-4"
                              >
                                    <div className="flex items-center justify-between">
                                          <h3 className="font-bold flex items-center gap-2">
                                                <Target size={18} className="text-emerald-500" />
                                                Accuracy Trend
                                          </h3>
                                          <span className="text-xs text-muted-foreground">Last 8 Weeks</span>
                                    </div>
                                    <div className="h-64">
                                          <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={analyticsData.accuracy}>
                                                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                                      <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                                                      <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" domain={[50, 100]} />
                                                      <Tooltip content={<CustomTooltip />} />
                                                      <Line type="monotone" dataKey="score" name="Score" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={{ r: 4, fill: 'hsl(var(--primary))' }} />
                                                </LineChart>
                                          </ResponsiveContainer>
                                    </div>
                              </motion.div>

                              {/* Concept Mastery */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2 }}
                                    className="bg-card border border-border rounded-2xl p-6 space-y-4"
                              >
                                    <div className="flex items-center justify-between">
                                          <h3 className="font-bold flex items-center gap-2">
                                                <Brain size={18} className="text-purple-500" />
                                                Concept Mastery
                                          </h3>
                                    </div>
                                    <div className="space-y-4">
                                          {analyticsData.conceptMastery.map((item, i) => (
                                                <div key={item.concept} className="space-y-1.5">
                                                      <div className="flex items-center justify-between text-sm">
                                                            <span className="font-medium">{item.concept}</span>
                                                            <span className={`text-xs font-bold ${item.mastery >= 80 ? 'text-emerald-500' : item.mastery >= 60 ? 'text-amber-500' : 'text-red-500'}`}>
                                                                  {item.mastery}%
                                                            </span>
                                                      </div>
                                                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                                            <motion.div
                                                                  initial={{ width: 0 }}
                                                                  animate={{ width: `${item.mastery}%` }}
                                                                  transition={{ duration: 0.8, delay: i * 0.1 }}
                                                                  className={`h-full rounded-full ${item.mastery >= 80 ? 'bg-emerald-500' : item.mastery >= 60 ? 'bg-amber-500' : 'bg-red-500'
                                                                        }`}
                                                            />
                                                      </div>
                                                </div>
                                          ))}
                                    </div>
                              </motion.div>

                              {/* Weekly Progress */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                    className="bg-card border border-border rounded-2xl p-6 space-y-4"
                              >
                                    <div className="flex items-center justify-between">
                                          <h3 className="font-bold flex items-center gap-2">
                                                <TrendingUp size={18} className="text-amber-500" />
                                                Weekly Progress
                                          </h3>
                                          <span className="text-xs text-muted-foreground">Last 6 Weeks</span>
                                    </div>
                                    <div className="h-64">
                                          <ResponsiveContainer width="100%" height="100%">
                                                <AreaChart data={analyticsData.weeklyProgress}>
                                                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                                                      <XAxis dataKey="week" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                                                      <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                                                      <Tooltip content={<CustomTooltip />} />
                                                      <Area type="monotone" dataKey="lessons" name="Lessons" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.1)" strokeWidth={2} />
                                                      <Area type="monotone" dataKey="quizzes" name="Quizzes" stroke="#f59e0b" fill="rgba(245, 158, 11, 0.1)" strokeWidth={2} />
                                                </AreaChart>
                                          </ResponsiveContainer>
                                    </div>
                              </motion.div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
