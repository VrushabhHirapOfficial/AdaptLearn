import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Bot, User, RotateCcw, Sparkles, Loader2, CheckCircle2, ChevronRight, Trophy, Brain } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { ref, get } from 'firebase/database';
import { generateInterviewQuestions, evaluateInterviewAnswer } from '../services/interviewService';
import { useSearchParams } from 'react-router-dom';

const INTERMEDIATE_DEMO_QUESTIONS = [
      {
            id: 'd1',
            type: 'conceptual',
            question: 'Can you explain the difference between the Virtual DOM and the Shadow DOM in the context of React and Web Components?',
            difficulty: 'Intermediate',
            answerKey: 'Virtual DOM is a React concept for performance; Shadow DOM is a browser capability for CSS/DOM isolation.'
      },
      {
            id: 'd2',
            type: 'coding',
            question: 'How would you implement a custom "useLocalStorage" hook in React that syncs state with the browser localStorage and handles JSON serialization?',
            difficulty: 'Intermediate',
            answerKey: 'Use useState initialized from localStorage, and a useEffect to write to localStorage on state changes.'
      },
      {
            id: 'd3',
            type: 'logical',
            question: 'You have a large array of objects and need to find duplicates based on a specific property. What is the most efficient time complexity you can achieve, and how?',
            difficulty: 'Intermediate',
            answerKey: 'O(n) using a Set or Map to track seen values.'
      },
      {
            id: 'd4',
            type: 'scenario',
            question: 'Your application is experiencing slow renders in a large list component. Describe your strategy for identifying the bottleneck and the specific React optimizations you would apply.',
            difficulty: 'Intermediate',
            answerKey: 'Use Profiler to find re-renders. Apply React.memo, useMemo, or virtualization (react-window).'
      },
      {
            id: 'd5',
            type: 'conceptual',
            question: 'Explain the "Node.js Event Loop". What happens when you perform a blocking synchronous operation in an async-heavy application?',
            difficulty: 'Intermediate',
            answerKey: 'Event loop manages async tasks. A blocking sync op halts the loop, preventing other requests from being handled.'
      }
];

export default function InterviewPrep() {
      const [searchParams] = useSearchParams();
      const isDemo = searchParams.get('demo') === 'true';
      const { currentUser } = useAuth();
      const [messages, setMessages] = useState([]);
      const [input, setInput] = useState('');
      const [questions, setQuestions] = useState([]);
      const [qIdx, setQIdx] = useState(0);
      const [isTyping, setIsTyping] = useState(false);
      const [loading, setLoading] = useState(true);
      const [evaluating, setEvaluating] = useState(false);
      const [results, setResults] = useState(null);
      const [evaluations, setEvaluations] = useState([]); // Store per-question evaluations
      const chatEndRef = useRef(null);

      useEffect(() => {
            const initInterview = async () => {
                  if (!currentUser) return;
                  try {
                        // 1. Fetch User Data
                        const userSnap = await get(ref(db, `users/${currentUser.uid}`));
                        const userData = userSnap.val() || {};
                        const stats = userData.stats || {};
                        const coursesArray = userData.courses ? Object.entries(userData.courses).map(([id, val]) => ({ id, ...val })) : [];

                        // Sort by last accessed to match "My Learning" logic
                        const sortedCourses = coursesArray.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));

                        // 2. Generate AI Questions
                        let res;
                        if (isDemo) {
                              res = { status: 'success', questions: INTERMEDIATE_DEMO_QUESTIONS };
                        } else {
                              res = await generateInterviewQuestions({
                                    name: userData.name || currentUser.displayName || 'Learner',
                                    courses: sortedCourses,
                                    stats: stats
                              });
                        }

                        if (res.status === 'success') {
                              setQuestions(res.questions);
                              setMessages([
                                    {
                                          id: 0,
                                          role: 'bot',
                                          content: `Welcome to your Adaptive Mock Interview! I've analyzed your progress in ${coursesArray.length} courses. I'll ask you 10 targeted questions to test your depth. Ready? Let's begin!`,
                                    },
                                    {
                                          id: 1,
                                          role: 'bot',
                                          content: res.questions[0].question,
                                          type: res.questions[0].type,
                                          difficulty: res.questions[0].difficulty
                                    },
                              ]);
                        } else {
                              setMessages([{ id: 0, role: 'bot', content: res.error || "I couldn't generate questions right now. Please try again later." }]);
                        }
                  } catch (err) {
                        console.error(err);
                        setMessages([{ id: 0, role: 'bot', content: "An error occurred while preparing your interview." }]);
                  } finally {
                        setLoading(false);
                  }
            };

            initInterview();
      }, [currentUser]);

      useEffect(() => {
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, [messages]);

      const handleSend = async () => {
            if (!input.trim() || isTyping) return;

            const currentQ = questions[qIdx];
            const userAnswer = input.trim();
            const userMsg = { id: messages.length, role: 'user', content: userAnswer };
            setMessages(prev => [...prev, userMsg]);
            setInput('');
            setIsTyping(true);

            try {
                  // Real-time Evaluation
                  const evaluation = await evaluateInterviewAnswer(currentQ.question, currentQ.idealAnswerOutline, userAnswer);
                  setEvaluations(prev => [...prev, evaluation]);

                  // Add Feedback Message
                  setMessages(prev => [...prev, {
                        id: prev.length,
                        role: 'bot',
                        isFeedback: true,
                        content: `EVALUATION: ${evaluation.score}/100\n\nFEEDBACK:\n${evaluation.feedback}\n\nMISSING POINTS:\n${evaluation.missingPoints}\n\nPRO TIP:\n${evaluation.improvedAnswer}`,
                  }]);

                  const nextIdx = qIdx + 1;
                  if (nextIdx < questions.length) {
                        const nextQ = questions[nextIdx];
                        setTimeout(() => {
                              setQIdx(nextIdx);
                              setMessages(prev => [...prev, {
                                    id: prev.length,
                                    role: 'bot',
                                    content: `Got it. Next question (${nextQ.type}):\n\n${nextQ.question}`,
                                    type: nextQ.type,
                                    difficulty: nextQ.difficulty
                              }]);
                              setIsTyping(false);
                        }, 1500);
                  } else {
                        setMessages(prev => [...prev, {
                              id: prev.length,
                              role: 'bot',
                              content: "Excellent. You've completed the mock interview! 🎉\n\nI'm now generating your final performance report...",
                              isSystem: true
                        }]);
                        setIsTyping(false);
                        generateReport();
                  }
            } catch (err) {
                  console.error("Evaluation failed:", err);
                  setIsTyping(false);
            }
      };

      const generateReport = async () => {
            setEvaluating(true);

            // Calculate real stats from evaluations
            setTimeout(() => {
                  const totalScore = evaluations.reduce((sum, e) => sum + e.score, 0);
                  const avgScore = Math.round(totalScore / evaluations.length);

                  const strengths = evaluations.filter(e => e.score > 80).map(e => e.feedback.split('.')[0]);
                  const weaknesses = evaluations.filter(e => e.score < 60).map(e => e.missingPoints.split('.')[0]);

                  setResults({
                        score: avgScore,
                        strengths: strengths.length > 0 ? strengths.slice(0, 3) : ["Good attempt on fundamental concepts"],
                        weaknesses: weaknesses.length > 0 ? weaknesses.slice(0, 3) : ["Some advanced technical depth could be improved"],
                        recommendation: avgScore > 80
                              ? "You are ready for mid-senior roles. Focus on high-level system architecture."
                              : "Focus on closing the gaps identified in the missing points section above."
                  });
                  setEvaluating(false);
            }, 2000);
      };

      const handleReset = () => {
            setLoading(true);
            setResults(null);
            setQIdx(0);
            setMessages([]);
            // Trigger the useEffect again by reloading or re-calling? 
            // Better to move initInterview for reuse.
            window.location.reload();
      };

      const handleKeyDown = (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
            }
      };

      return (
            <DashboardLayout>
                  <div className="flex flex-col h-[calc(100vh-8rem)] max-w-3xl mx-auto">
                        {/* Header */}
                        <div className="flex items-center justify-between mb-4 shrink-0">
                              <div>
                                    <h1 className="text-2xl font-bold flex items-center gap-3">
                                          <MessageSquare className="text-primary" size={28} />
                                          Interview Prep
                                    </h1>
                                    <p className="text-sm text-muted-foreground mt-1">Practice with an AI mock interviewer</p>
                              </div>
                              <Button onClick={handleReset} variant="outline" size="sm" className="rounded-xl gap-2 text-xs">
                                    <RotateCcw size={14} /> New Session
                              </Button>
                        </div>

                        {/* Chat Area */}
                        <div className="flex-1 bg-card border border-border rounded-2xl flex flex-col overflow-hidden">
                              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                                    {loading ? (
                                          <div className="flex flex-col items-center justify-center h-full space-y-4 text-muted-foreground">
                                                <Loader2 className="animate-spin text-primary" size={40} />
                                                <div className="text-center">
                                                      <p className="font-bold uppercase tracking-widest text-xs">Analyzing Progress...</p>
                                                      <p className="text-[10px] opacity-60 mt-1">Generating personalized interview questions</p>
                                                </div>
                                          </div>
                                    ) : (
                                          messages.map((msg) => (
                                                <motion.div
                                                      key={msg.id}
                                                      initial={{ opacity: 0, y: 10 }}
                                                      animate={{ opacity: 1, y: 0 }}
                                                      className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                                                >
                                                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${msg.role === 'bot'
                                                            ? 'bg-primary/10 text-primary'
                                                            : 'bg-gradient-to-br from-primary to-blue-400 text-white'
                                                            }`}>
                                                            {msg.role === 'bot' ? <Bot size={16} /> : <User size={16} />}
                                                      </div>
                                                      <div className={`max-w-[85%] flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : ''}`}>
                                                            {msg.role === 'bot' && msg.type && (
                                                                  <div className="flex items-center gap-2 px-2 py-0.5 rounded-md bg-muted text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-fit mb-1 border border-border">
                                                                        <Sparkles size={10} className="text-primary" /> {msg.type} · {msg.difficulty}
                                                                  </div>
                                                            )}
                                                            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${msg.role === 'bot'
                                                                  ? msg.isFeedback
                                                                        ? 'bg-emerald-500/5 border border-emerald-500/20 text-foreground italic'
                                                                        : 'bg-muted/50 border border-border text-foreground'
                                                                  : 'bg-primary text-white shadow-lg shadow-primary/20'
                                                                  }`}>
                                                                  {msg.content}
                                                            </div>
                                                      </div>
                                                </motion.div>
                                          ))
                                    )}

                                    {results && (
                                          <motion.div
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="mt-8 bg-primary/5 border border-primary/20 rounded-3xl p-8"
                                          >
                                                <div className="flex items-center justify-between mb-8">
                                                      <div className="flex items-center gap-4">
                                                            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/30">
                                                                  <Trophy size={32} />
                                                            </div>
                                                            <div>
                                                                  <h3 className="text-2xl font-black">Performance Report</h3>
                                                                  <p className="text-sm text-primary/60 font-medium">Session Analysis Complete</p>
                                                            </div>
                                                      </div>
                                                      <div className="text-right">
                                                            <div className="text-4xl font-black text-primary">{results.score}%</div>
                                                            <p className="text-[10px] uppercase font-black tracking-widest opacity-40">Overall Score</p>
                                                      </div>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                      <div className="space-y-4">
                                                            <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm uppercase tracking-wider">
                                                                  <CheckCircle2 size={16} /> Key Strengths
                                                            </div>
                                                            <ul className="space-y-2">
                                                                  {results.strengths.map((s, i) => (
                                                                        <li key={i} className="flex items-center gap-3 text-sm font-medium text-foreground/80 bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10">
                                                                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                                                                              {s}
                                                                        </li>
                                                                  ))}
                                                            </ul>
                                                      </div>
                                                      <div className="space-y-4">
                                                            <div className="flex items-center gap-2 text-rose-500 font-bold text-sm uppercase tracking-wider">
                                                                  <Brain size={16} /> Growth Areas
                                                            </div>
                                                            <ul className="space-y-2">
                                                                  {results.weaknesses.map((w, i) => (
                                                                        <li key={i} className="flex items-center gap-3 text-sm font-medium text-foreground/80 bg-rose-500/5 p-3 rounded-xl border border-rose-500/10">
                                                                              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                                                                              {w}
                                                                        </li>
                                                                  ))}
                                                            </ul>
                                                      </div>
                                                </div>

                                                <div className="mt-8 p-6 bg-card border border-border rounded-2xl">
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">AI Recommendation</p>
                                                      <p className="text-sm font-medium leading-relaxed italic">"{results.recommendation}"</p>
                                                </div>
                                          </motion.div>
                                    )}

                                    {(isTyping || evaluating) && (
                                          <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="flex gap-3"
                                          >
                                                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                                      <Bot size={16} />
                                                </div>
                                                <div className="bg-muted/50 border border-border px-4 py-3 rounded-2xl">
                                                      <div className="flex items-center gap-1.5">
                                                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                                                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.15s]" />
                                                            <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:0.3s]" />
                                                      </div>
                                                </div>
                                          </motion.div>
                                    )}

                                    <div ref={chatEndRef} />
                              </div>

                              {/* Input */}
                              <div className="border-t border-border p-4">
                                    <div className="flex items-end gap-3">
                                          <div className="flex-1 relative">
                                                <textarea
                                                      value={input}
                                                      onChange={(e) => setInput(e.target.value)}
                                                      onKeyDown={handleKeyDown}
                                                      placeholder="Type your answer..."
                                                      rows={2}
                                                      className="w-full bg-muted/30 border border-border rounded-xl py-3 px-4 text-sm resize-none outline-none focus:ring-2 focus:ring-primary/30 transition-all"
                                                />
                                          </div>
                                          <Button
                                                onClick={handleSend}
                                                disabled={!input.trim() || isTyping}
                                                className="rounded-xl px-4 py-3 h-auto disabled:opacity-50"
                                          >
                                                <Send size={18} />
                                          </Button>
                                    </div>
                              </div>
                        </div>
                  </div>
            </DashboardLayout>
      );
}
