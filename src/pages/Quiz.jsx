import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, BookOpen, Trophy, Target, Zap } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { Button } from '../components/ui/Button';

export default function ChapterQuiz({ questions = [], onComplete, onClose, topicName = "Topic" }) {
      const [currentIndex, setCurrentIndex] = useState(0);
      const [selectedOption, setSelectedOption] = useState(null);
      const [answers, setAnswers] = useState([]);
      const [showResult, setShowResult] = useState(false);

      const question = questions[currentIndex];
      const progress = ((currentIndex) / questions.length) * 100;

      const handleNext = () => {
            const newAnswers = [...answers, { questionId: question.id, selected: selectedOption, correct: question.correct }];
            setAnswers(newAnswers);
            setSelectedOption(null);

            if (currentIndex < questions.length - 1) {
                  setCurrentIndex(currentIndex + 1);
            } else {
                  setShowResult(true);
                  if (onComplete) {
                        // Calculate final score when quiz finishes
                        const finalScore = newAnswers.filter(a => a.selected === a.correct).length;
                        onComplete(finalScore, questions.length, newAnswers);
                  }
            }
      };

      const score = answers.filter(a => a.selected === a.correct).length;
      const percentage = Math.round((score / questions.length) * 100);

      const handleRetry = () => {
            setCurrentIndex(0);
            setSelectedOption(null);
            setAnswers([]);
            setShowResult(false);
      };

      if (showResult) {
            return (
                  <DashboardLayout>
                        <div className="max-w-2xl mx-auto py-8">
                              <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="bg-card border border-border rounded-3xl p-8 text-center space-y-6"
                              >
                                    {/* Score */}
                                    <div className="relative">
                                          {onClose && (
                                                <button onClick={onClose} className="absolute -top-4 -right-4 p-2 text-muted-foreground hover:text-foreground">
                                                      <XCircle size={24} />
                                                </button>
                                          )}
                                          <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center mb-4">
                                                <Trophy size={40} className="text-white" />
                                          </div>
                                          <h1 className="text-3xl font-bold">{topicName} Quiz Complete!</h1>
                                          <p className="text-muted-foreground mt-2">Here's how you did</p>
                                    </div>

                                    <div className="bg-muted/30 rounded-2xl p-6">
                                          <div className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-400">
                                                {percentage}%
                                          </div>
                                          <p className="text-sm text-muted-foreground mt-2">{score} out of {questions.length} correct</p>
                                    </div>

                                    {/* Strengths & Weaknesses */}
                                    <div className="grid grid-cols-2 gap-4 text-left">
                                          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                      <Zap size={16} className="text-emerald-500" />
                                                      <span className="text-sm font-bold text-emerald-600">Strengths</span>
                                                </div>
                                                <ul className="text-xs text-muted-foreground space-y-1">
                                                      <li>React Components</li>
                                                      <li>JSX Fundamentals</li>
                                                </ul>
                                          </div>
                                          <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                      <Target size={16} className="text-red-500" />
                                                      <span className="text-sm font-bold text-red-600">Weak Areas</span>
                                                </div>
                                                <ul className="text-xs text-muted-foreground space-y-1">
                                                      <li>Virtual DOM</li>
                                                      <li>React Hooks</li>
                                                </ul>
                                          </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col sm:flex-row gap-3">
                                          <Button onClick={handleRetry} variant="outline" className="flex-1 rounded-xl gap-2">
                                                <RotateCcw size={16} /> Retry Quiz
                                          </Button>
                                          {onClose ? (
                                                <Button onClick={onClose} className="flex-1 rounded-xl gap-2">
                                                      <CheckCircle2 size={16} /> Submit & Continue
                                                </Button>
                                          ) : (
                                                <Link to="/courses" className="flex-1">
                                                      <Button className="w-full rounded-xl gap-2">
                                                            <BookOpen size={16} /> Continue Learning
                                                      </Button>
                                                </Link>
                                          )}
                                    </div>
                              </motion.div>
                        </div>
                  </DashboardLayout>
            );
      }

      return (
            <DashboardLayout>
                  <div className="max-w-2xl mx-auto py-8 space-y-6">
                        <div className="space-y-4">
                              {/* Header & Close */}
                              <div className="flex items-center justify-between">
                                    <h3 className="font-bold text-lg flex items-center gap-2">
                                          <Zap className="text-yellow-500" size={20} />
                                          {topicName} Knowledge Check
                                    </h3>
                                    {onClose && (
                                          <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-muted rounded-full">
                                                <XCircle size={20} />
                                          </button>
                                    )}
                              </div>

                              {/* Progress */}
                              <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">Question {currentIndex + 1} of {questions.length}</span>
                                    <span className="font-bold text-primary">{Math.round(progress)}%</span>
                              </div>
                              <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <motion.div
                                          className="h-full bg-gradient-to-r from-primary to-blue-400 rounded-full"
                                          animate={{ width: `${progress}%` }}
                                          transition={{ duration: 0.3 }}
                                    />
                              </div>
                        </div>

                        {/* Question Card */}
                        <AnimatePresence mode="wait">
                              <motion.div
                                    key={currentIndex}
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                    transition={{ duration: 0.3 }}
                                    className="bg-card border border-border rounded-3xl p-8 space-y-6"
                              >
                                    <h2 className="text-xl font-bold leading-relaxed">{question.question}</h2>

                                    <div className="space-y-3">
                                          {question.options.map((option, i) => (
                                                <button
                                                      key={i}
                                                      onClick={() => setSelectedOption(i)}
                                                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-200 text-sm font-medium ${selectedOption === i
                                                            ? 'border-primary bg-primary/5 text-primary shadow-md shadow-primary/10'
                                                            : 'border-border hover:border-primary/30 hover:bg-accent text-foreground'
                                                            }`}
                                                >
                                                      <div className="flex items-center gap-3">
                                                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${selectedOption === i ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                                                                  }`}>
                                                                  {String.fromCharCode(65 + i)}
                                                            </div>
                                                            <span>{option}</span>
                                                      </div>
                                                </button>
                                          ))}
                                    </div>
                              </motion.div>
                        </AnimatePresence>

                        {/* Next Button */}
                        <Button
                              onClick={handleNext}
                              disabled={selectedOption === null}
                              className="w-full rounded-xl py-3 text-base gap-2 disabled:opacity-50"
                        >
                              {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                              <ArrowRight size={18} />
                        </Button>
                  </div>
            </DashboardLayout>
      );
}
