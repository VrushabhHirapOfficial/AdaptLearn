import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    BookOpen, TrendingUp, History, AlertCircle, Target, BarChart3,
    ChevronRight, Flame, BrainCircuit, Rocket, CheckCircle2, PlayCircle, GraduationCap, Clock, Youtube, Eye, ThumbsUp, MessageSquare
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { courses as allCourses } from '../data/mockData';
import { fetchYouTubeCourses } from '../data/youtubeApi';
const revisionItems = [
    { id: 1, title: 'React Hooks — useEffect', subject: 'React', time: '2m ago', color: 'bg-blue-500' },
    { id: 2, title: 'SQL Joins & Performance', subject: 'SQL', time: '1h ago', color: 'bg-emerald-500' },
    { id: 3, title: 'Python Decorators', subject: 'Python', time: '3h ago', color: 'bg-yellow-500' },
];

const weakAreas = [
    { id: 1, title: 'Concurrency in Java', score: 42 },
    { id: 2, title: 'Query Optimization', score: 55 },
];

const activityData = [40, 70, 45, 90, 65, 30, 80];
const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Dashboard() {
    const [recommendedVideos, setRecommendedVideos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                // Fetch 6 default videos corresponding to the categories
                setIsLoading(true);
                const results = await fetchYouTubeCourses('', 6, 6);
                setRecommendedVideos(results.items || []);
            } catch (err) {
                console.error("Failed to load dashboard recommendations:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRecommendations();
    }, []);

    return (
        <DashboardLayout>
            <div className="space-y-8">
                {/* Hero Banner + Revision Queue */}
                <div className="grid lg:grid-cols-3 gap-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="lg:col-span-2 bg-gradient-to-br from-primary to-blue-600 rounded-3xl p-8 text-white relative overflow-hidden"
                    >
                        <div className="relative z-10 space-y-4">
                            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Personalized Learning Hub</p>
                            <h1 className="text-3xl lg:text-4xl font-bold max-w-md leading-tight">
                                Ready to master <span className="underline decoration-blue-300">Advanced React</span> today?
                            </h1>
                            <p className="opacity-80 max-w-sm text-sm">Your cognitive pattern shows you're most productive now. Let's tackle the revision queue first.</p>
                            <Link to="/courses">
                                <Button className="bg-white text-primary hover:bg-zinc-100 rounded-xl px-8 w-fit shadow-xl mt-2">
                                    Resume Learning
                                </Button>
                            </Link>
                        </div>
                        <BrainCircuit className="absolute -right-12 -bottom-12 w-64 h-64 opacity-10" />
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-card border border-border rounded-3xl p-6 flex flex-col"
                    >
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="font-bold flex items-center gap-2 text-sm">
                                <History size={18} className="text-primary" />
                                Revision Queue
                            </h3>
                            <span className="text-[10px] font-bold bg-primary/15 text-primary px-2 py-0.5 rounded-full">3 DUE</span>
                        </div>
                        <div className="space-y-4 flex-1">
                            {revisionItems.map((item) => (
                                <div key={item.id} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                        <div>
                                            <p className="text-sm font-semibold group-hover:text-primary transition-colors">{item.title}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase">{item.subject}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">{item.time}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/revision">
                            <Button variant="ghost" className="w-full mt-4 text-primary hover:bg-primary/5 text-xs">
                                Start Smart Review <ChevronRight size={14} className="ml-1" />
                            </Button>
                        </Link>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid lg:grid-cols-4 gap-6">
                    {/* Learning Activity Chart */}
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <BarChart3 className="text-primary" size={20} />
                                Learning Activity
                            </h2>
                            <select className="bg-transparent text-xs text-muted-foreground outline-none border border-border rounded-lg px-2 py-1">
                                <option>This Week</option>
                                <option>Monthly</option>
                            </select>
                        </div>
                        <div className="bg-card border border-border rounded-2xl p-6 h-56 flex items-end justify-between gap-2">
                            {activityData.map((h, i) => (
                                <div key={i} className="flex-1 group relative flex flex-col items-center">
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${h}%` }}
                                        transition={{ duration: 0.6, delay: i * 0.05 }}
                                        className={`w-full rounded-lg transition-colors ${i === 3 ? 'bg-primary' : 'bg-muted hover:bg-primary/40'}`}
                                    />
                                    <span className="text-[10px] text-muted-foreground mt-2 font-semibold">{dayLabels[i]}</span>
                                    <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-[10px] px-2 py-1 rounded-md">
                                        {h}m
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weak Areas */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <AlertCircle className="text-red-500" size={20} />
                            Weak Areas
                        </h2>
                        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                            {weakAreas.map((area) => (
                                <div key={area.id} className="space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold">{area.title}</span>
                                        <span className="text-red-500 font-bold">{area.score}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                                        <div className="h-full bg-red-500 rounded-full" style={{ width: `${area.score}%` }} />
                                    </div>
                                </div>
                            ))}
                            <p className="text-[10px] text-muted-foreground leading-relaxed pt-1">
                                Try <b>Active Recall</b> practice to improve retention on these topics.
                            </p>
                            <Link to="/revision">
                                <Button variant="outline" size="sm" className="w-full text-xs border-red-500/20 text-red-500 hover:bg-red-500/5">
                                    Fix Knowledge Gaps
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Goal Tracker */}
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Target className="text-primary" size={20} />
                            Goal: Full-Stack
                        </h2>
                        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden">
                            <div className="relative z-10 space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center">
                                        <Rocket size={20} />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase">Next Milestone</p>
                                        <p className="text-sm font-bold">React + Spring Boot</p>
                                    </div>
                                </div>
                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                                        React Fundamentals
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <div className="w-3.5 h-3.5 rounded-full border-2 border-primary animate-pulse shrink-0" />
                                        Spring Boot APIs
                                    </div>
                                </div>
                                <Link to="/courses">
                                    <Button className="w-full text-xs py-2 h-9 rounded-xl mt-2">
                                        Continue Roadmap
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recommended Courses */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <GraduationCap className="text-primary" size={22} />
                            Recommended Courses
                        </h2>
                        <Link to="/courses" className="text-sm text-primary hover:underline font-medium flex items-center gap-1">
                            View All <ChevronRight size={16} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                            <div className="col-span-full py-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                <Youtube className="animate-pulse text-red-500/50" size={32} />
                                Loading personalized courses...
                            </div>
                        ) : recommendedVideos.length === 0 ? (
                            <div className="col-span-full text-center py-8">
                                <GraduationCap size={32} className="mx-auto text-muted-foreground/40 mb-2" />
                                <p className="text-muted-foreground text-sm">No recommendations available.</p>
                            </div>
                        ) : (
                            recommendedVideos.map((video, i) => (
                                <motion.div
                                    key={video.id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="group flex flex-col bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:border-primary/30"
                                >
                                    <div className="relative aspect-video overflow-hidden shrink-0 group">
                                        <Link to={`/courses/search?video_id=${video.id}`} className="block w-full h-full">
                                            <img
                                                src={video.thumbnail}
                                                alt={video.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        </Link>
                                        <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded flex items-center gap-1 pointer-events-none">
                                            {video.duration}
                                        </div>
                                    </div>

                                    <div className="p-4 flex flex-col flex-1 space-y-3">
                                        <div className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-border mt-1">
                                                <img src={video.channelAvatar} alt={video.channelName} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="space-y-1">
                                                <h3 className="font-bold line-clamp-2 leading-tight text-sm group-hover:text-primary transition-colors" title={video.title} dangerouslySetInnerHTML={{ __html: video.title }} />
                                                <p className="text-xs text-muted-foreground">{video.channelName}</p>
                                            </div>
                                        </div>

                                        <div className="mt-auto pt-3 border-t border-border/50 space-y-3">
                                            <div className="grid grid-cols-3 gap-2 bg-muted/30 p-2.5 rounded-xl border border-border/40">
                                                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Views">
                                                    <Eye size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.views}</span>
                                                </div>
                                                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Likes">
                                                    <ThumbsUp size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.likes}</span>
                                                </div>
                                                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground" title="Comments">
                                                    <MessageSquare size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.comments}</span>
                                                </div>
                                            </div>
                                            <Link to={`/courses/search?video_id=${video.id}`} className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl flex items-center justify-center gap-2 transition-colors text-sm font-semibold">
                                                <PlayCircle size={18} />
                                                Watch Video
                                            </Link>
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}
