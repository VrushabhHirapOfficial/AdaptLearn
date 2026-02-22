import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ref, get, update, set, push, onValue, serverTimestamp } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
      Play, Volume2, FileText, BookOpen,
      ChevronRight, CheckCircle2, Circle, PlayCircle, StickyNote,
      ArrowLeft, Loader2, Brain, Clock, Download, Sparkles, RefreshCw, Zap
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProgressBar from '../components/ui/ProgressBar';
import { Button } from '../components/ui/Button';
import { courses } from '../data/mockData';
import { generateNotesFromTranscript } from '../services/geminiService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeToSeconds(str) {
      const parts = str.split(':').map(Number);
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return 0;
}

function formatTime(secs) {
      const h = Math.floor(secs / 3600);
      const m = Math.floor((secs % 3600) / 60);
      const s = Math.floor(secs % 60);
      if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      return `${m}:${String(s).padStart(2, '0')}`;
}

function parseChapters(description) {
      const lines = description.split('\n');
      const chapters = [];
      const TS_RE = /^[\s•\-–]*(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/;
      for (const rawLine of lines) {
            const m = rawLine.match(TS_RE);
            if (!m) continue;
            const startTime = timeToSeconds(m[1]);
            let title = m[2].trim().replace(/\s{2,}/g, ' ').replace(/[\s:,\-–]+$/, '').trim();
            if (title.length > 1) {
                  chapters.push({ id: `ch_${startTime}`, title, startTime });
            }
      }
      return chapters.length >= 2 ? chapters : [];
}

function generateFallbackChapters() {
      return [
            { id: 'ch_0', title: 'Introduction', startTime: 0 },
            { id: 'ch_300', title: 'Core Concepts', startTime: 300 },
            { id: 'ch_900', title: 'Practical Examples', startTime: 900 },
            { id: 'ch_1800', title: 'Advanced Topics', startTime: 1800 },
            { id: 'ch_2700', title: 'Summary & Next Steps', startTime: 2700 },
      ];
}

export default function CourseDetail() {
      const { id: courseId } = useParams();
      const [searchParams] = useSearchParams();
      const videoId = searchParams.get('video_id');
      const [activeTab, setActiveTab] = useState('transcript');
      const { currentUser } = useAuth();
      const course = courses.find(c => c.id === courseId) || { id: courseId, title: searchParams.get('title') || 'Custom Course', category: 'General', color: 'from-primary to-blue-600' };

      // Player & Sync Refs
      const playerRef = useRef(null);
      const hasTrackedStartRef = useRef(false);
      const videoTopicsRef = useRef([]);
      const completedChaptersRef = useRef(new Set());
      const transcriptContainerRef = useRef(null);
      const initialSeekDoneRef = useRef(false);
      const lastSavedTimeRef = useRef(0);

      // State
      const [aiNotes, setAiNotes] = useState('');
      const [generatingNotes, setGeneratingNotes] = useState(false);
      const [notesGenerated, setNotesGenerated] = useState(false);
      const [transcriptData, setTranscriptData] = useState(null);
      const [loadingTranscript, setLoadingTranscript] = useState(false);
      const [currentTime, setCurrentTime] = useState(0);
      const [isBookmarked, setIsBookmarked] = useState(false);
      const [playerActive, setPlayerActive] = useState(false);
      const [videoTopics, setVideoTopics] = useState([]);
      const [completedChaptersState, setCompletedChaptersState] = useState(new Set());
      const [resumeTime, setResumeTime] = useState(0);

      // Database Paths (Unified under courseId)
      const userPath = currentUser ? `users/${currentUser.uid}` : '';
      const coursePath = `${userPath}/courses/${courseId}`;

      // 1. Fetch Chapters from YouTube
      useEffect(() => {
            if (!videoId) return;
            const YT_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
            const fetchChapters = async () => {
                  try {
                        const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YT_KEY}`);
                        const data = await res.json();
                        const description = data?.items?.[0]?.snippet?.description || '';
                        const parsed = parseChapters(description);
                        const finalChapters = parsed.length > 0 ? parsed : generateFallbackChapters();
                        setVideoTopics(finalChapters);
                        videoTopicsRef.current = finalChapters;
                  } catch (err) {
                        const fallback = generateFallbackChapters();
                        setVideoTopics(fallback);
                        videoTopicsRef.current = fallback;
                  }
            };
            fetchChapters();
      }, [videoId]);

      // 2. Sync Existing Data from Firebase (Unified Node)
      useEffect(() => {
            if (!currentUser || !courseId) return;

            const unsub = onValue(ref(db, coursePath), (snapshot) => {
                  if (snapshot.exists()) {
                        const data = snapshot.val();

                        // Load completed chapters
                        if (data.chapters) {
                              const chapterIds = new Set(Object.keys(data.chapters));
                              completedChaptersRef.current = chapterIds;
                              setCompletedChaptersState(chapterIds);
                        }

                        // Load Resume Time (only if videoId matches)
                        if (data.videoId === videoId && data.lastTime > 0 && !initialSeekDoneRef.current) {
                              setResumeTime(data.lastTime);
                              lastSavedTimeRef.current = data.lastTime;
                        } else if (data.videoId !== videoId) {
                              // Video changed - clear local ephemeral state but keep chapter state for the course
                              lastSavedTimeRef.current = 0;
                              setResumeTime(0);
                        }
                  }
            });

            return () => unsub();
      }, [currentUser, courseId, videoId, coursePath]);

      // 3. Track Activity (Unified under courses node)
      const trackVideoStart = async () => {
            if (!currentUser || hasTrackedStartRef.current) return;
            try {
                  hasTrackedStartRef.current = true;
                  const now = serverTimestamp();

                  // Update Unified Course Record
                  const courseData = {
                        id: courseId,
                        title: course.title,
                        category: course.category,
                        videoId: videoId,
                        lastAccessed: now,
                        status: 'in-progress',
                        uid: currentUser.uid,
                        color: course.color,
                        // Don't overwrite progress/chapters if they exist
                  };

                  const courseSnap = await get(ref(db, coursePath));
                  if (!courseSnap.exists()) {
                        courseData.progress = 0;
                        courseData.enrolledAt = now;
                        await set(ref(db, coursePath), courseData);
                  } else {
                        await update(ref(db, coursePath), {
                              videoId,
                              lastAccessed: now,
                              status: 'in-progress'
                        });
                  }

                  // Badge System
                  const badgesRef = ref(db, `${userPath}/badges`);
                  const badgesSnap = await get(badgesRef);
                  const hasQuickStart = badgesSnap.exists() && Object.values(badgesSnap.val()).some(b => b.id === 'quick-start');
                  if (!hasQuickStart) {
                        await push(badgesRef, {
                              id: 'quick-start',
                              title: 'Quick Start',
                              description: 'Started your first lesson!',
                              earnedAt: now,
                              icon: 'Zap',
                              uid: currentUser.uid
                        });
                        const statsRef = ref(db, `${userPath}/stats`);
                        const currentStats = (await get(statsRef)).val() || {};
                        await update(statsRef, { badges: (currentStats.badges || 0) + 1 });
                  }

                  // Log Activity
                  await push(ref(db, `${userPath}/activity`), {
                        action: 'Watching',
                        detail: course.title,
                        course: course.category,
                        time: now,
                        uid: currentUser.uid
                  });
            } catch (err) {
                  console.error("Firebase Track Start Error:", err);
                  hasTrackedStartRef.current = false;
            }
      };

      // 4. Milestone & Time Sync (Unified)
      const updatePlaybackData = async (time) => {
            if (!currentUser) return;

            // Periodic Time Sync (Every 10s)
            if (Math.abs(time - lastSavedTimeRef.current) >= 10) {
                  lastSavedTimeRef.current = time;
                  try {
                        await update(ref(db, coursePath), {
                              lastTime: time,
                              lastAccessed: serverTimestamp()
                        });
                  } catch (err) { console.error("Firebase Time Sync Error:", err); }
            }

            // Chapter Milestones
            const chapters = videoTopicsRef.current;
            for (let i = 0; i < chapters.length; i++) {
                  const ch = chapters[i];
                  const nextCh = chapters[i + 1];
                  const threshold = nextCh ? nextCh.startTime - 5 : ch.startTime + 15;

                  if (time >= threshold && !completedChaptersRef.current.has(ch.id)) {
                        completedChaptersRef.current.add(ch.id);
                        setCompletedChaptersState(new Set(completedChaptersRef.current));
                        try {
                              await update(ref(db, `${coursePath}/chapters/` + ch.id), {
                                    title: ch.title,
                                    completedAt: serverTimestamp(),
                                    startTime: ch.startTime,
                                    uid: currentUser.uid
                              });
                              // Update progress based on chapters completed
                              const prog = Math.min(100, Math.round((completedChaptersRef.current.size / chapters.length) * 100));
                              await update(ref(db, coursePath), { progress: prog });
                        } catch (err) { console.error("Firebase Chapter Update Error:", err); }
                  }
            }
      };

      // Player Initialization
      useEffect(() => {
            if (!videoId || !playerActive) return;
            let pollInterval = null;

            const initPlayer = () => {
                  playerRef.current = new window.YT.Player('youtube-player', {
                        videoId: videoId,
                        playerVars: { autoplay: 1, rel: 0, modestbranding: 1 },
                        events: {
                              'onReady': (e) => {
                                    if (lastSavedTimeRef.current > 0 && !initialSeekDoneRef.current) {
                                          e.target.seekTo(lastSavedTimeRef.current, true);
                                          initialSeekDoneRef.current = true;
                                    }
                                    e.target.playVideo();
                              },
                              'onStateChange': (e) => {
                                    if (e.data === 1) { // PLAYING
                                          trackVideoStart();
                                          clearInterval(pollInterval);
                                          pollInterval = setInterval(() => {
                                                const t = playerRef.current?.getCurrentTime?.();
                                                if (typeof t === 'number') {
                                                      const secs = Math.floor(t);
                                                      setCurrentTime(secs);
                                                      updatePlaybackData(secs);
                                                }
                                          }, 1000);
                                    } else { clearInterval(pollInterval); }
                              },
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
            return () => clearInterval(pollInterval);
      }, [videoId, playerActive, currentUser, courseId]);

      const markVideoAsCompleted = async () => {
            if (!currentUser) return;
            try {
                  const now = Date.now();
                  const nextRevision = now + (24 * 60 * 60 * 1000);
                  const ts = serverTimestamp();

                  await update(ref(db, coursePath), {
                        status: 'completed',
                        progress: 100,
                        completedAt: ts,
                        lastTime: 0,
                        revisionMetadata: {
                              lastCompletedAt: ts,
                              nextRevisionAt: nextRevision,
                              revisionCount: 0,
                              needsRevision: true
                        }
                  });

                  const statsRef = ref(db, `${userPath}/stats`);
                  const snap = await get(statsRef);
                  const s = snap.val() || {};
                  await update(statsRef, { coursesCompleted: (s.coursesCompleted || 0) + 1 });

                  await push(ref(db, `${userPath}/activity`), {
                        action: 'Mastered Course',
                        detail: course.title,
                        course: course.category,
                        time: ts,
                        uid: currentUser.uid
                  });

                  alert("Incredible work! Course archived and added to your revision schedule.");
            } catch (err) { console.error(err); }
      };

      // ── Transcript & Notes Logic ──────────────────────────────────────────

      useEffect(() => {
            if (!videoId) return;
            const fetchTranscript = async () => {
                  setLoadingTranscript(true);
                  try {
                        const response = await fetch(`http://localhost:3000/transcript?videoId=${videoId}`);
                        const data = await response.json();
                        if (Array.isArray(data.transcript)) {
                              setTranscriptData(data.transcript);
                        } else if (Array.isArray(data)) {
                              setTranscriptData(data);
                        } else {
                              setTranscriptData([]);
                        }
                  } catch (err) {
                        console.error("Transcript fetch error:", err);
                        setTranscriptData([]);
                  }
                  finally { setLoadingTranscript(false); }
            };
            fetchTranscript();
      }, [videoId]);

      useEffect(() => {
            if (transcriptData?.length && !notesGenerated && !generatingNotes) handleGenerateNotes();
      }, [transcriptData]);

      useEffect(() => {
            if (activeTab === 'transcript' && transcriptData && transcriptContainerRef.current) {
                  const active = transcriptContainerRef.current.querySelector('.active-segment');
                  if (active) active.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
      }, [currentTime, activeTab, transcriptData]);

      const seekTo = (secs) => {
            if (playerRef.current?.seekTo) {
                  playerRef.current.seekTo(secs, true);
                  playerRef.current.playVideo();
            }
      };

      const handleGenerateNotes = async () => {
            if (!transcriptData?.length) return;
            setGeneratingNotes(true);
            try {
                  const res = await generateNotesFromTranscript(transcriptData, course.title);
                  setAiNotes(res);
                  setNotesGenerated(true);
            } catch (err) { console.error(err); }
            finally { setGeneratingNotes(false); }
      };

      const handleDownloadPDF = async () => {
            const el = document.getElementById('lecture-notes-content');
            if (!el || !aiNotes) return;
            setGeneratingNotes(true);
            try {
                  const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
                  const pdf = new jsPDF('p', 'mm', 'a4');
                  const pdfWidth = pdf.internal.pageSize.getWidth();
                  const ratio = pdfWidth / canvas.width;
                  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 10, pdfWidth, canvas.height * ratio);
                  pdf.save(`${course.title.replace(/\s+/g, '_')}_Guide.pdf`);
            } catch (err) { console.error(err); }
            finally { setGeneratingNotes(false); }
      };

      const renderMarkdown = (text) => {
            return text.split('\n').map((line, i) => {
                  if (line.startsWith('# ')) return <h1 key={i} className="text-xl font-bold mt-4 mb-2 text-slate-900">{line.slice(2)}</h1>;
                  if (line.startsWith('## ')) return <h2 key={i} className="text-base font-bold mt-5 mb-2 text-primary border-b border-primary/20 pb-1">{line.slice(3)}</h2>;
                  if (line.startsWith('### ')) return <h3 key={i} className="text-sm font-semibold mt-3 mb-1 text-slate-800">{line.slice(4)}</h3>;
                  if (line.startsWith('- ') || line.startsWith('* ')) {
                        const content = line.slice(2).replace(/\*\*(.+?)\*\*/g, '$1');
                        return <div key={i} className="flex gap-2 my-1"><span className="text-primary mt-1">•</span><span className="text-sm text-slate-600 leading-relaxed">{content}</span></div>;
                  }
                  if (line.trim() === '') return <div key={i} className="h-2" />;
                  const parts = line.split(/(\*\*[^*]+\*\*)/);
                  return (
                        <p key={i} className="text-sm text-slate-600 leading-relaxed my-1">
                              {parts.map((p, j) => p.startsWith('**') ? <strong key={j} className="text-slate-900">{p.slice(2, -2)}</strong> : p)}
                        </p>
                  );
            });
      };

      return (
            <DashboardLayout>
                  <div className="space-y-6">
                        <Link to="/courses" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                              <ArrowLeft size={16} /> Back to Courses
                        </Link>

                        <div className="grid lg:grid-cols-3 gap-6">
                              <div className="lg:col-span-2 space-y-6">
                                    <motion.div
                                          initial={{ opacity: 0, scale: 0.98 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          className="relative aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl group border border-border/50"
                                    >
                                          {!playerActive && (
                                                <button onClick={() => setPlayerActive(true)} className="absolute inset-0 w-full h-full group focus:outline-none z-10">
                                                      <img
                                                            src={`https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`}
                                                            onError={e => { e.currentTarget.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`; }}
                                                            alt="Poster"
                                                            className="w-full h-full object-cover opacity-80"
                                                      />
                                                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                                                            <div className="w-20 h-20 rounded-full bg-primary/90 flex items-center justify-center shadow-2xl shadow-primary/40 group-hover:scale-110 transition-all">
                                                                  <Play size={34} className="text-white ml-1.5" fill="white" />
                                                            </div>
                                                            <div className="text-center">
                                                                  <p className="text-white text-sm font-bold tracking-wider uppercase bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">Resume Learning</p>
                                                                  {resumeTime > 0 && <p className="text-white/70 text-[11px] mt-2 font-medium">Continue from {formatTime(resumeTime)}</p>}
                                                            </div>
                                                      </div>
                                                </button>
                                          )}
                                          <div id="youtube-player" className={`w-full h-full ${playerActive ? 'block' : 'hidden'}`} />
                                    </motion.div>

                                    <div className="flex justify-between items-start gap-4">
                                          <div className="flex-1">
                                                <h1 className="text-2xl font-bold text-foreground tracking-tight">{course.title}</h1>
                                                <p className="text-sm text-muted-foreground mt-1 max-w-2xl">{course.description || "In-depth video analysis and learning path."}</p>
                                          </div>
                                          <button onClick={() => setIsBookmarked(!isBookmarked)} className={`p-3 rounded-2xl border transition-all ${isBookmarked ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-card border-border text-muted-foreground'}`}>
                                                <StickyNote size={20} fill={isBookmarked ? "currentColor" : "none"} />
                                          </button>
                                    </div>

                                    <div className="flex gap-2 p-1 bg-muted/30 rounded-2xl w-fit">
                                          {[
                                                { id: 'transcript', label: 'Transcript', icon: FileText },
                                                { id: 'concepts', label: 'Chapters', icon: Brain },
                                                { id: 'notes', label: 'Study Guide', icon: StickyNote },
                                          ].map((tab) => (
                                                <button
                                                      key={tab.id}
                                                      onClick={() => setActiveTab(tab.id)}
                                                      className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-all ${activeTab === tab.id ? 'bg-card text-primary shadow-sm' : 'text-muted-foreground hover:bg-muted/50'}`}
                                                >
                                                      <tab.icon size={16} /> {tab.label}
                                                </button>
                                          ))}
                                    </div>

                                    <motion.div
                                          key={activeTab}
                                          initial={{ opacity: 0, y: 10 }}
                                          animate={{ opacity: 1, y: 0 }}
                                          className="bg-card border border-border rounded-3xl p-6 min-h-[400px] shadow-sm relative no-scrollbar"
                                    >
                                          {activeTab === 'transcript' && (
                                                <div className="space-y-2 h-[500px] overflow-y-auto pr-2 custom-scrollbar" ref={transcriptContainerRef}>
                                                      {loadingTranscript && <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground"><Loader2 className="animate-spin text-primary" size={32} /><p className="text-xs">Live transcription...</p></div>}
                                                      {Array.isArray(transcriptData) && transcriptData.map((item, idx) => {
                                                            const active = currentTime >= item.start && currentTime < (item.start + item.duration + 0.5);
                                                            return (
                                                                  <div key={idx} onClick={() => seekTo(item.start)} className={`p-3 rounded-2xl cursor-pointer transition-all border ${active ? 'active-segment border-primary/30 bg-primary/5' : 'border-transparent hover:bg-muted/30'}`}>
                                                                        <div className="flex gap-4">
                                                                              <span className={`text-[10px] font-bold py-1 px-2 rounded-lg h-fit ${active ? 'bg-primary text-white' : 'bg-muted'}`}>{formatTime(item.start)}</span>
                                                                              <p className={`text-sm leading-relaxed ${active ? 'text-foreground font-semibold' : 'text-muted-foreground'}`}>{item.text}</p>
                                                                        </div>
                                                                  </div>
                                                            );
                                                      })}
                                                </div>
                                          )}

                                          {activeTab === 'concepts' && (
                                                <div className="space-y-4">
                                                      <div className="flex justify-between px-1 text-sm font-bold">
                                                            <span>Lecture Mastery</span>
                                                            <span className="text-primary">{completedChaptersState.size} / {videoTopics.length} Milestones</span>
                                                      </div>
                                                      <ProgressBar value={videoTopics.length > 0 ? (completedChaptersState.size / videoTopics.length) * 100 : 0} size="sm" gradient />
                                                      <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                                            {videoTopics.map((ch, idx) => {
                                                                  const done = completedChaptersState.has(ch.id);
                                                                  const active = currentTime >= ch.startTime && (!videoTopics[idx + 1] || currentTime < videoTopics[idx + 1].startTime);
                                                                  return (
                                                                        <button key={ch.id} onClick={() => seekTo(ch.startTime)} className={`w-full flex items-center gap-4 p-3 rounded-2xl text-left border ${active ? 'bg-primary/5 border-primary/20' : 'bg-card border-transparent hover:bg-muted/30'}`}>
                                                                              <div className="relative shrink-0 w-20 h-11 rounded-xl overflow-hidden bg-muted">
                                                                                    <img src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`} className="w-full h-full object-cover opacity-60" alt="th" />
                                                                                    <div className="absolute inset-0 flex items-center justify-center bg-black/10"><Play size={10} className="text-white fill-white" /></div>
                                                                              </div>
                                                                              <div className="flex-1 truncate">
                                                                                    <p className={`text-sm font-bold truncate ${active ? 'text-primary' : 'text-foreground'}`}>{ch.title}</p>
                                                                                    <p className="text-[10px] text-muted-foreground">{formatTime(ch.startTime)} Timestamp</p>
                                                                              </div>
                                                                              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${done ? 'bg-emerald-500/10 text-emerald-500' : 'bg-muted'}`}>
                                                                                    {done ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                                                                              </div>
                                                                        </button>
                                                                  );
                                                            })}
                                                      </div>
                                                </div>
                                          )}

                                          {activeTab === 'notes' && (
                                                <div className="space-y-6">
                                                      <div className="flex justify-between items-center pr-2">
                                                            <div>
                                                                  <h3 className="text-sm font-bold flex items-center gap-2"><Sparkles size={16} className="text-primary" />Note Analysis</h3>
                                                                  <p className="text-[10px] text-muted-foreground mt-0.5">Key points summarized from lecture</p>
                                                            </div>
                                                            {notesGenerated && <button onClick={handleDownloadPDF} className="px-3 py-1.5 text-xs font-bold bg-primary text-white rounded-xl">Save PDF</button>}
                                                      </div>
                                                      <div id="lecture-notes-content" className="p-8 bg-white rounded-3xl border border-slate-100 min-h-[400px]">
                                                            {generatingNotes ? <div className="space-y-4"><div className="h-6 bg-slate-50 rounded w-1/3" /><div className="h-4 bg-slate-50 rounded w-full" /></div> : aiNotes ? renderMarkdown(aiNotes) : <div className="py-20 text-center text-slate-400 font-medium">Extracting academic insights...</div>}
                                                      </div>
                                                </div>
                                          )}
                                    </motion.div>
                              </div>

                              <div className="space-y-6">
                                    <div className="bg-card border border-border rounded-3xl p-6 shadow-sm overflow-hidden relative">
                                          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16" />
                                          <div className="relative z-10">
                                                <h3 className="font-bold flex items-center gap-2 mb-6"><TrendingUp size={18} className="text-primary" />Persistence</h3>
                                                <div className="space-y-5">
                                                      <div>
                                                            <div className="flex justify-between text-[10px] font-bold mb-2 uppercase tracking-wider">
                                                                  <span className="text-muted-foreground">Course Journey</span>
                                                                  <span className="text-primary">{Math.round((completedChaptersState.size / videoTopics.length) * 100 || 0)}%</span>
                                                            </div>
                                                            <ProgressBar value={(completedChaptersState.size / videoTopics.length) * 100 || 0} size="sm" gradient />
                                                      </div>
                                                      <div className="grid grid-cols-2 gap-3 pt-2">
                                                            <div className="bg-muted/30 p-3 rounded-2xl border border-border/50">
                                                                  <p className="text-[9px] text-muted-foreground font-bold uppercase mb-1 text-center">Last Time</p>
                                                                  <p className="text-xs font-bold flex items-center justify-center gap-1.5 text-primary"><Clock size={12} /> {formatTime(currentTime)}</p>
                                                            </div>
                                                            <div className="bg-muted/30 p-3 rounded-2xl border border-border/50">
                                                                  <p className="text-[9px] text-muted-foreground font-bold uppercase mb-1 text-center">Mastery</p>
                                                                  <p className="text-xs font-bold flex items-center justify-center gap-1.5 text-amber-500"><Zap size={12} /> {completedChaptersState.size}</p>
                                                            </div>
                                                      </div>
                                                </div>
                                                <button onClick={markVideoAsCompleted} className="w-full py-4 mt-8 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group">
                                                      <CheckCircle2 size={18} /> Finish Final Lesson
                                                </button>
                                          </div>
                                    </div>

                                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-xl shadow-indigo-500/20">
                                          <Brain size={24} className="mb-3 opacity-80" />
                                          <h4 className="font-bold text-lg leading-tight">Smart Resume</h4>
                                          <p className="text-white/80 text-xs mt-2 leading-relaxed">Your progress is tied to this course ID. Whether you return tomorrow or next week, we'll open the right video at the right second.</p>
                                          <Link to="/my-learning" className="mt-4 w-full py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-xl text-xs font-bold transition-all flex items-center justify-center">Go to Learning Wall</Link>
                                    </div>
                              </div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}

function TrendingUp({ size, className }) { return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>; }
