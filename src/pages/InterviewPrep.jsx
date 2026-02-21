import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Bot, User, RotateCcw, Sparkles } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';
import { interviewQuestions } from '../data/mockData';

export default function InterviewPrep() {
      const [messages, setMessages] = useState([
            {
                  id: 0,
                  role: 'bot',
                  content: "Welcome to the Mock Interview! I'll ask you technical questions one by one. Take your time and answer as if you're in a real interview. Ready? Let's begin!",
            },
            {
                  id: 1,
                  role: 'bot',
                  content: interviewQuestions[0],
            },
      ]);
      const [input, setInput] = useState('');
      const [questionIndex, setQuestionIndex] = useState(0);
      const [isTyping, setIsTyping] = useState(false);
      const chatEndRef = useRef(null);

      useEffect(() => {
            chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, [messages]);

      const handleSend = () => {
            if (!input.trim()) return;

            const userMsg = { id: messages.length, role: 'user', content: input.trim() };
            setMessages(prev => [...prev, userMsg]);
            setInput('');
            setIsTyping(true);

            setTimeout(() => {
                  const nextIdx = questionIndex + 1;
                  let botContent;

                  if (nextIdx < interviewQuestions.length) {
                        botContent = `Good answer! Let's move on.\n\n${interviewQuestions[nextIdx]}`;
                        setQuestionIndex(nextIdx);
                  } else {
                        botContent = "Great job! You've completed all the mock interview questions. 🎉\n\nKey areas to work on:\n• System Design concepts\n• Algorithm complexity analysis\n\nKeep practicing and you'll ace your next interview!";
                  }

                  setMessages(prev => [...prev, { id: prev.length, role: 'bot', content: botContent }]);
                  setIsTyping(false);
            }, 1200);
      };

      const handleReset = () => {
            setMessages([
                  { id: 0, role: 'bot', content: "Welcome back! Let's start a new mock interview session. Ready?" },
                  { id: 1, role: 'bot', content: interviewQuestions[0] },
            ]);
            setQuestionIndex(0);
            setInput('');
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
                                    {messages.map((msg) => (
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
                                                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${msg.role === 'bot'
                                                            ? 'bg-muted/50 border border-border text-foreground'
                                                            : 'bg-primary text-white'
                                                      }`}>
                                                      {msg.content}
                                                </div>
                                          </motion.div>
                                    ))}

                                    {isTyping && (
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
                                                            <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" />
                                                            <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0.15s]" />
                                                            <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0.3s]" />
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
