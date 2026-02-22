import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import { motion } from 'framer-motion';
import { PlayCircle, ThumbsUp, Eye, MessageSquare, ChevronRight, GraduationCap, ArrowLeft, Youtube } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function CourseRecommendation() {
    const [searchParams] = useSearchParams();
    const courseId = searchParams.get('course_id') || 'java_101';
    const { currentUser } = useAuth();
    const [quizData, setQuizData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [recommendations, setRecommendations] = useState([]);

    useEffect(() => {
        const fetchQuizResult = async () => {
            if (!currentUser) {
                console.log("No current user found in Recommendation page");
                return;
            }
            try {
                console.log("Fetching quiz results for user:", currentUser.uid);
                const quizRef = ref(db, 'quiz_result');
                const snapshot = await get(quizRef);

                if (snapshot.exists()) {
                    const data = snapshot.val();
                    console.log("Raw quiz data from DB:", data);

                    // Convert to array and filter manually to avoid index issues
                    const allResults = Object.values(data);
                    const userResults = allResults.filter(res =>
                        String(res.uid) === String(currentUser.uid) &&
                        String(res.course_id) === String(courseId)
                    );

                    console.log(`Found ${userResults.length} results for course ${courseId}`);

                    if (userResults.length > 0) {
                        // Get the latest result
                        const latest = userResults.sort((a, b) => new Date(b.attempted_at) - new Date(a.attempted_at))[0];
                        console.log("Selected latest result:", latest);
                        setQuizData(latest);
                        generateRecommendations(latest);
                    } else {
                        console.log("No matching results found for this specific course and UID");
                        setQuizData(null);
                    }
                } else {
                    console.log("The 'quiz_result' collection is empty or doesn't exist");
                    setQuizData(null);
                }
            } catch (error) {
                console.error("Error fetching quiz result:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchQuizResult();
    }, [currentUser, courseId]);

    const generateRecommendations = (data) => {
        const courseName = data.course_id.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        const tech = data.course_id.split('_')[0].charAt(0).toUpperCase() + data.course_id.split('_')[0].slice(1);

        const recommendationsByCourse = {
            java: [
                { title: `Complete Java for ${data.level}s (2026)`, views: '2.5M', likes: '120K', comments: '5.2K', engagement: '99%' },
                { title: `Mastering Java ${data.level === 'beginner' ? 'Basics' : 'Advanced Concepts'}`, views: '1.1M', likes: '55K', comments: '2.8K', engagement: '97%' },
                { title: `${tech} Design Patterns for ${data.type_of_learning} Learners`, views: '800K', likes: '42K', comments: '1.9K', engagement: '95%' },
                { title: `Java Interview Prep: ${data.level} Level`, views: '600K', likes: '35K', comments: '1.5K', engagement: '94%' },
                { title: `Building Production Grade ${tech} Apps`, views: '450K', likes: '28K', comments: '1.1K', engagement: '92%' },
            ],
            react: [
                { title: `Modern React with ${data.level} Patterns`, views: '1.8M', likes: '95K', comments: '4.1K', engagement: '98%' },
                { title: `React Performance Tuning (Intermediate/Advance)`, views: '950K', likes: '48K', comments: '2.2K', engagement: '96%' },
                { title: `Full Stack React & ${data.type_of_learning === 'video' ? 'Node.js' : 'Tailwind'} Masterclass`, views: '750K', likes: '38K', comments: '1.7K', engagement: '95%' },
                { title: `React Custom Hooks for ${data.level}s`, views: '550K', likes: '32K', comments: '1.4K', engagement: '94%' },
                { title: `Industry Standard React Folder Structure`, views: '400K', likes: '25K', comments: '900', engagement: '91%' },
            ],
            dsa: [
                { title: `Cracking the ${tech} Interview for ${data.level}s`, views: '3.2M', likes: '150K', comments: '6.5K', engagement: '99%' },
                { title: `Big O Notation & Complexity: ${data.type_of_learning} Guide`, views: '1.5M', likes: '72K', comments: '3.1K', engagement: '98%' },
                { title: `${tech} Mastery: Linked Lists to Graphs`, views: '1.2M', likes: '65K', comments: '2.8K', engagement: '97%' },
                { title: `Dynamic Programming for ${data.level}s`, views: '900K', likes: '52K', comments: '2.1K', engagement: '96%' },
                { title: `Recursion Explained for ${data.level}s`, views: '700K', likes: '42K', comments: '1.8K', engagement: '95%' },
            ],
            python: [
                { title: `Python for Data Science (${tech}) Masterclass`, views: '2.1M', likes: '110K', comments: '4.8K', engagement: '98%' },
                { title: `Automation with Python for ${data.level}s`, views: '1.3M', likes: '65K', comments: '2.9K', engagement: '97%' },
                { title: `Advanced Python: Decorators & Generators`, views: '900K', likes: '52K', comments: '2.1K', engagement: '96%' },
                { title: `Python Web Scraping Tutorial (${data.type_of_learning})`, views: '750K', likes: '42K', comments: '1.8K', engagement: '95%' },
                { title: `Building REST APIs with Python & Flask`, views: '550K', likes: '35K', comments: '1.5K', engagement: '94%' },
            ],
            system_design: [
                { title: `Scalable System Design for ${data.level}s`, views: '1.9M', likes: '98K', comments: '4.2K', engagement: '98%' },
                { title: `Load Balancers & Caching Explained (${data.type_of_learning})`, views: '1.2M', likes: '65K', comments: '2.7K', engagement: '97%' },
                { title: `Microservices vs Monolith: ${tech} View`, views: '950K', likes: '52K', comments: '2.2K', engagement: '96%' },
                { title: `Database Sharding & Replication Masterclass`, views: '800K', likes: '45K', comments: '1.9K', engagement: '95%' },
                { title: `System Design Interview Roadmap (2026)`, views: '650K', likes: '38K', comments: '1.6K', engagement: '94%' },
            ],
            default: [
                { title: `${tech} Fundamentals for ${data.level}s`, views: '1.2M', likes: '45K', comments: '2.1K', engagement: '98%', channelName: 'TechAcademy', channelAvatar: 'https://i.pravatar.cc/150?u=tech' },
                { title: `Advanced ${tech} Concepts & Architecture`, views: '850K', likes: '32K', comments: '1.5K', engagement: '95%', channelName: 'CodeMastery', channelAvatar: 'https://i.pravatar.cc/150?u=code' },
                { title: `Mastering ${tech}: ${data.type_of_learning} Guide`, views: '500K', likes: '28K', comments: '1.2K', engagement: '94%', channelName: 'DevDaily', channelAvatar: 'https://i.pravatar.cc/150?u=dev' },
                { title: `${tech} Problem Solving Patterns`, views: '420K', likes: '21K', comments: '950', engagement: '92%', channelName: 'LogicFirst', channelAvatar: 'https://i.pravatar.cc/150?u=logic' },
                { title: `Industry Standard ${tech} Projects`, views: '300K', likes: '18K', comments: '800', engagement: '90%', channelName: 'BuildWithMe', channelAvatar: 'https://i.pravatar.cc/150?u=build' },
            ]
        };

        const javaChannels = ['JavaDev Essentials', 'Programming Simplified', 'Backend Basics', 'Java Guru', 'Software Engineering Today'];
        const reactChannels = ['React Rocks', 'Component Central', 'Modern Frontend', 'Vite & Spice', 'JS Juggernaut'];
        const dsaChannels = ['Algo Avenue', 'Data Structures Pro', 'Interview Ace', 'LeetCode Lovers', 'CS Fundamentals'];
        const pythonChannels = ['Python Power', 'Snake Script', 'Data Science Dojo', 'PyPro Tips', 'Automation Station'];
        const systemChannels = ['Architect Insights', 'Scaling Systems', 'Distributed Dev', 'System Design School', 'Lego Logic'];

        const channelSets = { java: javaChannels, react: reactChannels, dsa: dsaChannels, python: pythonChannels, system_design: systemChannels };
        const techKey = data.course_id.split('_')[0].toLowerCase();
        const templates = recommendationsByCourse[techKey] || recommendationsByCourse.default;
        const currentChannels = channelSets[techKey] || ['Educator HUB', 'Skill Share', 'Pro Dev', 'Code Camp', 'Dev Guru'];

        const generated = templates.map((template, i) => {
            const thumbIds = [
                '1498050108023-c5249f4df085', // code
                '1517694712202-14dd9538aa97', // laptop
                '1555066931-4365d14bab8c', // coding
                '1587620962725-abab7fe55159', // monitors
                '1516116216624-53e697fedbea'  // hardware
            ];

            // Mock YouTube IDs for demonstration
            const mockVideoIds = ['-0X78S6xSTo', 'W6NZfCO5SIk', 'T03P75G7N6E', 'Yfko9xQJ40E', '9SSTmQO9W2Q'];

            return {
                id: i + 1,
                ...template,
                channelName: template.channelName || currentChannels[i],
                channelAvatar: template.channelAvatar || `https://i.pravatar.cc/150?u=${currentChannels[i].replace(/\s/g, '')}`,
                thumbnail: `https://images.unsplash.com/photo-${thumbIds[i]}?auto=format&fit=crop&q=80&w=800`,
                duration: ['15:20', '22:45', '12:10', '18:30', '25:15'][i],
                publishedAt: ['2 days ago', '1 week ago', '1 month ago', '3 days ago', '2 weeks ago'][i],
                videoId: mockVideoIds[i]
            };
        });

        setRecommendations(generated);
    };

    if (loading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-6xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard">
                            <Button variant="ghost" size="icon" className="rounded-full">
                                <ArrowLeft size={20} />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Personalized Recommendations</h1>
                            <p className="text-muted-foreground flex items-center gap-2">
                                Based on your <span className="text-primary font-semibold">{courseId.replace('_', ' ').toUpperCase()}</span> quiz performance
                            </p>
                        </div>
                    </div>
                </div>

                {!quizData ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card border-2 border-dashed border-border rounded-3xl p-12 text-center space-y-4"
                    >
                        <GraduationCap size={64} className="mx-auto text-muted-foreground opacity-20" />
                        <h2 className="text-xl font-bold">No Recent Quiz Found</h2>
                        <p className="text-muted-foreground max-w-sm mx-auto">
                            We couldn't find a recent quiz result for this course. Take a quick assessment to get personalized learning recommendations.
                        </p>
                        <Link to="/quiz">
                            <Button className="rounded-xl px-8 py-6 h-auto text-lg mt-4">
                                Start Assessment <ChevronRight className="ml-2" />
                            </Button>
                        </Link>
                    </motion.div>
                ) : (
                    <>
                        {/* Summary Card */}
                        <div className="grid md:grid-cols-4 gap-6">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-gradient-to-br from-primary to-blue-600 rounded-3xl p-6 text-white md:col-span-1 flex flex-col justify-between"
                            >
                                <div className="space-y-4">
                                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">Skill Level</p>
                                    <h2 className="text-3xl font-bold capitalize">{quizData.level}</h2>
                                    <div className="inline-block px-3 py-1 bg-white/20 rounded-full text-xs font-semibold">
                                        Score: {quizData.score}%
                                    </div>
                                </div>
                                <GraduationCap size={80} className="self-end opacity-20 -mb-4 -mr-4" />
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-card border border-border rounded-3xl p-6 md:col-span-3 grid grid-cols-2 md:grid-cols-3 gap-6"
                            >
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Preferred Style</p>
                                    <p className="text-lg font-bold capitalize text-primary">{quizData.type_of_learning}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Last Attempt</p>
                                    <p className="text-lg font-bold">{new Date(quizData.attempted_at).toLocaleDateString()}</p>
                                </div>
                                <div className="space-y-1 col-span-2 md:col-span-1">
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Recommendation Status</p>
                                    <div className="flex items-center gap-2 text-emerald-500 font-bold">
                                        <Youtube size={18} /> Optimized
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Video Grid */}
                        <section className="space-y-6">
                            <div className="flex items-center justify-between">
                                <h2 className="text-2xl font-bold flex items-center gap-2">
                                    <Youtube className="text-red-500" />
                                    Top 5 Recommended Curated for You
                                </h2>
                                <span className="text-xs text-muted-foreground font-medium">Sorted by highest engagement</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {recommendations.map((video, i) => (
                                    <motion.div
                                        key={video.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.1 }}
                                        className="group bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:border-primary/30"
                                    >
                                        <div className="relative aspect-video overflow-hidden">
                                            <img
                                                src={video.thumbnail}
                                                alt={video.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <PlayCircle size={48} className="text-white fill-white/20" />
                                            </div>
                                            <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[10px] font-bold rounded">
                                                {video.duration}
                                            </div>
                                        </div>
                                        <div className="p-4 space-y-4">
                                            <div className="flex gap-3">
                                                <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-border">
                                                    <img src={video.channelAvatar} alt={video.channelName} className="w-full h-full object-cover" />
                                                </div>
                                                <div className="space-y-1">
                                                    <h3 className="font-bold line-clamp-2 leading-snug group-hover:text-primary transition-colors h-10 text-sm">
                                                        {video.title}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                        <span className="font-medium hover:text-foreground cursor-pointer">{video.channelName}</span>
                                                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                                                        <span>{video.publishedAt}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 pb-2 bg-muted/30 p-3 rounded-xl border border-border/40">
                                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                    <Eye size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.views}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground text-right justify-end">
                                                    <ThumbsUp size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.likes}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                                    <MessageSquare size={12} className="text-primary" />
                                                    <span className="font-semibold text-foreground/80">{video.comments}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-500 justify-end">
                                                    {video.engagement} Match
                                                </div>
                                            </div>

                                            <Link to={`/courses/${courseId}${video.videoId ? `?video_id=${video.videoId}` : ''}`}>
                                                <Button className="w-full rounded-xl py-2 h-9 text-xs font-bold">
                                                    Watch on YouTube
                                                </Button>
                                            </Link>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </section>
                    </>
                )}
            </div>
        </DashboardLayout>
    );
}
