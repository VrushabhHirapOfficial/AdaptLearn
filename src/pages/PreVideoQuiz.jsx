import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain, CheckCircle2, ArrowRight, SkipForward, Trophy,
    Loader2, Zap, Target, BookOpen, RotateCcw, PlayCircle, AlertTriangle
} from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { ref, push } from 'firebase/database';
import { extractTopicsFromTranscript, generateQuizQuestions } from '../services/geminiService';
import { parseChapters, generateFallbackChapters } from '../data/youtubeApi';

// ── Steps ─────────────────────────────────────────────────────────────────────
const STEP = {
    LOADING: 'loading',
    TOPIC_SELECT: 'topic-select',
    QUIZ: 'quiz',
    RESULT: 'result',
};

// ── Proficiency level helper ──────────────────────────────────────────────────
function getLevel(pct) {
    if (pct >= 76) return { label: 'Advanced', color: 'emerald', emoji: '🚀' };
    if (pct >= 40) return { label: 'Intermediate', color: 'amber', emoji: '⚡' };
    return { label: 'Beginner', color: 'red', emoji: '📚' };
}

// ── Main component ────────────────────────────────────────────────────────────
export default function PreVideoQuiz() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const videoId = searchParams.get('video_id') || '';
    const videoTitle = searchParams.get('title') ? decodeURIComponent(searchParams.get('title')) : 'Video Course';

    // ── State ─────────────────────────────────────────────────
    const [step, setStep] = useState(STEP.LOADING);
    const [loadingMsg, setLoadingMsg] = useState('Fetching video transcript…');
    const [topics, setTopics] = useState([]);             // all extracted topics
    const [selected, setSelected] = useState([]);          // chosen topic indices
    const [questions, setQuestions] = useState([]);        // generated MCQs
    const [qIdx, setQIdx] = useState(0);
    const [chosenOpt, setChosenOpt] = useState(null);
    const [answers, setAnswers] = useState([]);            // { correct: bool }[]
    const [saving, setSaving] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const navigateTimeoutRef = useRef(null);

    // ── Cleanup timeout ───────────────────────────────────────
    useEffect(() => {
        return () => {
            if (navigateTimeoutRef.current) clearTimeout(navigateTimeoutRef.current);
        };
    }, []);

    // ── Load chapters on mount ─────────────
    useEffect(() => {
        if (!videoId) {
            // No video ID — skip straight to video
            navigate(`/courses/search?video_id=`, { replace: true });
            return;
        }

        const init = async () => {
            setStep(STEP.LOADING);
            setLoadingMsg('Fetching video chapters…');

            let fetchedChapters = [];
            const YT_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;

            try {
                if (YT_KEY) {
                    const ytRes = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YT_KEY}`);
                    if (ytRes.ok) {
                        const ytData = await ytRes.json();
                        const description = ytData.items?.[0]?.snippet?.description || '';
                        fetchedChapters = parseChapters(description);
                    }
                }
            } catch (err) {
                console.warn("Failed to fetch chapters from YT, using fallback", err);
            }

            if (fetchedChapters.length === 0) {
                fetchedChapters = generateFallbackChapters();
            }

            setTopics(fetchedChapters);
            setStep(STEP.TOPIC_SELECT);
        };

        init();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [videoId]);

    // ── Toggle topic selection ─────────────────────────────────
    const toggleTopic = (idx) => {
        setSelected(prev =>
            prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
        );
    };

    // ── Skip quiz → go to video ────────────────────────────────
    const skipToVideo = () => {
        navigate(`/courses/${videoId}${videoId ? `?video_id=${videoId}` : ''}&title=${encodeURIComponent(videoTitle)}`);
    };

    // ── Start quiz for selected topics ────────────────────────
    const startQuiz = async () => {
        const chosenTopics = selected.map(i => topics[i]);
        if (chosenTopics.length === 0) {
            skipToVideo();
            return;
        }

        setStep(STEP.LOADING);
        setLoadingMsg('Generating quiz questions with AI…');

        // Extract just the titles for Gemini question generation
        const qs = await generateQuizQuestions(chosenTopics.map(t => t.title), videoTitle);
        setQuestions(qs);
        setQIdx(0);
        setChosenOpt(null);
        setAnswers([]);
        setStep(STEP.QUIZ);
    };

    // ── Quiz navigation ────────────────────────────────────────
    const handleNext = () => {
        if (chosenOpt === null) return;
        const q = questions[qIdx];
        const isCorrect = chosenOpt === q.correct;
        const updated = [...answers, { correct: isCorrect, topic: topics[selected[0]]?.title || '' }];
        setAnswers(updated);
        setChosenOpt(null);

        if (qIdx < questions.length - 1) {
            setQIdx(qIdx + 1);
        } else {
            finishQuiz(updated);
        }
    };

    // ── Finish quiz → save to Firebase → auto-navigate ────────────
    const finishQuiz = async (finalAnswers) => {
        setStep(STEP.RESULT);
        setSaving(true);

        const correctCount = finalAnswers.filter(a => a.correct).length;
        const total = finalAnswers.length;
        const pct = Math.round((correctCount / total) * 100);
        const { label } = getLevel(pct);

        try {
            if (currentUser) {
                // Log the general quiz result
                await push(ref(db, 'quiz_result'), {
                    uid: currentUser.uid,
                    attempted_at: new Date().toISOString(),
                    course_id: `yt_${videoId}`,
                    score: pct,
                    level: label.toLowerCase(),
                    type_of_learning: 'video',
                });

                // Check for Skippable Chapters functionality if score >= 3
                if (correctCount >= 3 && selected.length > 0) {
                    const chosenChapters = selected.map(i => topics[i]);
                    // Store as an object mapping chapter 'id' to full status
                    const skippables = {};
                    chosenChapters.forEach(ch => {
                        if (ch && ch.id) skippables[ch.id] = true;
                    });

                    // We map the course path the same way CourseDetail does
                    // Note: PreVideoQuiz navigates to /courses/${videoId}?video_id=${videoId}
                    // meaning courseId = videoId
                    const coursePath = `users/${currentUser.uid}/courses/${videoId}/skippableChapters`;
                    import('firebase/database').then(({ update }) => {
                        update(ref(db, coursePath), skippables).catch(e => console.error("Error setting skippable chapters", e));
                    });
                }
            }
        } catch (err) {
            console.error('Failed to save quiz result:', err);
            setFetchError('Could not save results, but you can still watch the video.');
        } finally {
            setSaving(false);
            // Auto-navigate to the course video page after a brief result display
            if (navigateTimeoutRef.current) clearTimeout(navigateTimeoutRef.current);
            navigateTimeoutRef.current = setTimeout(() => {
                navigate(`/courses/${videoId}${videoId ? `?video_id=${videoId}` : ''}`);
            }, 4000);
        }
    };

    // ── Computed result values ─────────────────────────────────
    const correctCount = answers.filter(a => a.correct).length;
    const pct = answers.length ? Math.round((correctCount / answers.length) * 100) : 0;
    const level = getLevel(pct);
    const progress = qIdx / (questions.length || 1);

    // ─────────────────────────────────────────────────────────────────────────────
    return (
        <DashboardLayout>
            <div className="max-w-2xl mx-auto py-8 space-y-6">
                <AnimatePresence mode="wait">

                    {/* ── LOADING ───────────────────────────────────────── */}
                    {step === STEP.LOADING && (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-card border border-border rounded-3xl p-12 text-center space-y-6"
                        >
                            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center">
                                <Brain size={36} className="text-white animate-pulse" />
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold">Preparing Your Quiz</h2>
                                <p className="text-muted-foreground text-sm">Our AI is analysing this video for you</p>
                            </div>
                            <div className="flex items-center justify-center gap-3 text-primary">
                                <Loader2 size={20} className="animate-spin" />
                                <span className="text-sm font-medium">{loadingMsg}</span>
                            </div>
                        </motion.div>
                    )}

                    {/* ── TOPIC SELECTION ───────────────────────────────── */}
                    {step === STEP.TOPIC_SELECT && (
                        <motion.div
                            key="topic-select"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-br from-primary/10 to-blue-500/5 border border-primary/20 rounded-3xl p-8 space-y-3">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-black uppercase tracking-widest">
                                    <Brain size={11} /> Pre-Learning Assessment
                                </div>
                                <h1 className="text-2xl font-black leading-tight">
                                    Which concepts are you already familiar with?
                                </h1>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    Select the topics you've studied before. We'll quiz you on them to personalize your learning path. You can also <strong>skip</strong> to watch the video directly.
                                </p>
                                <div className="text-xs text-muted-foreground font-medium truncate">
                                    📽️ {videoTitle}
                                </div>
                            </div>

                            {/* Topic chips */}
                            <div className="bg-card border border-border rounded-3xl p-6 space-y-4">
                                <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                    Topics in this video ({topics.length} found)
                                </p>
                                <div className="flex flex-wrap gap-3">
                                    {topics.map((topic, idx) => {
                                        const isChosen = selected.includes(idx);
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => toggleTopic(idx)}
                                                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 text-sm font-semibold transition-all duration-200 ${isChosen
                                                    ? 'border-primary bg-primary/10 text-primary shadow-md shadow-primary/10 scale-[1.02]'
                                                    : 'border-border hover:border-primary/40 hover:bg-accent text-foreground'
                                                    }`}
                                            >
                                                {isChosen && <CheckCircle2 size={14} className="shrink-0" />}
                                                {topic.title}
                                            </button>
                                        );
                                    })}
                                </div>

                                {selected.length > 0 && (
                                    <motion.p
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-xs text-primary font-semibold"
                                    >
                                        {selected.length} topic{selected.length > 1 ? 's' : ''} selected → 5 questions will be generated
                                    </motion.p>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    onClick={skipToVideo}
                                    variant="outline"
                                    className="flex-1 rounded-2xl py-3 gap-2"
                                >
                                    <SkipForward size={16} />
                                    Skip Quiz, Watch Video
                                </Button>
                                <Button
                                    onClick={startQuiz}
                                    disabled={selected.length === 0}
                                    className="flex-1 rounded-2xl py-3 gap-2 disabled:opacity-40"
                                >
                                    <Zap size={16} className="fill-current" />
                                    {selected.length === 0 ? 'Select a topic to start' : `Start Quiz (${selected.length} topic${selected.length > 1 ? 's' : ''})`}
                                </Button>
                            </div>
                        </motion.div>
                    )}

                    {/* ── QUIZ ──────────────────────────────────────────── */}
                    {step === STEP.QUIZ && questions.length > 0 && (
                        <motion.div
                            key={`quiz-${qIdx}`}
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.25 }}
                            className="space-y-6"
                        >
                            {/* Progress bar header */}
                            <div className="bg-card border border-border rounded-3xl p-6 space-y-4 relative overflow-hidden">
                                {/* Thin top progress bar */}
                                <div className="absolute top-0 left-0 w-full h-1.5 bg-muted rounded-t-3xl overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-primary to-blue-400"
                                        animate={{ width: `${(qIdx / questions.length) * 100}%` }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                            <Zap size={14} className="text-primary" />
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                                            Question {qIdx + 1} of {questions.length}
                                        </span>
                                    </div>
                                    <span className="text-sm font-bold text-primary">
                                        {Math.round((qIdx / questions.length) * 100)}%
                                    </span>
                                </div>

                                {/* Question text */}
                                <AnimatePresence mode="wait">
                                    <motion.h2
                                        key={qIdx}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="text-xl font-black leading-snug"
                                    >
                                        {questions[qIdx].question}
                                    </motion.h2>
                                </AnimatePresence>
                            </div>

                            {/* Options */}
                            <div className="space-y-3">
                                {questions[qIdx].options.map((opt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setChosenOpt(i)}
                                        className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center gap-4 ${chosenOpt === i
                                            ? 'border-primary bg-primary/5 shadow-lg shadow-primary/10 scale-[1.01]'
                                            : 'border-border hover:border-primary/30 hover:bg-accent'
                                            }`}
                                    >
                                        <div
                                            className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center text-xs font-black shrink-0 transition-all ${chosenOpt === i
                                                ? 'border-primary bg-primary text-white'
                                                : 'border-border bg-muted text-muted-foreground'
                                                }`}
                                        >
                                            {String.fromCharCode(65 + i)}
                                        </div>
                                        <span className="font-semibold text-sm leading-relaxed">{opt}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Next */}
                            <Button
                                onClick={handleNext}
                                disabled={chosenOpt === null}
                                className="w-full rounded-2xl py-4 text-base gap-2 disabled:opacity-30"
                            >
                                {qIdx < questions.length - 1 ? 'Next Question' : 'See My Results'}
                                <ArrowRight size={18} />
                            </Button>
                        </motion.div>
                    )}

                    {/* ── RESULT ────────────────────────────────────────── */}
                    {step === STEP.RESULT && (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="space-y-5"
                        >
                            {/* Score banner */}
                            <div
                                className={`bg-${level.color}-500/10 border border-${level.color}-500/20 rounded-3xl p-8 text-center space-y-4`}
                            >
                                <div
                                    className={`w-24 h-24 mx-auto rounded-full bg-${level.color}-500/20 text-${level.color}-500 flex items-center justify-center`}
                                >
                                    <Trophy size={42} />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-black">Quiz Complete! {level.emoji}</h1>
                                    <p className="text-muted-foreground text-sm mt-1">Here's how you did on your pre-assessment</p>
                                </div>

                                {/* Score */}
                                <div className="bg-card border border-border rounded-2xl p-6 space-y-2">
                                    <div className="text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                                        {pct}%
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {correctCount} of {answers.length} correct
                                    </p>
                                    {/* Level badge */}
                                    <div
                                        className={`inline-flex items-center gap-2 mt-1 px-4 py-1.5 rounded-full bg-${level.color}-500/10 border border-${level.color}-500/30 text-${level.color}-600 dark:text-${level.color}-400 text-xs font-black uppercase tracking-widest`}
                                    >
                                        <Target size={12} />
                                        {level.label} Level Detected
                                    </div>
                                </div>
                            </div>

                            {/* Answer breakdown */}
                            <div className="bg-card border border-border rounded-3xl p-6 space-y-3">
                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                    Answer Breakdown
                                </p>
                                <div className="flex gap-1.5 flex-wrap">
                                    {answers.map((a, i) => (
                                        <div
                                            key={i}
                                            title={`Q${i + 1}: ${a.correct ? 'Correct ✓' : 'Wrong ✗'}`}
                                            className={`flex-1 min-w-[22px] h-3 rounded-full ${a.correct ? 'bg-emerald-500' : 'bg-red-400'
                                                }`}
                                        />
                                    ))}
                                </div>
                                <div className="flex gap-4 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                                        {correctCount} Correct
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
                                        {answers.length - correctCount} Incorrect
                                    </span>
                                </div>
                            </div>

                            {/* Adaptive message */}
                            {pct >= 76 && (
                                <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl text-sm text-emerald-600 dark:text-emerald-400">
                                    <strong>Great foundation! 🎉</strong> You have strong prior knowledge. The video will help solidify your mastery.
                                </div>
                            )}
                            {pct >= 40 && pct < 76 && (
                                <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl text-sm text-amber-600 dark:text-amber-400">
                                    <strong>Good start!</strong> You know some of this, but the video will fill in the gaps and deepen your understanding.
                                </div>
                            )}
                            {pct < 40 && (
                                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl text-sm text-muted-foreground">
                                    <strong>New territory!</strong> Don't worry — that's exactly why we're here. The video is tailored to build your understanding from the ground up.
                                </div>
                            )}

                            {/* Save / redirect status */}
                            {saving ? (
                                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                    <Loader2 size={14} className="animate-spin" />
                                    Saving your results…
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex flex-col items-center gap-2"
                                >
                                    <div className="flex items-center gap-2 text-xs text-emerald-500">
                                        <CheckCircle2 size={14} />
                                        Results saved · Opening your video…
                                    </div>
                                    <div className="w-40 h-1 rounded-full bg-muted overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full"
                                            initial={{ width: '0%' }}
                                            animate={{ width: '100%' }}
                                            transition={{ duration: 4.0, ease: 'linear' }}
                                        />
                                    </div>
                                </motion.div>
                            )}

                            {fetchError && (
                                <div className="flex items-center gap-2 text-xs text-amber-500 bg-amber-500/10 border border-amber-500/20 rounded-xl p-3">
                                    <AlertTriangle size={14} />
                                    {fetchError}
                                </div>
                            )}

                            {/* CTA */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        if (navigateTimeoutRef.current) clearTimeout(navigateTimeoutRef.current);
                                        setAnswers([]);
                                        setStep(STEP.TOPIC_SELECT);
                                        // Do NOT clear selected topics, so they can easily retake the same quiz
                                    }}
                                    className="flex-1 rounded-2xl py-3 gap-2"
                                >
                                    <RotateCcw size={16} />
                                    Retake
                                </Button>
                                <Button
                                    onClick={() => navigate(`/courses/${videoId}${videoId ? `?video_id=${videoId}` : ''}&title=${encodeURIComponent(videoTitle)}`)}
                                    className="flex-1 rounded-2xl py-3 gap-2"
                                >
                                    <PlayCircle size={18} />
                                    Watch Video
                                </Button>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </DashboardLayout>
    );
}
