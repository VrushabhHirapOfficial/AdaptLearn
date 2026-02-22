import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, Clock, Calendar, ArrowRight, Brain, AlertCircle, Loader2, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';

const urgencyConfig = {
      high: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Due Now' },
      medium: { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Due Soon' },
      low: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'On Track' },
};

export default function Revision() {
      const { currentUser } = useAuth();
      const [revisionCards, setRevisionCards] = useState([]);
      const [loading, setLoading] = useState(true);

      useEffect(() => {
            if (!currentUser) return;

            const unsub = onValue(ref(db, `users/${currentUser.uid}/courses`), (snap) => {
                  if (snap.exists()) {
                        const now = Date.now();
                        const list = Object.entries(snap.val())
                              .filter(([id, val]) => val.revisionMetadata)
                              .map(([id, val]) => {
                                    const meta = val.revisionMetadata;
                                    const due = meta.nextRevisionAt;
                                    let urgency = 'low';

                                    if (due <= now) urgency = 'high';
                                    else if (due <= now + (12 * 60 * 60 * 1000)) urgency = 'medium';

                                    return {
                                          id,
                                          concept: val.title,
                                          videoId: val.videoId,
                                          subject: val.category,
                                          lastStudied: meta.lastCompletedAt ? new Date(meta.lastCompletedAt).toLocaleDateString() : 'N/A',
                                          nextRevision: meta.nextRevisionAt ? new Date(meta.nextRevisionAt).toLocaleDateString() : 'N/A',
                                          urgency
                                    };
                              });
                        setRevisionCards(list);
                  }
                  setLoading(false);
            });

            return () => unsub();
      }, [currentUser]);

      const dueCount = revisionCards.filter(c => c.urgency === 'high').length;

      if (loading) {
            return (
                  <DashboardLayout>
                        <div className="flex items-center justify-center min-h-[60vh]">
                              <Loader2 className="animate-spin text-primary" size={32} />
                        </div>
                  </DashboardLayout>
            );
      }

      return (
            <DashboardLayout>
                  <div className="space-y-8">
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div>
                                    <h1 className="text-2xl font-bold flex items-center gap-3">
                                          <History className="text-primary" size={28} />
                                          Spaced Revision
                                    </h1>
                                    <p className="text-sm text-muted-foreground mt-1">Review concepts at the optimal time for maximum retention</p>
                              </div>
                              {dueCount > 0 && (
                                    <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-600 px-4 py-2 rounded-xl text-sm font-semibold">
                                          <AlertCircle size={16} />
                                          {dueCount} concepts due for review
                                    </div>
                              )}
                        </div>

                        {/* Revision Cards Grid */}
                        {revisionCards.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {revisionCards.map((card, i) => {
                                          const urg = urgencyConfig[card.urgency];
                                          return (
                                                <motion.div
                                                      key={card.id}
                                                      initial={{ opacity: 0, y: 15 }}
                                                      animate={{ opacity: 1, y: 0 }}
                                                      transition={{ delay: i * 0.06 }}
                                                      className={`bg-card border ${urg.border} rounded-2xl p-6 space-y-4 hover:shadow-lg transition-all duration-300 flex flex-col`}
                                                >
                                                      <div className="flex items-start justify-between">
                                                            <div className={`w-10 h-10 rounded-xl ${urg.bg} ${urg.color} flex items-center justify-center`}>
                                                                  <Brain size={20} />
                                                            </div>
                                                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${urg.bg} ${urg.color}`}>
                                                                  {urg.label}
                                                            </span>
                                                      </div>

                                                      <div className="flex-1">
                                                            <h3 className="font-bold text-base line-clamp-2">{card.concept}</h3>
                                                            <p className="text-xs text-muted-foreground mt-0.5">{card.subject}</p>
                                                      </div>

                                                      <div className="space-y-2 text-xs text-muted-foreground">
                                                            <div className="flex items-center gap-2">
                                                                  <Clock size={12} />
                                                                  <span>Last studied: {card.lastStudied}</span>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                  <Calendar size={12} />
                                                                  <span>Next revision: <span className={`font-semibold ${urg.color}`}>{card.nextRevision}</span></span>
                                                            </div>
                                                      </div>

                                                      <Link to={`/courses/${card.id}?video_id=${card.videoId}`}>
                                                            <Button
                                                                  className={`w-full rounded-xl text-xs gap-2 ${card.urgency === 'high' ? 'bg-red-500 hover:bg-red-600' : ''}`}
                                                                  variant={card.urgency === 'high' ? 'default' : 'outline'}
                                                            >
                                                                  Revise Now <ArrowRight size={14} />
                                                            </Button>
                                                      </Link>
                                                </motion.div>
                                          );
                                    })}
                              </div>
                        ) : (
                              <div className="text-center py-20 bg-card border border-border rounded-2xl border-dashed">
                                    <BookOpen size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                                    <h3 className="font-bold text-lg">Your Queue is Empty</h3>
                                    <p className="text-muted-foreground text-sm max-w-xs mx-auto mt-1">Complete courses to see them appear here for spaced repetition review.</p>
                                    <Link to="/courses">
                                          <Button className="mt-6 rounded-xl font-bold">Find New Lessons</Button>
                                    </Link>
                              </div>
                        )}
                  </div>
            </DashboardLayout>
      );
}
