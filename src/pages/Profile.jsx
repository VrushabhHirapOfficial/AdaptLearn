import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, BookOpen, Award, Edit3, Camera, Calendar, Clock, Flame, Trophy, CheckCircle, Loader2 } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { ref, onValue } from 'firebase/database';
import ActivityHeatmap from '../components/profile/ActivityHeatmap';

export default function Profile() {
      const { currentUser } = useAuth();
      const [userData, setUserData] = useState(null);
      const [loading, setLoading] = useState(true);
      const [isEditing, setIsEditing] = useState(false);
      const [editedName, setEditedName] = useState('');
      const [editedEmail, setEditedEmail] = useState('');

      useEffect(() => {
            if (!currentUser) return;
            const userRef = ref(db, `users/${currentUser.uid}`);
            const unsubscribe = onValue(userRef, (snapshot) => {
                  const data = snapshot.val() || {};
                  setUserData(data);
                  setEditedName(data.name || currentUser.displayName || '');
                  setEditedEmail(data.email || currentUser.email || '');
                  setLoading(false);
            });
            return () => unsubscribe();
      }, [currentUser]);

      if (loading) {
            return (
                  <DashboardLayout>
                        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                              <Loader2 className="animate-spin text-primary" size={40} />
                              <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Loading Profile...</p>
                        </div>
                  </DashboardLayout>
            );
      }

      const courses = userData?.courses ? Object.entries(userData.courses).map(([id, val]) => ({ id, ...val })) : [];
      const completedCourses = courses.filter(c => c.progress === 100 || c.status === 'completed');
      const activityNode = userData?.activity || null;

      // Build a set of unique visited dates from either date-keyed or push-ID format
      const getVisitedDates = () => {
            if (!activityNode || typeof activityNode !== 'object') return [];
            const dates = new Set();
            Object.entries(activityNode).forEach(([key, val]) => {
                  if (/^\d{4}-\d{2}-\d{2}$/.test(key)) {
                        dates.add(key);
                        return;
                  }
                  const ts = typeof val === 'object' ? val?.timestamp : null;
                  if (ts) {
                        try {
                              const d = new Date(ts);
                              if (!isNaN(d.getTime())) dates.add(d.toISOString().split('T')[0]);
                        } catch (_) { }
                  }
            });
            return [...dates].sort().reverse();
      };

      // Robust badge icon + title fallback map
      const BADGE_META = {
            'quick-start': { icon: '⚡', label: 'Quick Start' },
            'quick_start': { icon: '⚡', label: 'Quick Start' },
            'quickstart': { icon: '⚡', label: 'Quick Start' },
            'first-quiz': { icon: '🎯', label: 'First Quiz' },
            'first_quiz': { icon: '🎯', label: 'First Quiz' },
            '7-day-streak': { icon: '🔥', label: '7-Day Streak' },
            '7_day_streak': { icon: '🔥', label: '7-Day Streak' },
            'course-complete': { icon: '🎓', label: 'Course Complete' },
            'quiz-master': { icon: '🏆', label: 'Quiz Master' },
            'project-builder': { icon: '🚀', label: 'Project Builder' },
            '30-day-streak': { icon: '💎', label: '30-Day Streak' },
            'night-owl': { icon: '🦉', label: 'Night Owl' },
            'early-bird': { icon: '🌅', label: 'Early Bird' },
      };

      // Normalise badge — val can be: true | number | string | { title, icon, description, ... }
      const badges = userData?.badges
            ? Object.entries(userData.badges)
                  .filter(([, val]) => val !== false && val !== null && val !== undefined)
                  .map(([id, val]) => {
                        const isObj = typeof val === 'object' && val !== null;
                        const rawTitle = isObj ? (val.title || val.name || id) : String(val);
                        const normalKey = id.toLowerCase().replace(/[\s_]/g, '-');
                        const meta = BADGE_META[normalKey] || BADGE_META[rawTitle.toLowerCase().replace(/[\s_]/g, '-')] || {};
                        return {
                              id,
                              title: meta.label || rawTitle,
                              icon: (isObj ? val.icon : null) || meta.icon || '🏅',
                              description: isObj ? (val.description || '') : '',
                              earnedAt: isObj ? val.earnedAt || val.awardedAt : null,
                        };
                  })
            : [];


      // Streak: count consecutive days ending today/yesterday that had a visit
      const calculateStreak = () => {
            const dates = getVisitedDates();
            if (!dates.length) return 0;
            let streak = 0;
            const cur = new Date();
            for (let i = 0; i < 365; i++) {
                  const dateStr = cur.toISOString().split('T')[0];
                  if (dates.includes(dateStr)) {
                        streak++;
                        cur.setDate(cur.getDate() - 1);
                  } else if (i === 0) {
                        // Allow missing today — check yesterday
                        cur.setDate(cur.getDate() - 1);
                        if (!dates.includes(cur.toISOString().split('T')[0])) break;
                  } else {
                        break;
                  }
            }
            return streak;
      };

      const currentStreak = calculateStreak();
      const totalHours = userData?.stats?.totalHours || 0;

      return (
            <DashboardLayout>
                  <div className="space-y-8 max-w-4xl mx-auto">
                        {/* Header */}
                        <div>
                              <h1 className="text-2xl font-bold flex items-center gap-3">
                                    <User className="text-primary" size={28} />
                                    Profile
                              </h1>
                              <p className="text-sm text-muted-foreground mt-1">Manage your account and learning preferences</p>
                        </div>

                        <div className="grid lg:grid-cols-3 gap-6">
                              {/* Profile Card */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="lg:col-span-1 bg-card border border-border rounded-2xl p-6 text-center space-y-4"
                              >
                                    <div className="relative inline-block">
                                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center text-white text-3xl font-bold mx-auto shadow-xl ring-4 ring-primary/10">
                                                {currentUser?.photoURL ? (
                                                      <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full rounded-full object-cover" />
                                                ) : (
                                                      (editedName || 'U').charAt(0).toUpperCase()
                                                )}
                                          </div>
                                          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-card border border-border shadow-md flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                                                <Camera size={14} />
                                          </button>
                                    </div>

                                    <div>
                                          <h2 className="text-xl font-black">{editedName || 'Guest Learner'}</h2>
                                          <p className="text-sm text-muted-foreground">{editedEmail}</p>
                                    </div>

                                    <div className="bg-primary/5 border border-primary/10 rounded-xl px-4 py-2.5 inline-flex items-center gap-2">
                                          <Flame size={14} className="text-orange-500 animate-pulse" />
                                          <span className="text-sm font-bold text-primary">{currentStreak} Day Streak</span>
                                    </div>

                                    <div className="pt-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center justify-center gap-1.5 opacity-60">
                                          <Calendar size={12} />
                                          Joined {userData?.joinedDate || 'Recently'}
                                    </div>
                              </motion.div>

                              {/* Details & Edit */}
                              <motion.div
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="lg:col-span-2 space-y-6"
                              >
                                    {/* Stats */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                          {[
                                                { label: 'Courses', value: courses.length, icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                                                { label: 'Completed', value: completedCourses.length, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                                                { label: 'Streak', value: `${currentStreak}d`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                                                { label: 'Badges', value: badges.length, icon: Trophy, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                                          ].map((stat) => (
                                                <div key={stat.label} className="bg-card border border-border rounded-2xl p-4 text-center hover:scale-105 transition-transform duration-300">
                                                      <div className={`w-8 h-8 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center mx-auto mb-2 shadow-sm`}>
                                                            <stat.icon size={16} />
                                                      </div>
                                                      <p className="text-lg font-black">{stat.value}</p>
                                                      <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{stat.label}</p>
                                                </div>
                                          ))}
                                    </div>

                                    {/* Edit Form */}
                                    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                                          <div className="flex items-center justify-between">
                                                <h3 className="font-black text-sm uppercase tracking-wider">Mastery Overview</h3>
                                                <Button
                                                      onClick={() => setIsEditing(!isEditing)}
                                                      variant="outline"
                                                      size="sm"
                                                      className="rounded-xl gap-2 text-[10px] font-black uppercase tracking-widest h-8"
                                                >
                                                      <Edit3 size={12} /> {isEditing ? 'Save' : 'Edit Profile'}
                                                </Button>
                                          </div>

                                          <div className="grid sm:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Full Name</label>
                                                      {isEditing ? (
                                                            <input
                                                                  value={editedName}
                                                                  onChange={(e) => setEditedName(e.target.value)}
                                                                  className="w-full bg-muted/50 border border-border rounded-xl py-2.5 px-4 text-sm font-medium focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                                                            />
                                                      ) : (
                                                            <p className="text-sm font-black flex items-center gap-2">
                                                                  <User size={14} className="text-primary" /> {editedName || 'Not set'}
                                                            </p>
                                                      )}
                                                </div>
                                                <div className="space-y-2">
                                                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email Address</label>
                                                      <p className="text-sm font-medium flex items-center gap-2 opacity-70">
                                                            <Mail size={14} className="text-muted-foreground" /> {editedEmail}
                                                      </p>
                                                </div>
                                          </div>

                                          {/* Activity Heatmap */}
                                          <div className="pt-2">
                                                <ActivityHeatmap activityNode={activityNode} />
                                          </div>
                                    </div>

                                    {/* Achievements & Completed Courses */}
                                    <div className="grid sm:grid-cols-2 gap-6">
                                          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                                                <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                                                      <Award size={18} className="text-primary" />
                                                      Earned Badges
                                                </h3>
                                                {badges.length > 0 ? (
                                                      <div className="grid grid-cols-3 gap-3">
                                                            {badges.map((badge, i) => (
                                                                  <motion.div
                                                                        key={badge.id}
                                                                        whileHover={{ scale: 1.08, y: -3 }}
                                                                        title={badge.description || badge.title}
                                                                        className="flex flex-col items-center gap-1.5 p-3 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 cursor-help group shadow-sm hover:shadow-md hover:shadow-primary/10 transition-shadow"
                                                                  >
                                                                        <span className="text-2xl drop-shadow">{badge.icon}</span>
                                                                        <span className="text-[8px] font-black text-center leading-tight uppercase tracking-tighter text-primary/80">{badge.title}</span>
                                                                        {badge.earnedAt && (
                                                                              <span className="text-[7px] text-muted-foreground opacity-60 font-medium">
                                                                                    {new Date(badge.earnedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                                              </span>
                                                                        )}
                                                                  </motion.div>
                                                            ))}
                                                      </div>
                                                ) : (
                                                      <div className="text-center py-6 opacity-40">
                                                            <Award size={32} className="mx-auto mb-2 text-muted-foreground" />
                                                            <p className="text-[10px] font-black uppercase">No badges earned yet</p>
                                                      </div>
                                                )}
                                          </div>

                                          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                                                <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                                                      <CheckCircle size={18} className="text-emerald-500" />
                                                      Completions
                                                </h3>
                                                {completedCourses.length > 0 ? (
                                                      <div className="space-y-3">
                                                            {completedCourses.map((course) => (
                                                                  <div key={course.id} className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-500/5 border border-emerald-500/10">
                                                                        <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                                                                              <CheckCircle size={16} />
                                                                        </div>
                                                                        <div className="overflow-hidden">
                                                                              <p className="text-xs font-black truncate">{course.title}</p>
                                                                              <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Mastered</p>
                                                                        </div>
                                                                  </div>
                                                            ))}
                                                      </div>
                                                ) : (
                                                      <div className="text-center py-6 opacity-40">
                                                            <BookOpen size={32} className="mx-auto mb-2 text-muted-foreground" />
                                                            <p className="text-[10px] font-black uppercase">No courses completed</p>
                                                      </div>
                                                )}
                                          </div>
                                    </div>
                              </motion.div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
