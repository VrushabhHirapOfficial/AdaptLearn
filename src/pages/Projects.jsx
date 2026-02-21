import { motion } from 'framer-motion';
import { FolderKanban, ArrowRight, Layers, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { projects } from '../data/mockData';

const difficultyConfig = {
      Beginner: { color: 'text-emerald-600', bg: 'bg-emerald-500/10' },
      Intermediate: { color: 'text-amber-600', bg: 'bg-amber-500/10' },
      Advanced: { color: 'text-red-600', bg: 'bg-red-500/10' },
};

export default function Projects() {
      return (
            <DashboardLayout>
                  <div className="space-y-8">
                        {/* Header */}
                        <div>
                              <h1 className="text-2xl font-bold flex items-center gap-3">
                                    <FolderKanban className="text-primary" size={28} />
                                    Projects
                              </h1>
                              <p className="text-sm text-muted-foreground mt-1">Apply your knowledge to real-world project challenges</p>
                        </div>

                        {/* Project Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                              {projects.map((project, i) => {
                                    const diff = difficultyConfig[project.difficulty];
                                    return (
                                          <motion.div
                                                key={project.id}
                                                initial={{ opacity: 0, y: 15 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.06 }}
                                                className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group hover:border-primary/30 flex flex-col"
                                          >
                                                {/* Header Accent */}
                                                <div className="h-2 bg-gradient-to-r from-primary to-blue-400" />

                                                <div className="p-6 flex flex-col flex-1">
                                                      <div className="flex items-start justify-between mb-3">
                                                            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                                                                  <Layers size={20} />
                                                            </div>
                                                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${diff.bg} ${diff.color}`}>
                                                                  {project.difficulty}
                                                            </span>
                                                      </div>

                                                      <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors">{project.title}</h3>
                                                      <p className="text-sm text-muted-foreground mb-4 flex-1">{project.description}</p>

                                                      <div className="flex flex-wrap gap-1.5 mb-5">
                                                            {project.skills.map((skill) => (
                                                                  <span key={skill} className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-muted text-muted-foreground">
                                                                        {skill}
                                                                  </span>
                                                            ))}
                                                      </div>

                                                      <Button className="w-full rounded-xl text-xs gap-2">
                                                            <Sparkles size={14} /> Start Project
                                                      </Button>
                                                </div>
                                          </motion.div>
                                    );
                              })}
                        </div>
                  </div>
            </DashboardLayout>
      );
}
