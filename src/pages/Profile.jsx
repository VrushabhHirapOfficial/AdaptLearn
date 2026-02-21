import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, BookOpen, Award, Edit3, Camera, Calendar, Clock, Flame, Trophy } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { userProfile } from '../data/mockData';

export default function Profile() {
      const [isEditing, setIsEditing] = useState(false);
      const [name, setName] = useState(userProfile.name);
      const [email, setEmail] = useState(userProfile.email);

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
                                          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center text-white text-3xl font-bold mx-auto">
                                                {userProfile.initials}
                                          </div>
                                          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-card border border-border shadow-md flex items-center justify-center text-muted-foreground hover:text-primary transition-colors">
                                                <Camera size={14} />
                                          </button>
                                    </div>

                                    <div>
                                          <h2 className="text-xl font-bold">{name}</h2>
                                          <p className="text-sm text-muted-foreground">{email}</p>
                                    </div>

                                    <div className="bg-primary/5 border border-primary/10 rounded-xl px-4 py-2.5 inline-flex items-center gap-2">
                                          <BookOpen size={14} className="text-primary" />
                                          <span className="text-sm font-semibold text-primary">{userProfile.learningStyle}</span>
                                    </div>

                                    <div className="pt-2 text-xs text-muted-foreground flex items-center justify-center gap-1.5">
                                          <Calendar size={12} />
                                          Joined {userProfile.joinedDate}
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
                                                { label: 'Courses', value: userProfile.coursesEnrolled, icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                                                { label: 'Total Hours', value: userProfile.totalHours, icon: Clock, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                                                { label: 'Current Streak', value: `${userProfile.currentStreak}d`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-500/10' },
                                                { label: 'Best Streak', value: `${userProfile.longestStreak}d`, icon: Trophy, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                                          ].map((stat) => (
                                                <div key={stat.label} className="bg-card border border-border rounded-2xl p-4 text-center">
                                                      <div className={`w-8 h-8 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center mx-auto mb-2`}>
                                                            <stat.icon size={16} />
                                                      </div>
                                                      <p className="text-lg font-bold">{stat.value}</p>
                                                      <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                                                </div>
                                          ))}
                                    </div>

                                    {/* Edit Form */}
                                    <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                                          <div className="flex items-center justify-between">
                                                <h3 className="font-bold">Personal Information</h3>
                                                <Button
                                                      onClick={() => setIsEditing(!isEditing)}
                                                      variant="outline"
                                                      size="sm"
                                                      className="rounded-xl gap-2 text-xs"
                                                >
                                                      <Edit3 size={14} /> {isEditing ? 'Save' : 'Edit Profile'}
                                                </Button>
                                          </div>

                                          <div className="grid sm:grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                      <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
                                                      {isEditing ? (
                                                            <input
                                                                  value={name}
                                                                  onChange={(e) => setName(e.target.value)}
                                                                  className="w-full bg-muted/50 border border-border rounded-xl py-2.5 px-4 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                                                            />
                                                      ) : (
                                                            <p className="text-sm font-medium flex items-center gap-2">
                                                                  <User size={14} className="text-muted-foreground" /> {name}
                                                            </p>
                                                      )}
                                                </div>
                                                <div className="space-y-2">
                                                      <label className="text-xs font-semibold text-muted-foreground">Email</label>
                                                      {isEditing ? (
                                                            <input
                                                                  value={email}
                                                                  onChange={(e) => setEmail(e.target.value)}
                                                                  className="w-full bg-muted/50 border border-border rounded-xl py-2.5 px-4 text-sm focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                                                            />
                                                      ) : (
                                                            <p className="text-sm font-medium flex items-center gap-2">
                                                                  <Mail size={14} className="text-muted-foreground" /> {email}
                                                            </p>
                                                      )}
                                                </div>
                                                <div className="space-y-2">
                                                      <label className="text-xs font-semibold text-muted-foreground">Learning Style</label>
                                                      <p className="text-sm font-medium flex items-center gap-2">
                                                            <BookOpen size={14} className="text-muted-foreground" /> {userProfile.learningStyle}
                                                      </p>
                                                </div>
                                                <div className="space-y-2">
                                                      <label className="text-xs font-semibold text-muted-foreground">Member Since</label>
                                                      <p className="text-sm font-medium flex items-center gap-2">
                                                            <Calendar size={14} className="text-muted-foreground" /> {userProfile.joinedDate}
                                                      </p>
                                                </div>
                                          </div>
                                    </div>

                                    {/* Achievements */}
                                    <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                                          <h3 className="font-bold flex items-center gap-2">
                                                <Award size={18} className="text-primary" />
                                                Achievements
                                          </h3>
                                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                                                {userProfile.achievements.map((badge) => (
                                                      <motion.div
                                                            key={badge.id}
                                                            whileHover={{ scale: 1.1 }}
                                                            className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${badge.earned
                                                                        ? 'bg-primary/5 border border-primary/10'
                                                                        : 'bg-muted/30 border border-border opacity-40 grayscale'
                                                                  }`}
                                                      >
                                                            <span className="text-2xl">{badge.icon}</span>
                                                            <span className="text-[9px] font-semibold text-center leading-tight">{badge.title}</span>
                                                      </motion.div>
                                                ))}
                                          </div>
                                    </div>
                              </motion.div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
