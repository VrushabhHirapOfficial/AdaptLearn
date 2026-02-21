import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { testimonials } from '../../data/mockData';

export default function Testimonials() {
      return (
            <section className="py-24 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.01] dark:via-white/[0.01] to-transparent pointer-events-none" />
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
                        <div className="text-center mb-16">
                              <motion.h2
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                              >
                                    Loved by Students Worldwide
                              </motion.h2>
                              <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    viewport={{ once: true }}
                                    className="mt-4 text-lg text-foreground/40"
                              >
                                    See what our learners have to say about their experience.
                              </motion.p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                              {testimonials.map((t, i) => (
                                    <motion.div
                                          key={t.id}
                                          initial={{ opacity: 0, y: 30 }}
                                          whileInView={{ opacity: 1, y: 0 }}
                                          transition={{ delay: i * 0.15 }}
                                          viewport={{ once: true }}
                                          className="relative bg-card border border-border rounded-2xl p-8 hover:border-foreground/[0.15] transition-all duration-300 group"
                                    >
                                          <Quote size={32} className="text-foreground/[0.06] absolute top-6 right-6" />
                                          <div className="flex items-center gap-1 mb-4">
                                                {[...Array(5)].map((_, j) => (
                                                      <Star key={j} size={14} className="fill-foreground/30 text-foreground/30" />
                                                ))}
                                          </div>
                                          <p className="text-foreground/50 leading-relaxed mb-6 text-sm">
                                                "{t.quote}"
                                          </p>
                                          <div className="flex items-center gap-3 pt-4 border-t border-border">
                                                <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold shrink-0">
                                                      {t.initials}
                                                </div>
                                                <div>
                                                      <p className="font-semibold text-sm">{t.name}</p>
                                                      <p className="text-xs text-foreground/40">{t.role}</p>
                                                </div>
                                          </div>
                                    </motion.div>
                              ))}
                        </div>
                  </div>
            </section>
      );
}
