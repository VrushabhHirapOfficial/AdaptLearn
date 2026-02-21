import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
      Play, Volume2, FileText, BookOpen,
      ChevronRight, CheckCircle2, Circle, PlayCircle, StickyNote,
      ArrowLeft, Loader2, Brain, Zap
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { courseDetail, courses } from '../data/mockData';
import { chapterQuizData } from '../data/chapterData';
import ChapterQuiz from '../components/interactive/ChapterQuiz';

export default function CourseDetail() {
      const { id } = useParams();
      const [searchParams] = useSearchParams();
      const videoId = searchParams.get('video_id');
      const [activeTab, setActiveTab] = useState('transcript');
      const [notes, setNotes] = useState(courseDetail.notes);

      const [transcriptData, setTranscriptData] = useState(null);
      const [loadingTranscript, setLoadingTranscript] = useState(false);
      const [currentTime, setCurrentTime] = useState(0);
      const playerRef = useRef(null);
      const transcriptContainerRef = useRef(null);
      const [isPlayerReady, setIsPlayerReady] = useState(false);

      // ── Chapter Quiz state ───────────────────────────────────────
      const [quizOpen, setQuizOpen] = useState(true);           // mandatory: open on mount
      const [quizDone, setQuizDone] = useState(false);           // lock until complete
      const [quizMode, setQuizMode] = useState('pre');
      const [postChapterId, setPostChapterId] = useState(null);

      const course = courses.find(c => c.id === id) || courses[0];

      // ── Dynamic Video Topics (Mocking AI Transcript Analysis) ──
      const [videoTopics, setVideoTopics] = useState([]);

      useEffect(() => {
            if (videoId) {
                  // This mocks the response from a backend AI analyzing the video transcript
                  setVideoTopics([
                        {
                              id: 'topic_1',
                              title: 'Introduction & Core Concepts',
                              videoStartTime: 0,
                              questions: [
                                    { id: 't1_q1', question: 'What is the primary concept introduced at the beginning of this video?', options: ['Database Management', 'UI Rendering Basics', 'Server Hosting', 'CSS Animations'], correct: 1 },
                                    { id: 't1_q2', question: 'Why is the Virtual DOM important?', options: ['It slows down rendering', 'It directly alters the database', 'It enables efficient UI updates', 'It replaces JavaScript'], correct: 2 },
                                    { id: 't1_q3', question: 'Which syntax extension is heavily featured?', options: ['TSX', 'HTML5', 'JSX', 'XML'], correct: 2 },
                                    { id: 't1_q4', question: 'How are components typically defined in modern development as shown?', options: ['As Plain HTML', 'As Functions', 'As JSON Objects', 'As SQL Queries'], correct: 1 },
                                    { id: 't1_q5', question: 'What is the main advantage of component-based architecture?', options: ['Reusability', 'Larger file sizes', 'Harder debugging', 'Slower load times'], correct: 0 },
                              ]
                        },
                        {
                              id: 'topic_2',
                              title: 'State Flow & Data Handling',
                              videoStartTime: 420, // 7 mins in
                              questions: [
                                    { id: 't2_q1', question: 'How is data passed down the component tree?', options: ['Through State', 'Through Props', 'Through CSS', 'Through the Window object'], correct: 1 },
                                    { id: 't2_q2', question: 'Which concept manages local component memory?', options: ['State', 'Props', 'HTML Classes', 'External APIs'], correct: 0 },
                                    { id: 't2_q3', question: 'Can Props be mutated directly by the receiving child?', options: ['Yes, always', 'Only in strict mode', 'No, they are read-only', 'Yes, using let instead of const'], correct: 2 },
                                    { id: 't2_q4', question: 'What triggers a component re-render?', options: ['Scrolling the page', 'Changes in State or Props', 'Clicking any button', 'Hovering an image'], correct: 1 },
                                    { id: 't2_q5', question: 'What is "lifting state up"?', options: ['Hosting apps in the cloud', 'Moving state to a common ancestor', 'Deleting state', 'Using Redux globally'], correct: 1 },
                              ]
                        },
                        {
                              id: 'topic_3',
                              title: 'Advanced Implementation Patterns',
                              videoStartTime: 1250, // 20.8 mins in
                              questions: [
                                    { id: 't3_q1', question: 'Which lifecycle or effect hook is used for side effects?', options: ['useState', 'useContext', 'useEffect', 'useReducer'], correct: 2 },
                                    { id: 't3_q2', question: 'What does an empty dependency array [] mean in an effect?', options: ['Runs on every render', 'Runs only once on mount', 'Runs every second', 'Throws an error'], correct: 1 },
                                    { id: 't3_q3', question: 'How do you prevent unnecessary re-renders of child components?', options: ['React.memo', 'useState', 'CSS display: none', 'Removing props'], correct: 0 },
                                    { id: 't3_q4', question: 'What is the best way to handle global theming data?', options: ['Prop drilling 10 levels deep', 'Context API', 'Local Storage parsing on every render', 'URL query parameters'], correct: 1 },
                                    { id: 't3_q5', question: 'How should you lazily load a component?', options: ['Using setTimeout', 'React.lazy & Suspense', 'Using an iframe', 'Fetching JS as text and eval()'], correct: 1 },
                              ]
                        }
                  ]);
            }
      }, [videoId]);

      // 1. Load YouTube IFrame API
      useEffect(() => {
            if (!videoId) return;

            const initPlayer = () => {
                  if (playerRef.current && typeof playerRef.current.destroy === 'function') {
                        playerRef.current.destroy();
                  }

                  playerRef.current = new window.YT.Player('youtube-player', {
                        videoId: videoId,
                        events: {
                              'onReady': () => setIsPlayerReady(true),
                        },
                  });
            };

            if (window.YT && window.YT.Player) {
                  initPlayer();
            } else {
                  window.onYouTubeIframeAPIReady = initPlayer;

                  if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
                        const script = document.createElement('script');
                        script.src = 'https://www.youtube.com/iframe_api';
                        document.body.appendChild(script);
                  }
            }
      }, [videoId]);

      // 2. Fetch Transcript
      useEffect(() => {
            if (!videoId) return;

            const fetchTranscript = async () => {
                  setLoadingTranscript(true);
                  try {
                        const response = await fetch(`http://localhost:3000/transcript?videoId=${videoId}`);
                        const data = await response.json();
                        setTranscriptData(data.transcript);
                  } catch (error) {
                        console.error("Error fetching transcript:", error);
                  } finally {
                        setLoadingTranscript(false);
                  }
            };

            fetchTranscript();
      }, [videoId]);

      // 3. Sync Logic: Poll current time
      useEffect(() => {
            let interval;
            if (isPlayerReady && playerRef.current) {
                  interval = setInterval(() => {
                        try {
                              const time = playerRef.current.getCurrentTime();
                              setCurrentTime(time);
                        } catch (e) {
                              // Player might not be ready for calls yet
                        }
                  }, 500);
            }
            return () => clearInterval(interval);
      }, [isPlayerReady]);

      // 3.1. Auto-scroll active transcript segment
      useEffect(() => {
            if (activeTab === 'transcript' && transcriptData && transcriptContainerRef.current) {
                  const activeElement = transcriptContainerRef.current.querySelector('.active-segment');
                  if (activeElement) {
                        activeElement.scrollIntoView({
                              behavior: 'smooth',
                              block: 'center'
                        });
                  }
            }
      }, [currentTime, activeTab, transcriptData]);

      // 4. Seek Handler — used by ChapterQuiz to jump to the right video position
      const seekTo = (seconds) => {
            if (playerRef.current && isPlayerReady) {
                  playerRef.current.seekTo(seconds, true);
                  playerRef.current.playVideo();
            }
      };

      // ── Open pre-chapter quiz ────────────────────────────────────
      const openPreQuiz = () => {
            setQuizMode('pre');
            setPostChapterId(null);
            setQuizOpen(true);
      };

      // ── Called by ChapterQuiz when user finishes results (any action) ──
      const handleQuizClose = () => {
            setQuizOpen(false);
            setQuizDone(true);
      };

      // ── Open end-of-topic quiz for a specific topic ─────────
      const openPostQuiz = (chapterId) => {
            setQuizMode('post');
            setPostChapterId(chapterId);
            setQuizOpen(true);
      };

      const tabs = [
            { id: 'transcript', label: 'Transcript', icon: FileText },
            { id: 'concepts', label: 'Video Topics', icon: Brain },
            { id: 'notes', label: 'Notes', icon: StickyNote },
      ];

      return (
            <DashboardLayout>
                  <ChapterQuiz
                        chapters={videoTopics}
                        isOpen={quizOpen}
                        mode={quizMode}
                        mandatory={!quizDone && quizMode === 'pre'}
                        preSelectedId={postChapterId}
                        onSeek={seekTo}
                        onClose={handleQuizClose}
                  />

                  <div className="space-y-6">
                        {/* Back Navigation */}
                        <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                              <ArrowLeft size={16} />
                              Back to Courses
                        </Link>

                        <div className="grid lg:grid-cols-3 gap-6">
                              {/* Main Content */}
                              <div className="lg:col-span-2 space-y-6">
                                    {/* ── Post-quiz retake banner (only shown after quiz is done) ── */}
                                    {quizDone && (
                                          <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-center gap-4 p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20"
                                          >
                                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                                                      <Brain size={22} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                      <p className="font-bold text-sm text-emerald-600 dark:text-emerald-400">Knowledge Check Completed ✓</p>
                                                      <p className="text-xs text-muted-foreground">You can retake any topic quiz to test your knowledge.</p>
                                                </div>
                                                <Button onClick={openPreQuiz} variant="outline" className="shrink-0 rounded-xl px-5 py-3 text-sm">
                                                      Retake <Zap size={14} className="ml-1.5 fill-current" />
                                                </Button>
                                          </motion.div>
                                    )}

                                    {/* Video Player */}
                                    {videoId ? (
                                          <motion.div
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="relative bg-black rounded-3xl overflow-hidden aspect-video border border-border/50 shadow-2xl flex items-center justify-center p-0"
                                          >
                                                <div id="youtube-player" className="w-full h-full" />
                                          </motion.div>
                                    ) : (
                                          <motion.div
                                                initial={{ opacity: 0, y: 15 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video flex items-center justify-center group cursor-pointer"
                                          >
                                                <div className={`absolute inset-0 bg-gradient-to-br ${course.color} opacity-20`} />
                                                <div className="relative z-10 text-center">
                                                      <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                                                            <Play size={32} className="text-white ml-1" />
                                                      </div>
                                                      <p className="text-white/60 text-sm">{course.title}</p>
                                                </div>
                                          </motion.div>
                                    )}

                                    {/* Course Title */}
                                    <div>
                                          <h1 className="text-2xl font-bold">{course.title}</h1>
                                          <p className="text-sm text-muted-foreground mt-1">{course.description}</p>
                                    </div>

                                    {/* Tabs */}
                                    <div className="border-b border-border">
                                          <div className="flex gap-1">
                                                {tabs.map((tab) => (
                                                      <button
                                                            key={tab.id}
                                                            onClick={() => setActiveTab(tab.id)}
                                                            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${activeTab === tab.id
                                                                  ? 'border-primary text-primary'
                                                                  : 'border-transparent text-muted-foreground hover:text-foreground'
                                                                  }`}
                                                      >
                                                            <tab.icon size={16} />
                                                            {tab.label}
                                                      </button>
                                                ))}
                                          </div>
                                    </div>

                                    {/* Tab Content */}
                                    <motion.div
                                          key={activeTab}
                                          initial={{ opacity: 0, y: 10 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          className="bg-card border border-border rounded-2xl p-6 min-h-[300px]"
                                    >
                                          {/* Transcript */}
                                          {activeTab === 'transcript' && (
                                                <div className="space-y-1 relative">
                                                      {loadingTranscript ? (
                                                            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground space-y-4">
                                                                  <Loader2 className="animate-spin" size={32} />
                                                                  <p className="text-sm">Fetching real-time transcript...</p>
                                                            </div>
                                                      ) : transcriptData ? (
                                                            <div className="space-y-2 h-[400px] overflow-y-auto pr-2 custom-scrollbar" ref={transcriptContainerRef}>
                                                                  {transcriptData.map((item, idx) => {
                                                                        const isActive = currentTime >= item.start && currentTime < (item.start + item.duration + 0.5);
                                                                        return (
                                                                              <motion.div
                                                                                    key={idx}
                                                                                    animate={{
                                                                                          backgroundColor: isActive ? 'rgba(var(--primary-rgb), 0.1)' : 'transparent',
                                                                                          scale: isActive ? 1.01 : 1
                                                                                    }}
                                                                                    onClick={() => seekTo(item.start)}
                                                                                    className={`p-3 rounded-xl cursor-pointer transition-all border ${isActive ? 'active-segment border-primary/30 shadow-sm' : 'border-transparent hover:bg-accent/50'}`}
                                                                              >
                                                                                    <div className="flex gap-4">
                                                                                          <span className={`text-[10px] font-bold py-1 px-2 rounded-md h-fit ${isActive ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>
                                                                                                {Math.floor(item.start / 60)}:{String(Math.floor(item.start % 60)).padStart(2, '0')}
                                                                                          </span>
                                                                                          <p className={`text-sm leading-relaxed ${isActive ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>
                                                                                                {item.text}
                                                                                          </p>
                                                                                    </div>
                                                                              </motion.div>
                                                                        );
                                                                  })}
                                                            </div>
                                                      ) : (
                                                            <div className="py-12 text-center text-muted-foreground">
                                                                  <FileText size={48} className="mx-auto mb-4 opacity-20" />
                                                                  <p>No transcript available for this video.</p>
                                                            </div>
                                                      )}
                                                </div>
                                          )}

                                          {/* Topics (Concepts) — with End-of-Topic Quiz button */}
                                          {activeTab === 'concepts' && (
                                                <div className="space-y-2">
                                                      <p className="text-xs text-muted-foreground font-medium mb-4">
                                                            Select a topic you claim to know to test your knowledge, or click <strong>Topic Quiz</strong> after finishing it.
                                                      </p>
                                                      {videoTopics.map((ch, idx) => {
                                                            const completed = false;
                                                            return (
                                                                  <div
                                                                        key={ch.id}
                                                                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition-colors group cursor-pointer"
                                                                  >
                                                                        {/* Topic number + seek */}
                                                                        <button
                                                                              onClick={() => seekTo(ch.videoStartTime)}
                                                                              className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-black shrink-0 hover:bg-primary hover:text-white transition-all"
                                                                              title={`Jump to ${ch.title}`}
                                                                        >
                                                                              {completed ? <CheckCircle2 size={14} /> : idx + 1}
                                                                        </button>

                                                                        <span className={`text-sm font-medium flex-1 ${completed ? 'text-muted-foreground line-through' : ''}`}>
                                                                              {ch.title}
                                                                        </span>

                                                                        <span className="text-[10px] text-muted-foreground font-mono opacity-60 shrink-0">
                                                                              {Math.floor(ch.videoStartTime / 60)}:{String(ch.videoStartTime % 60).padStart(2, '0')}
                                                                        </span>

                                                                        {/* End-of-topic quiz trigger */}
                                                                        <button
                                                                              onClick={(e) => { e.stopPropagation(); openPostQuiz(ch.id); }}
                                                                              className="shrink-0 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg bg-secondary border border-border hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all opacity-0 group-hover:opacity-100"
                                                                        >
                                                                              Topic Quiz
                                                                        </button>
                                                                  </div>
                                                            );
                                                      })}
                                                </div>
                                          )}

                                          {/* Notes */}
                                          {activeTab === 'notes' && (
                                                <div>
                                                      <textarea
                                                            value={notes}
                                                            onChange={(e) => setNotes(e.target.value)}
                                                            placeholder="Type your notes here..."
                                                            className="w-full h-48 bg-transparent text-sm resize-none outline-none placeholder:text-muted-foreground/50"
                                                      />
                                                </div>
                                          )}
                                    </motion.div>
                              </div>

                              {/* Right Sidebar */}
                              <div className="space-y-6">
                                    {/* Progress */}
                                    <motion.div
                                          initial={{ opacity: 0, x: 20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          className="bg-card border border-border rounded-2xl p-6 space-y-4"
                                    >
                                          <h3 className="font-bold text-sm">Course Progress</h3>
                                          <div className="flex items-center justify-center">
                                                <div className="relative w-32 h-32">
                                                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                                                            <circle cx="60" cy="60" r="50" stroke="currentColor" className="text-muted/30" strokeWidth="10" fill="none" />
                                                            <circle cx="60" cy="60" r="50" stroke="url(#grad)" strokeWidth="10" fill="none"
                                                                  strokeDasharray={`${courseDetail.progress * 3.14} 314`} strokeLinecap="round" />
                                                            <defs>
                                                                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                                        <stop offset="0%" stopColor="hsl(var(--primary))" />
                                                                        <stop offset="100%" stopColor="#60a5fa" />
                                                                  </linearGradient>
                                                            </defs>
                                                      </svg>
                                                      <div className="absolute inset-0 flex items-center justify-center">
                                                            <span className="text-2xl font-bold">{courseDetail.progress}%</span>
                                                      </div>
                                                </div>
                                          </div>
                                          <div className="text-center text-xs text-muted-foreground">
                                                {videoTopics.length} core concepts identified
                                          </div>
                                    </motion.div>

                                    {/* Recommended Videos */}
                                    <motion.div
                                          initial={{ opacity: 0, x: 20 }}
                                          animate={{ opacity: 1, x: 0 }}
                                          transition={{ delay: 0.1 }}
                                          className="bg-card border border-border rounded-2xl p-6 space-y-4"
                                    >
                                          <h3 className="font-bold text-sm">Up Next</h3>
                                          <div className="space-y-3">
                                                {courseDetail.recommendedVideos.map((video) => (
                                                      <Link
                                                            key={video.id}
                                                            to={`/courses/${id}?video_id=${video.id}`}
                                                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-accent transition-colors cursor-pointer group"
                                                      >
                                                            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                                                                  <PlayCircle size={18} />
                                                            </div>
                                                            <div className="min-w-0">
                                                                  <p className="text-sm font-medium truncate">{video.title}</p>
                                                                  <p className="text-[10px] text-muted-foreground">{video.duration}</p>
                                                            </div>
                                                      </Link>
                                                ))}
                                          </div>
                                    </motion.div>
                              </div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
