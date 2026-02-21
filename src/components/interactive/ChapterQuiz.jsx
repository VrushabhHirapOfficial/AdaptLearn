/**
 * ChapterQuiz.jsx
 *
 * Adaptive chapter pre/post quiz system:
 *
 * Flow:
 *   1. Selector: Ask user which chapter they're comfortable with.
 *   2. Pre-Quiz: 10 questions from the chapter's transcript.
 *   3. Results:
 *      - 100%  → offer Skip / Rewatch / Proceed
 *      - ≥50%  → seek video to the timestamp where they first failed, force watch
 *      - <50%  → seek video to chapter start (full rewatch)
 *   4. End-of-Chapter quiz: same 10 questions, triggered after the video ends.
 *
 * Props:
 *   chapters       – array from chapterData
 *   isOpen         – boolean
 *   mode           – 'pre' | 'post'
 *   preSelectedId  – (for post quiz) which chapterId to quiz
 *   onSeek(secs)   – callback to seek the YouTube player
 *   onClose()      – callback to close the modal
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, XCircle, ArrowRight, SkipForward,
    Eye, Play, BookOpen, Clock, Target, Trophy, RotateCcw, X, Zap
} from 'lucide-react';
import { Button } from '../ui/Button';

// ── Phases ─────────────────────────────────────────────────
const PHASE = {
    SELECT: 'select',    // Chapter selection
    QUIZ: 'quiz',      // 10 MCQs
    RESULT: 'result',    // Analysis & action
};

function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
}

export default function ChapterQuiz({
    chapters = [],
    isOpen,
    mode = 'pre',               // 'pre' or 'post'
    mandatory = false,          // when true: no close button, no outside-click dismiss
    preSelectedId = null,       // auto-select for post quiz
    onSeek = () => { },
    onClose = () => { },
}) {
    const [phase, setPhase] = useState(preSelectedId ? PHASE.QUIZ : PHASE.SELECT);
    const [selectedChapter, setSelected] = useState(
        preSelectedId ? chapters.find(c => c.id === preSelectedId) || chapters[0] : null
    );
    const [questions, setQuestions] = useState(
        preSelectedId
            ? (chapters.find(c => c.id === preSelectedId)?.questions || []).slice(0, 10)
            : []
    );
    const [qIdx, setQIdx] = useState(0);
    const [chosen, setChosen] = useState(null);
    const [answers, setAnswers] = useState([]);     // {qId, correct, questionIdx}

    if (!isOpen) return null;
    if (!chapters.length) return null;

    // ── Start quiz for a given chapter ─────────────────────────
    const startQuiz = (chapter) => {
        const qs = shuffle(chapter.questions).slice(0, 10);
        setSelected(chapter);
        setQuestions(qs);
        setQIdx(0);
        setChosen(null);
        setAnswers([]);
        setPhase(PHASE.QUIZ);
    };

    // ── Submit answer + advance ─────────────────────────────────
    const handleNext = () => {
        if (chosen === null) return;
        const q = questions[qIdx];
        const isCorrect = chosen === q.correct;
        const updated = [...answers, { qId: q.id, correct: isCorrect, questionIdx: qIdx }];
        setAnswers(updated);
        setChosen(null);

        if (qIdx < questions.length - 1) {
            setQIdx(qIdx + 1);
        } else {
            setPhase(PHASE.RESULT);
        }
    };

    // ── Results analysis ────────────────────────────────────────
    const computeResult = () => {
        if (!answers.length) return null;
        const correct = answers.filter(a => a.correct).length;
        const pct = (correct / answers.length) * 100;
        const firstWrong = answers.find(a => !a.correct);
        const firstWrongQIdx = firstWrong ? firstWrong.questionIdx : null;

        // Video seek point:
        // 100%          → no auto-seek (user chooses)
        // 50–99%        → seek to the "timestamp" for first wrong question
        //                 Estimate: chapter start + (firstWrongQIdx / 10) * chapterDuration
        //                 We approximate chapter duration as 480s (8 min)
        const chapterDuration = 480;
        const seekOnPartial = selectedChapter
            ? selectedChapter.videoStartTime + (firstWrongQIdx ?? 0) * (chapterDuration / 10)
            : 0;
        const seekOnFull = selectedChapter ? selectedChapter.videoStartTime : 0;

        return { correct, total: answers.length, pct, seekOnPartial, seekOnFull, firstWrongQIdx };
    };

    // ── Render — Chapter Selector ───────────────────────────────
    if (phase === PHASE.SELECT) {
        return (
            <Overlay onClose={onClose} mandatory={mandatory}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-card border border-border rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden"
                >
                    {/* Header */}
                    <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-b border-border p-8 flex items-center justify-between">
                        <div>
                            {mandatory ? (
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-black uppercase tracking-widest mb-3">
                                    🔒 Required before starting
                                </div>
                            ) : (
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest mb-3">
                                    <BookOpen size={10} /> Knowledge Check
                                </div>
                            )}
                            <h2 className="text-2xl font-black">Which topic are you already comfortable with?</h2>
                            <p className="text-sm text-muted-foreground mt-1">We'll give you a quick quiz to see if you can skip it.</p>
                        </div>
                        {!mandatory && (
                            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-2 shrink-0">
                                <X size={20} />
                            </button>
                        )}
                    </div>

                    {/* Chapter List */}
                    <div className="p-6 grid gap-3 max-h-[420px] overflow-y-auto">
                        {chapters.map((ch, i) => (
                            <button
                                key={ch.id}
                                onClick={() => startQuiz(ch)}
                                className="flex items-center gap-4 p-5 rounded-2xl border-2 border-border hover:border-primary/40 hover:bg-primary/5 transition-all group text-left"
                            >
                                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-sm shrink-0 group-hover:bg-primary group-hover:text-white transition-all">
                                    {i + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-sm">{ch.title}</p>
                                    <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1">
                                        <Clock size={10} /> Starts at {Math.floor(ch.videoStartTime / 60)}m {ch.videoStartTime % 60 > 0 ? `${ch.videoStartTime % 60}s` : ''} · 10 questions
                                    </p>
                                </div>
                                <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                            </button>
                        ))}
                    </div>
                </motion.div>
            </Overlay>
        );
    }

    // ── Render — Quiz ───────────────────────────────────────────
    if (phase === PHASE.QUIZ) {
        const q = questions[qIdx];
        const progress = (qIdx / questions.length) * 100;

        return (
            <Overlay onClose={onClose} mandatory={mandatory}>
                <motion.div
                    key={`q-${qIdx}`}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-card border border-border rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden relative"
                >
                    {/* Progress bar */}
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-muted">
                        <motion.div className="h-full bg-primary" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                    </div>

                    {!mandatory && (
                        <button onClick={onClose} className="absolute top-7 right-7 text-muted-foreground hover:text-foreground p-2 z-10">
                            <X size={18} />
                        </button>
                    )}

                    <div className="p-10 mt-3 space-y-6">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20">
                                    {mode === 'pre' ? 'Concept Check' : 'Topic Review'} · {selectedChapter?.title}
                                </div>
                            </div>
                            <span className="text-sm font-bold text-muted-foreground">
                                {qIdx + 1} / {questions.length}
                            </span>
                        </div>

                        {/* Transcript reference (collapsed, for context) */}
                        {selectedChapter?.transcript && (
                            <details className="group">
                                <summary className="cursor-pointer text-[11px] text-primary font-bold uppercase tracking-widest list-none flex items-center gap-1 select-none">
                                    <BookOpen size={11} /> View topic excerpt
                                </summary>
                                <div className="mt-2 p-4 rounded-xl bg-secondary/30 border border-border text-xs text-muted-foreground leading-relaxed max-h-32 overflow-y-auto">
                                    {selectedChapter.transcript}
                                </div>
                            </details>
                        )}

                        {/* Question */}
                        <p className="text-xl font-black leading-snug">{q.question || q.q}</p>

                        {/* Options */}
                        <div className="space-y-3">
                            {q.options.map((opt, i) => (
                                <button
                                    key={i}
                                    onClick={() => setChosen(i)}
                                    className={`w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center gap-4 ${chosen === i
                                        ? 'border-primary bg-primary/5 scale-[1.01] shadow-lg shadow-primary/10'
                                        : 'border-border hover:border-primary/30 hover:bg-muted/30'
                                        }`}
                                >
                                    <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-xs font-black shrink-0 transition-all ${chosen === i ? 'border-primary bg-primary text-white' : 'border-border'
                                        }`}>
                                        {String.fromCharCode(65 + i)}
                                    </div>
                                    <span className="font-semibold text-sm">{opt}</span>
                                </button>
                            ))}
                        </div>

                        {/* Next */}
                        <Button
                            onClick={handleNext}
                            disabled={chosen === null}
                            className="w-full py-7 text-lg font-black rounded-3xl disabled:opacity-30"
                        >
                            {qIdx < questions.length - 1 ? 'Next Question' : 'See Results'}
                            <ArrowRight className="ml-2" size={18} />
                        </Button>
                    </div>
                </motion.div>
            </Overlay>
        );
    }

    // ── Render — Results ────────────────────────────────────────
    if (phase === PHASE.RESULT) {
        const res = computeResult();
        if (!res) return null;
        const { correct, total, pct, seekOnPartial, seekOnFull } = res;

        const isAll = pct === 100;
        const isPartial = pct >= 50 && pct < 100;
        const isNone = pct < 50;

        return (
            <Overlay onClose={onClose} mandatory={mandatory}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-card border border-border rounded-[2.5rem] w-full max-w-lg shadow-2xl space-y-6 overflow-hidden"
                >
                    {/* Score banner */}
                    <div className={`p-8 text-center ${isAll ? 'bg-emerald-500/10 border-b border-emerald-500/20' :
                        isPartial ? 'bg-amber-500/10 border-b border-amber-500/20' :
                            'bg-red-500/10 border-b border-red-500/20'
                        }`}>
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${isAll ? 'bg-emerald-500/20 text-emerald-500' :
                            isPartial ? 'bg-amber-500/20 text-amber-500' :
                                'bg-red-500/20 text-red-500'
                            }`}>
                            {isAll ? <Trophy size={36} /> : isPartial ? <Target size={36} /> : <RotateCcw size={36} />}
                        </div>
                        <h2 className="text-3xl font-black">
                            {isAll ? 'Excellent! 🎉' : isPartial ? 'Almost There!' : 'Let\'s Review'}
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            You got <span className="font-bold text-foreground">{correct}/{total}</span> — <span className="font-bold">{Math.round(pct)}%</span>
                        </p>
                    </div>

                    {/* Adaptive message */}
                    <div className="px-8 space-y-2">
                        {isAll && (
                            <p className="text-sm text-muted-foreground text-center">
                                You've mastered this topic! What would you like to do?
                            </p>
                        )}
                        {isPartial && (
                            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-sm text-amber-600 dark:text-amber-400">
                                <span className="font-bold block mb-1">You missed some concepts.</span>
                                We'll skip the video to the part where you started struggling so you can catch up quickly.
                            </div>
                        )}
                        {isNone && (
                            <div className="p-4 rounded-2xl bg-red-500/5 border border-red-500/20 text-sm text-red-600 dark:text-red-400">
                                <span className="font-bold block mb-1">Let's start from the beginning.</span>
                                We highly recommend you watch this section to build a solid foundation.
                            </div>
                        )}
                    </div>

                    {/* Action buttons */}
                    <div className="px-8 pb-8 space-y-3">
                        {isAll && (
                            <>
                                <Button
                                    onClick={() => { onSeek(selectedChapter.videoStartTime); onClose(); }}
                                    className="w-full py-5 rounded-2xl"
                                    variant="outline"
                                >
                                    <Eye size={16} className="mr-2" /> Rewatch Anyway
                                </Button>
                                <Button
                                    onClick={onClose}
                                    className="w-full py-5 rounded-2xl"
                                    variant="outline"
                                >
                                    <SkipForward size={16} className="mr-2" /> Skip Topic
                                </Button>
                                <Button
                                    onClick={() => { onSeek(selectedChapter.videoStartTime + 480); onClose(); }}
                                    className="w-full py-5 rounded-2xl"
                                >
                                    <Zap size={16} className="mr-2 fill-current" /> Auto-seek past this section
                                </Button>
                            </>
                        )}
                        {isPartial && (
                            <>
                                <Button
                                    onClick={() => { onSeek(seekOnPartial); onClose(); }}
                                    className="w-full py-5 rounded-2xl"
                                >
                                    <Play size={16} className="mr-2" /> Jump to Missed Section
                                </Button>
                                <button
                                    onClick={() => startQuiz(selectedChapter)}
                                    className="w-full py-4 rounded-2xl text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Retake Quiz
                                </button>
                            </>
                        )}
                        {isNone && (
                            <>
                                <Button
                                    onClick={() => { onSeek(seekOnFull); onClose(); }}
                                    className="w-full py-5 rounded-2xl"
                                >
                                    <Play size={16} className="mr-2" /> Watch from Topic Start
                                </Button>
                                <button
                                    onClick={() => startQuiz(selectedChapter)}
                                    className="w-full py-4 rounded-2xl text-sm font-bold text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    Retake Quiz
                                </button>
                            </>
                        )}
                    </div>

                    {/* Per-question breakdown */}
                    <div className="px-8 pb-8">
                        <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">Answer Breakdown</p>
                        <div className="grid grid-cols-10 gap-1">
                            {answers.map((a, i) => (
                                <div
                                    key={i}
                                    title={`Q${i + 1}: ${a.correct ? 'Correct' : 'Wrong'}`}
                                    className={`h-2 rounded-full ${a.correct ? 'bg-emerald-500' : 'bg-red-500'}`}
                                />
                            ))}
                        </div>
                    </div>
                </motion.div>
            </Overlay>
        );
    }

    return null;
}

// ── Overlay ─────────────────────────────────────────────────
function Overlay({ children, onClose, mandatory }) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={(e) => { if (!mandatory && e.target === e.currentTarget) onClose(); }}
        >
            {children}
        </div>
    );
}
