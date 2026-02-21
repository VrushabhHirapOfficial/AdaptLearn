import { motion } from 'framer-motion';
import { History, Clock, Calendar, ArrowRight, Brain, AlertCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { revisionCards } from '../data/mockData';

const urgencyConfig = {
      high: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', label: 'Due Now' },
      medium: { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20', label: 'Due Soon' },
      low: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', label: 'On Track' },
};

export default function Revision() {
      const dueCount = revisionCards.filter(c => c.urgency === 'high').length;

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
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                              {revisionCards.map((card, i) => {
                                    const urg = urgencyConfig[card.urgency];
                                    return (
                                          <motion.div
                                                key={card.id}
                                                initial={{ opacity: 0, y: 15 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.06 }}
                                                className={`bg-card border ${urg.border} rounded-2xl p-6 space-y-4 hover:shadow-lg transition-all duration-300`}
                                          >
                                                <div className="flex items-start justify-between">
                                                      <div className={`w-10 h-10 rounded-xl ${urg.bg} ${urg.color} flex items-center justify-center`}>
                                                            <Brain size={20} />
                                                      </div>
                                                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${urg.bg} ${urg.color}`}>
                                                            {urg.label}
                                                      </span>
                                                </div>

                                                <div>
                                                      <h3 className="font-bold text-base">{card.concept}</h3>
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

                                                <Button
                                                      className={`w-full rounded-xl text-xs gap-2 ${card.urgency === 'high' ? 'bg-red-500 hover:bg-red-600' : ''
                                                            }`}
                                                      variant={card.urgency === 'high' ? 'default' : 'outline'}
                                                >
                                                      Revise Now <ArrowRight size={14} />
                                                </Button>
                                          </motion.div>
                                    );
                              })}
                        </div>
                  </div>
            </DashboardLayout>
      );
}
