import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Brain, Loader2, BookOpen, CheckCircle2, ChevronDown, ChevronUp, Play, BookMarked, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ref, onValue, get, update, serverTimestamp } from 'firebase/database';
import { db } from '../firebase/config';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { parseChapters, generateFallbackChapters } from '../data/youtubeApi';
import { generateChapterNotes, extractTopicsFromChapter, generateTopicNote } from '../services/geminiService';

// Markdown Renderer Component extracted for reuse
const renderMarkdown = (text) => {
      if (!text) return null;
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

// Revision page for reviewing completed lessons and notes
export default function Revision() {
      const { currentUser } = useAuth();
      const [completedCourses, setCompletedCourses] = useState([]);
      const [loading, setLoading] = useState(true);
      const [expandedCourseId, setExpandedCourseId] = useState(null);
      const [generatingCourseId, setGeneratingCourseId] = useState(null);
      const [fetchingTopicsId, setFetchingTopicsId] = useState(null); // Which chapter is extracting topics
      const [generatingTopicKey, setGeneratingTopicKey] = useState(null); // Which specific topic is generating note
      const [expandedTopicKey, setExpandedTopicKey] = useState(null); // Track which topic note is toggled open

      useEffect(() => {
            if (!currentUser) return;

            const unsub = onValue(ref(db, `users/${currentUser.uid}/courses`), (snap) => {
                  if (snap.exists()) {
                        const rawData = snap.val();
                        const compList = [];

                        Object.entries(rawData).forEach(([id, val]) => {
                              // Process for Completed Courses with Notes
                              if (val.status === 'completed' || (val.progress === 100)) {
                                    const chaptersWithNotes = [];
                                    const allChapters = [];
                                    if (val.chapters) {
                                          Object.entries(val.chapters).forEach(([chId, chVal]) => {
                                                const chObj = {
                                                      id: chId,
                                                      title: chVal.title,
                                                      notes: chVal.notes || null,
                                                      startTime: chVal.startTime || 0,
                                                      topics: chVal.topics || {}
                                                };
                                                allChapters.push(chObj);
                                                if (chVal.notes || (chVal.topics && Object.values(chVal.topics).some(t => t.notes))) {
                                                      chaptersWithNotes.push(chObj);
                                                }
                                          });
                                    }

                                    compList.push({
                                          id,
                                          title: val.title,
                                          videoId: val.videoId,
                                          category: val.category,
                                          completedAt: val.completedAt || (val.revisionMetadata?.lastCompletedAt),
                                          chapters: allChapters.sort((a, b) => a.startTime - b.startTime),
                                          chaptersWithNotes
                                    });
                              }
                        });

                        // Sort completed courses most recent first
                        setCompletedCourses(compList.sort((a, b) => b.completedAt - a.completedAt));
                  }
                  setLoading(false);
            });

            return () => unsub();
      }, [currentUser]);

      const toggleCourseExpansion = async (course) => {
            const id = course.id;
            const isExpanding = expandedCourseId !== id;
            setExpandedCourseId(isExpanding ? id : null);

            // If expanding and there are NO chapters, fetch them automatically
            if (isExpanding && course.chapters.length === 0) {
                  await handleGenerateCourseNotes(course.id, course.videoId, course.title, true); // true = only fetch chapters
            }
      };

      const handleGenerateCourseNotes = async (courseId, videoId, courseTitle, onlyChapters = false, specificChapterId = null) => {
            if (!currentUser) return;
            setGeneratingCourseId(courseId);

            try {
                  // 1. Fetch Chapters from YouTube (if needed)
                  let finalChapters = [];
                  const YT_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
                  try {
                        const courseSnap = await get(ref(db, `users/${currentUser.uid}/courses/${courseId}`));
                        const existingChapters = courseSnap.val()?.chapters;

                        if (!existingChapters || Object.keys(existingChapters).length === 0) {
                              if (YT_KEY) {
                                    const res = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YT_KEY}`);
                                    if (res.ok) {
                                          const data = await res.json();
                                          const description = data?.items?.[0]?.snippet?.description || '';
                                          const parsed = parseChapters(description);
                                          finalChapters = parsed.length > 0 ? parsed : generateFallbackChapters();
                                    } else {
                                          finalChapters = generateFallbackChapters();
                                    }
                              } else {
                                    finalChapters = generateFallbackChapters();
                              }

                              // Save Chapters to Firebase immediately
                              const chaptersUpdate = {};
                              finalChapters.forEach(ch => {
                                    chaptersUpdate[`users/${currentUser.uid}/courses/${courseId}/chapters/${ch.id}`] = {
                                          title: ch.title,
                                          startTime: ch.startTime,
                                          watched: false
                                    };
                              });
                              await update(ref(db), chaptersUpdate);
                        } else {
                              finalChapters = Object.entries(existingChapters).map(([id, val]) => ({ id, ...val })).sort((a, b) => a.startTime - b.startTime);
                        }
                  } catch (e) {
                        console.error("Chapter fetch error:", e);
                        if (finalChapters.length === 0) finalChapters = generateFallbackChapters();
                  }

                  if (onlyChapters) return;

                  // 2. Fetch Transcript
                  const transcriptRes = await fetch(`http://127.0.0.1:3000/transcript?videoId=${videoId}`);
                  if (!transcriptRes.ok) {
                        throw new Error("Could not fetch video transcript.");
                  }
                  const transcriptData = await transcriptRes.json();
                  if (!transcriptData || transcriptData.length === 0) {
                        throw new Error("Transcript is empty.");
                  }

                  // 3. Generate Notes for each chapter (or specific chapter)
                  const chaptersToProcess = specificChapterId
                        ? finalChapters.filter(ch => ch.id === specificChapterId)
                        : finalChapters.filter(ch => !ch.notes);

                  for (let i = 0; i < chaptersToProcess.length; i++) {
                        const chapter = chaptersToProcess[i];
                        // Find this chapter in the full sorted list to get the end time (next chapter's start time)
                        const currentIdx = finalChapters.findIndex(c => c.id === chapter.id);
                        const nextChapter = finalChapters[currentIdx + 1];

                        const chapterTranscriptData = transcriptData.filter(t => {
                              const transcriptStartTime = t.offset;
                              return transcriptStartTime >= chapter.startTime && (!nextChapter || transcriptStartTime < nextChapter.startTime);
                        });

                        const chapterTranscriptText = chapterTranscriptData.map(t => t.text).join(' ');

                        if (chapterTranscriptText.trim().length > 0) {
                              // Instead of full notes, let's extract topics first
                              const topicsList = await extractTopicsFromChapter(chapterTranscriptText, chapter.title);

                              const topicsUpdate = {};
                              topicsList.forEach((topic, idx) => {
                                    const topicId = `topic_${idx}`;
                                    topicsUpdate[`users/${currentUser.uid}/courses/${courseId}/chapters/${chapter.id}/topics/${topicId}`] = {
                                          title: topic,
                                          notes: null
                                    };
                              });
                              await update(ref(db), topicsUpdate);
                        }
                  }
            } catch (err) {
                  console.error("Generate notes error:", err);
                  if (err.message.includes('QUOTA_EXCEEDED')) {
                        alert("Gemini AI API limit reached. Please wait about 60 seconds before trying again.");
                  } else {
                        alert(`Could not generate notes: ${err.message}`);
                  }
            } finally {
                  setGeneratingCourseId(null);
            }
      };

      const handleGenerateTopicNote = async (courseId, videoId, courseTitle, chapter, topicId, topicTitle) => {
            if (!currentUser) return;
            const topicKey = `${courseId}_${chapter.id}_${topicId}`;
            setGeneratingTopicKey(topicKey);

            try {
                  // 1. Fetch Transcript for the Chapter
                  const transcriptRes = await fetch(`http://127.0.0.1:3000/transcript?videoId=${videoId}`);
                  if (!transcriptRes.ok) throw new Error("Could not fetch transcript.");
                  const transcriptData = await transcriptRes.json();

                  // Find chapter bounds to slice transcript
                  const courseSnap = await get(ref(db, `users/${currentUser.uid}/courses/${courseId}`));
                  const chapters = Object.entries(courseSnap.val()?.chapters || {}).map(([id, val]) => ({ id, ...val })).sort((a, b) => a.startTime - b.startTime);
                  const currentIdx = chapters.findIndex(c => c.id === chapter.id);
                  const nextChapter = chapters[currentIdx + 1];

                  const chapterTranscript = transcriptData.filter(t => {
                        const start = t.offset;
                        return start >= chapter.startTime && (!nextChapter || start < nextChapter.startTime);
                  }).map(t => t.text).join(' ');

                  // 2. Generate Note
                  const note = await generateTopicNote(courseTitle, chapter.title, topicTitle, chapterTranscript);

                  // 3. Save to Firebase
                  await update(ref(db, `users/${currentUser.uid}/courses/${courseId}/chapters/${chapter.id}/topics/${topicId}`), {
                        notes: note
                  });
            } catch (err) {
                  console.error("Topic note generation error:", err);
                  if (err.message.includes('QUOTA_EXCEEDED')) {
                        alert("AI Quota reached. Please wait a minute and try again.");
                  } else {
                        alert(`Could not generate topic note: ${err.message}`);
                  }
            } finally {
                  setGeneratingTopicKey(null);
            }
      };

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
                        {/* Completed Courses & Notes Section */}
                        <section className="space-y-6">
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
                                    <div>
                                          <h2 className="text-2xl font-bold flex items-center gap-3">
                                                <BookMarked className="text-primary" size={28} />
                                                Completed Lessons & Notes
                                          </h2>
                                          <p className="text-sm text-muted-foreground mt-1">Review chapter notes for courses you have already mastered</p>
                                    </div>
                              </div>

                              {completedCourses.length > 0 ? (
                                    <div className="space-y-5">
                                          {completedCourses.map((course, i) => {
                                                const isExpanded = expandedCourseId === course.id;
                                                const isGenerating = generatingCourseId === course.id;

                                                return (
                                                      <motion.div
                                                            key={course.id + '_comp'}
                                                            initial={{ opacity: 0, y: 15 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            transition={{ delay: i * 0.05 }}
                                                            className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/30 transition-colors shadow-sm"
                                                      >
                                                            <div
                                                                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-foreground/[0.02]"
                                                                  onClick={() => toggleCourseExpansion(course)}
                                                            >
                                                                  <div className="flex items-center gap-5 flex-1 min-w-0">
                                                                        <div className="relative w-32 aspect-video rounded-xl overflow-hidden bg-black shrink-0 shadow-md">
                                                                              <img
                                                                                    src={`https://i.ytimg.com/vi/${course.videoId}/maxresdefault.jpg`}
                                                                                    onError={(e) => { e.currentTarget.src = `https://i.ytimg.com/vi/${course.videoId}/hqdefault.jpg`; }}
                                                                                    alt={course.title}
                                                                                    className="w-full h-full object-cover opacity-90"
                                                                              />
                                                                              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                                                                                    <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                                                                                          <CheckCircle2 size={16} className="text-white" />
                                                                                    </div>
                                                                              </div>
                                                                        </div>
                                                                        <div className="min-w-0 py-1">
                                                                              <h3 className="font-bold text-lg truncate pr-4">{course.title}</h3>
                                                                              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mt-2 font-medium">
                                                                                    <span className="bg-foreground/5 px-2 py-0.5 rounded uppercase">{course.category}</span>
                                                                                    {course.completedAt && (
                                                                                          <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(course.completedAt).toLocaleDateString()}</span>
                                                                                    )}
                                                                                    <span className="flex items-center gap-1 text-primary"><BookOpen size={12} /> {course.chapters.length} Chapters</span>
                                                                              </div>
                                                                        </div>
                                                                  </div>

                                                                  <div className="flex items-center gap-3 shrink-0 ml-auto md:ml-0 mt-2 md:mt-0">
                                                                        <Link to={`/courses/${course.id}${course.videoId ? `?video_id=${course.videoId}` : ''}`} onClick={(e) => e.stopPropagation()}>
                                                                              <Button variant="outline" className="h-9 px-4 rounded-xl text-xs font-bold gap-2 hover:bg-primary/10 hover:text-primary hover:border-primary/20">
                                                                                    <Play size={14} /> Watch Video
                                                                              </Button>
                                                                        </Link>
                                                                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-foreground/5 text-foreground/50">
                                                                              {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                                                        </div>
                                                                  </div>
                                                            </div>

                                                            <AnimatePresence>
                                                                  {isExpanded && (
                                                                        <motion.div
                                                                              initial={{ height: 0, opacity: 0 }}
                                                                              animate={{ height: 'auto', opacity: 1 }}
                                                                              exit={{ height: 0, opacity: 0 }}
                                                                              className="border-t border-border overflow-hidden bg-foreground/[0.01]"
                                                                        >
                                                                              <div className="p-6 md:p-8 space-y-8">
                                                                                    {course.chapters.length > 0 ? (
                                                                                          <div className="space-y-8">
                                                                                                {course.chapters.map((chapter, idx) => (
                                                                                                      <div key={chapter.id} className="relative pl-6 md:pl-8 border-l-2 border-primary/20">
                                                                                                            <div className="absolute w-4 h-4 bg-background border-2 border-primary rounded-full -left-[9px] top-1" />
                                                                                                            <h4 className="font-bold text-lg text-primary mb-3">Chapter {idx + 1}: {chapter.title}</h4>

                                                                                                            <div className="space-y-4">
                                                                                                                  {/* Topics Section */}
                                                                                                                  {Object.keys(chapter.topics).length > 0 ? (
                                                                                                                        <div className="flex flex-wrap gap-2">
                                                                                                                              {Object.entries(chapter.topics).map(([tId, topic]) => {
                                                                                                                                    const topicKey = `${course.id}_${chapter.id}_${tId}`;
                                                                                                                                    const isGenerating = generatingTopicKey === topicKey;
                                                                                                                                    const showNote = expandedTopicKey === topicKey;
                                                                                                                                    const hasNote = !!topic.notes;

                                                                                                                                    const handleTopicToggle = async () => {
                                                                                                                                          if (showNote) {
                                                                                                                                                setExpandedTopicKey(null);
                                                                                                                                          } else {
                                                                                                                                                setExpandedTopicKey(topicKey);
                                                                                                                                                if (!hasNote) {
                                                                                                                                                      await handleGenerateTopicNote(course.id, course.videoId, course.title, chapter, tId, topic.title);
                                                                                                                                                }
                                                                                                                                          }
                                                                                                                                    };

                                                                                                                                    return (
                                                                                                                                          <div key={tId} className="w-full">
                                                                                                                                                <button
                                                                                                                                                      onClick={handleTopicToggle}
                                                                                                                                                      className={`
                                                                                                                                                            flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all
                                                                                                                                                            ${hasNote ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-foreground/5 text-foreground/60 hover:bg-foreground/10 border border-transparent'}
                                                                                                                                                            ${showNote ? 'ring-2 ring-primary/30 ring-offset-2' : ''}
                                                                                                                                                            ${isGenerating ? 'opacity-50 cursor-wait' : ''}
                                                                                                                                                      `}
                                                                                                                                                      disabled={isGenerating}
                                                                                                                                                >
                                                                                                                                                      {isGenerating ? (
                                                                                                                                                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                                                                                                                                      ) : (
                                                                                                                                                            <div className={`w-2 h-2 rounded-full ${hasNote ? 'bg-primary' : 'bg-foreground/30'}`} />
                                                                                                                                                      )}
                                                                                                                                                      {topic.title}
                                                                                                                                                </button>

                                                                                                                                                <AnimatePresence>
                                                                                                                                                      {showNote && hasNote && (
                                                                                                                                                            <motion.div
                                                                                                                                                                  initial={{ height: 0, opacity: 0 }}
                                                                                                                                                                  animate={{ height: 'auto', opacity: 1 }}
                                                                                                                                                                  exit={{ height: 0, opacity: 0 }}
                                                                                                                                                                  className="mt-3 ml-4 p-5 bg-white dark:bg-black/40 rounded-2xl border border-border/50 shadow-sm text-[13px] text-muted-foreground leading-relaxed overflow-hidden"
                                                                                                                                                            >
                                                                                                                                                                  {renderMarkdown(topic.notes)}
                                                                                                                                                            </motion.div>
                                                                                                                                                      )}
                                                                                                                                                </AnimatePresence>
                                                                                                                                          </div>
                                                                                                                                    );
                                                                                                                              })}
                                                                                                                        </div>
                                                                                                                  ) : (
                                                                                                                        <div className="bg-muted/30 rounded-xl p-4 border border-dashed border-border flex items-center justify-between gap-4">
                                                                                                                              <span className="text-xs text-muted-foreground font-medium italic">No key topics identified for this chapter yet.</span>
                                                                                                                              {generatingCourseId !== course.id && (
                                                                                                                                    <Button
                                                                                                                                          variant="ghost"
                                                                                                                                          size="sm"
                                                                                                                                          className="h-7 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary/5"
                                                                                                                                          onClick={() => handleGenerateCourseNotes(course.id, course.videoId, course.title, false, chapter.id)}
                                                                                                                                    >
                                                                                                                                          Identify Topics
                                                                                                                                    </Button>
                                                                                                                              )}
                                                                                                                        </div>
                                                                                                                  )}
                                                                                                            </div>
                                                                                                      </div>
                                                                                                ))}

                                                                                                {/* Generate Remaining Notes Button */}
                                                                                                {!isGenerating && course.chapters.some(ch => Object.keys(ch.topics).length === 0) && (
                                                                                                      <div className="mt-8 p-6 bg-primary/5 rounded-2xl border border-primary/10 text-center">
                                                                                                            <Sparkles className="mx-auto text-primary mb-3" size={24} />
                                                                                                            <h4 className="font-bold text-sm">Course Analysis</h4>
                                                                                                            <p className="text-xs text-muted-foreground mt-1 mb-4">Would you like to identify key topics for all remaining chapters?</p>
                                                                                                            <Button
                                                                                                                  size="sm"
                                                                                                                  className="rounded-xl shadow-lg shadow-primary/10"
                                                                                                                  onClick={() => handleGenerateCourseNotes(course.id, course.videoId, course.title)}
                                                                                                            >
                                                                                                                  Identify All Topics
                                                                                                            </Button>
                                                                                                      </div>
                                                                                                )}
                                                                                          </div>
                                                                                    ) : (
                                                                                          <div className="text-center py-10">
                                                                                                <Loader2 className="mx-auto text-primary animate-spin mb-4" size={32} />
                                                                                                <p className="text-sm text-muted-foreground">Fetching course chapters...</p>
                                                                                          </div>
                                                                                    )}

                                                                                    {isGenerating && (
                                                                                          <div className="mt-8 p-10 text-center bg-white/50 dark:bg-black/20 rounded-2xl border border-border/50">
                                                                                                <Loader2 className="mx-auto text-primary animate-spin mb-4" size={32} />
                                                                                                <h4 className="font-bold">Analyzing Course...</h4>
                                                                                                <p className="text-xs text-muted-foreground mt-1">We're extracting key concepts from the video. Please wait.</p>
                                                                                          </div>
                                                                                    )}
                                                                              </div>
                                                                        </motion.div>
                                                                  )}
                                                            </AnimatePresence>
                                                      </motion.div>
                                                );
                                          })}
                                    </div>
                              ) : (
                                    <div className="text-center py-20 bg-card border border-border rounded-2xl border-dashed">
                                          <BookOpen size={48} className="mx-auto text-muted-foreground/30 mb-4" />
                                          <h3 className="font-bold text-lg">Your Library is Empty</h3>
                                          <p className="text-muted-foreground text-sm max-w-xs mx-auto mt-1">Complete courses to see them appear here with your generated notes.</p>
                                    </div>
                              )}
                        </section>
                  </div>
            </DashboardLayout>
      );
}
