import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, TrendingUp, History, AlertCircle, Target, BarChart3,
    ChevronRight, Flame, BrainCircuit, Rocket, CheckCircle2, PlayCircle, GraduationCap, Clock, Youtube, Eye, ThumbsUp, MessageSquare, Zap, Trophy, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import { fetchYouTubeCourses } from '../data/youtubeApi';
import { Button } from '../components/ui/Button';

export default function Dashboard() {
    const { currentUser } = useAuth();
    const [recommendedVideos, setRecommendedVideos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [courses, setCourses] = useState([]);
    const [stats, setStats] = useState({});
    const [lastCourse, setLastCourse] = useState(null);

    // 1. Fetch Real Data from Unified Nodes
    useEffect(() => {
        if (!currentUser) return;

        const path = `users/${currentUser.uid}`;

        // Courses & Revision Queue
        const coursesUnsub = onValue(ref(db, `${path}/courses`), (snap) => {
            if (snap.exists()) {
                const list = Object.entries(snap.val()).map(([id, val]) => ({ id, ...val }));
                setCourses(list);
                const sorted = [...list].sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
                setLastCourse(sorted[0]);
            }
        });

        // Stats
        const statsUnsub = onValue(ref(db, `${path}/stats`), (snap) => {
            if (snap.exists()) setStats(snap.val());
        });

        return () => {
            coursesUnsub();
            statsUnsub();
        };
    }, [currentUser]);

    // 2. Weekly Recommendations
    useEffect(() => {
        const fetchRecommendations = async () => {
            try {
                setIsLoading(true);
                const results = await fetchYouTubeCourses('', 6, 6);
                setRecommendedVideos(results.items || []);
            } catch (err) {
                console.error("Dashboard Recommendations Error:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRecommendations();
    }, []);

    const revisionItems = courses
        .filter(c => c.revisionMetadata?.needsRevision)
        .slice(0, 3);

    const activityData = [40, 70, 45, 90, 65, 30, 80];
    const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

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
                                {lastCourse?.title
                                    ? `Ready to continue ${lastCourse.title.split(' ')[0]}?`
                                    : "Ready to start your first course today?"}
                            </h1>
                            <p className="opacity-80 max-w-sm text-sm">
                                {revisionItems.length > 0
                                    ? `You have ${revisionItems.length} concepts waiting for review. Let's maximize your retention.`
                                    : "Your cognitive patterns look great. Keep up the momentum!"}
                            </p>
                            <Link to={lastCourse ? `/courses/${lastCourse.id}${lastCourse.videoId ? `?video_id=${lastCourse.videoId}` : ''}` : "/courses"}>
                                <Button className="bg-white text-primary hover:bg-zinc-100 rounded-xl px-8 w-fit shadow-xl mt-2 font-bold">
                                    {lastCourse ? "Resume Learning" : "Start Learning"}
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
                            {revisionItems.length > 0 && (
                                <span className="text-[10px] font-bold bg-amber-500/15 text-amber-600 px-2 py-0.5 rounded-full">
                                    {revisionItems.length} DUE
                                </span>
                            )}
                        </div>
                        <div className="space-y-4 flex-1">
                            {revisionItems.length > 0 ? revisionItems.map((item) => (
                                <Link key={item.id} to={`/courses/${item.id}${item.videoId ? `?video_id=${item.videoId}` : ''}`} className="flex items-center justify-between group cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-amber-500" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold group-hover:text-primary transition-colors truncate">{item.title}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase">{item.category}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-muted-foreground whitespace-nowrap">NOW</span>
                                </Link>
                            )) : (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-50">
                                    <CheckCircle2 size={32} className="text-emerald-500" />
                                    <p className="text-xs font-medium">All caught up!</p>
                                </div>
                            )}
                        </div>
                        <Link to="/my-learning">
                            <Button variant="ghost" className="w-full mt-4 text-primary hover:bg-primary/5 text-xs font-bold">
                                View Learning Wall <ChevronRight size={14} className="ml-1" />
                            </Button>
                        </Link>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <BarChart3 className="text-primary" size={20} />
                                Learning Activity
                            </h2>
                            <select className="bg-transparent text-xs text-muted-foreground outline-none border border-border rounded-lg px-2 py-1">
                                <option>Current Track</option>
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
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Target className="text-primary" size={20} />
                            Your Progress
                        </h2>
                        <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <Trophy size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-black">{stats.coursesCompleted || 0}</p>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Completed</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                    <Zap size={24} />
                                </div>
                                <div>
                                    <p className="text-2xl font-black">{stats.badges || 0}</p>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Badges</p>
                                </div>
                            </div>
                            <Link to="/profile">
                                <Button variant="outline" className="w-full text-xs rounded-xl h-10 font-bold border-primary/20 text-primary hover:bg-primary/5">
                                    Full Biography
                                </Button>
                            </Link>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Rocket className="text-primary" size={20} />
                            Current Goal
                        </h2>
                        <div className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden h-full flex flex-col justify-between">
                            <div className="space-y-3">
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Mastery Level</p>
                                <h3 className="text-lg font-bold leading-tight">{lastCourse ? lastCourse.title : "Pick a Course"}</h3>
                                <div className="space-y-2 pt-2">
                                    <div className="flex justify-between text-[10px] font-bold">
                                        <span>Progress</span>
                                        <span>{lastCourse?.progress || 0}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                                        <div className="h-full bg-primary rounded-full" style={{ width: `${lastCourse?.progress || 0}%` }} />
                                    </div>
                                </div>
                            </div>
                            <Link to="/courses" className="mt-6">
                                <Button className="w-full text-xs py-2 h-10 rounded-xl font-bold">
                                    Browse All
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Recommended Courses */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <GraduationCap className="text-primary" size={22} />
                            Curated Recommendations
                        </h2>
                        <Link to="/courses" className="text-sm text-primary hover:underline font-bold flex items-center gap-1">
                            Explore All <ChevronRight size={16} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                            <div className="col-span-full py-12 flex flex-col items-center gap-3">
                                <Loader2 className="animate-spin text-primary" size={32} />
                                <p className="text-xs text-muted-foreground font-medium">Scoring videos with AI...</p>
                            </div>
                        ) : recommendedVideos.map((video, i) => (
                            <motion.div
                                key={video.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="group flex flex-col bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:border-primary/30"
                            >
                                <div className="relative aspect-video overflow-hidden group">
                                    <Link to={`/pre-quiz?video_id=${video.id}&title=${encodeURIComponent(video.title)}`} className="block w-full h-full">
                                        <img
                                            src={video.thumbnail}
                                            alt={video.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </Link>
                                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded">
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

                                    <div className="mt-auto pt-3 border-t border-border/50">
                                        <Link to={`/pre-quiz?video_id=${video.id}&title=${encodeURIComponent(video.title)}`}>
                                            <Button className="w-full py-2.5 bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground rounded-xl flex items-center justify-center gap-2 transition-colors text-sm font-bold h-10">
                                                <PlayCircle size={18} />
                                                Start Learning
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>
            </div>
        </DashboardLayout>
    );
}
