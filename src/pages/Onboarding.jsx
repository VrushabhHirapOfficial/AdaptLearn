import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AuthLayout from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { ChevronRight, ChevronLeft, Check, Code2, Smartphone, BrainCircuit, GraduationCap, Flame, Sparkles, Compass } from 'lucide-react';

const experienceLevels = [
    { id: 'beginner', title: 'Beginner', desc: 'New to coding', icon: Flame },
    { id: 'intermediate', title: 'Intermediate', desc: 'Some experience', icon: Code2 },
    { id: 'advanced', title: 'Advanced', desc: 'Seasoned developer', icon: Sparkles },
];

const interests = [
    { id: 'web', title: 'Web Development', icon: Code2 },
    { id: 'android', title: 'Android Development', icon: Smartphone },
    { id: 'aiml', title: 'AI / Machine Learning', icon: BrainCircuit },
    { id: 'explore', title: 'Just want to explore', icon: Compass },
];

const techStacks = [
    { id: 'react', title: 'React' },
    { id: 'node', title: 'Node.js' },
    { id: 'python', title: 'Python' },
    { id: 'java', title: 'Java' },
    { id: 'c', title: 'C' },
    { id: 'cpp', title: 'C++' },
    { id: 'sql', title: 'SQL' },
    { id: 'aiml', title: 'AI / Machine Learning' },
];

import { useTheme } from '../context/ThemeContext';

export default function Onboarding() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        qualification: '',
        experience: '',
        focus: '',
        proficiencies: {}
    });

    const { theme } = useTheme();

    const updateFormData = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const navigate = useNavigate();
    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);
    const handleFinish = () => {
        // alert('Onboarding Complete! ' + JSON.stringify(formData));
        navigate('/dashboard');
    };

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6"
                    >
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Current Qualification</label>
                            <select
                                value={formData.qualification}
                                onChange={(e) => updateFormData('qualification', e.target.value)}
                                className="w-full h-11 px-3 rounded-lg border border-input bg-background focus:ring-2 focus:ring-primary outline-none transition-all"
                            >
                                <option value="">Select your qualification</option>
                                <option value="highschool">High School</option>
                                <option value="undergraduate">Undergraduate</option>
                                <option value="postgraduate">Postgraduate</option>
                                <option value="working">Working Professional</option>
                            </select>
                        </div>

                        <div className="space-y-4">
                            <label className="text-sm font-medium text-foreground">Your Technical Level</label>
                            <div className="grid gap-3">
                                {experienceLevels.map((lvl) => {
                                    const Icon = lvl.icon;
                                    return (
                                        <button
                                            key={lvl.id}
                                            onClick={() => updateFormData('experience', lvl.id)}
                                            className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${formData.experience === lvl.id
                                                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                : 'border-border hover:border-primary/50'
                                                }`}
                                        >
                                            <div className={`p-2 rounded-lg ${formData.experience === lvl.id ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'}`}>
                                                <Icon size={20} />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm">{lvl.title}</p>
                                                <p className="text-xs text-muted-foreground">{lvl.desc}</p>
                                            </div>
                                            {formData.experience === lvl.id && <Check className="ml-auto text-primary" size={20} />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <Button
                            className="w-full"
                            disabled={!formData.qualification || !formData.experience}
                            onClick={handleNext}
                        >
                            Continue <ChevronRight className="ml-2" size={18} />
                        </Button>
                    </motion.div>
                );

            case 2:
                return formData.experience === 'beginner' ? renderBeginnerStep() : renderProStep();

            default:
                return null;
        }
    };

    const renderBeginnerStep = () => (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
        >
            <div className="space-y-4">
                <label className="text-sm font-medium text-foreground">What do you want to learn?</label>
                <div className="grid gap-3">
                    {interests.map((interest) => {
                        const Icon = interest.icon;
                        return (
                            <button
                                key={interest.id}
                                onClick={() => updateFormData('focus', interest.id)}
                                className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${formData.focus === interest.id
                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                    : 'border-border hover:border-primary/50'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg ${formData.focus === interest.id ? 'bg-primary text-white' : 'bg-secondary text-muted-foreground'}`}>
                                    <Icon size={20} />
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{interest.title}</p>
                                </div>
                                {formData.focus === interest.id && <Check className="ml-auto text-primary" size={20} />}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="flex gap-4">
                <Button variant="outline" className="flex-1" onClick={handleBack}>Back</Button>
                <Button
                    className="flex-1"
                    disabled={!formData.focus}
                    onClick={handleFinish}
                >
                    Finish
                </Button>
            </div>
        </motion.div>
    );

    const renderProStep = () => (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
        >
            <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">Rate your skills in these tech stacks</label>
                <Button variant="ghost" size="sm" onClick={handleFinish} className="text-primary hover:text-primary hover:bg-primary/5 text-xs">
                    Skip <ChevronRight className="ml-1" size={14} />
                </Button>
            </div>

            <div className="grid gap-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {techStacks.map((tech) => (
                    <div key={tech.id} className="space-y-2">
                        <p className="text-sm font-medium">{tech.title}</p>
                        <div className="flex gap-2">
                            {['Basic', 'Intermediate', 'Advanced'].map((lvl) => (
                                <button
                                    key={lvl}
                                    onClick={() => updateFormData('proficiencies', { ...formData.proficiencies, [tech.id]: lvl })}
                                    className={`flex-1 py-1.5 text-[10px] uppercase font-bold tracking-wider rounded-lg border transition-all ${formData.proficiencies[tech.id] === lvl
                                        ? 'bg-primary text-white border-primary shadow-sm shadow-primary/20'
                                        : 'border-border hover:border-primary/50 bg-background'
                                        }`}
                                >
                                    {lvl}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex gap-4 pt-4 border-t border-border mt-4">
                <Button variant="outline" className="flex-1" onClick={handleBack}>Back</Button>
                <Button
                    className="flex-1"
                    onClick={handleFinish}
                >
                    Finish
                </Button>
            </div>
        </motion.div>
    );

    return (
        <AuthLayout
            title="Welcome to AdaptLearn"
            subtitle={step === 1 ? "Let's personalize your learning experience" : "Tell us about your interests"}
        >
            <div className="mb-8">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">Step {step} of 2</span>
                    <span className="text-xs text-muted-foreground">{step === 1 ? '50%' : '100%'} Complete</span>
                </div>
                <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-primary"
                        initial={{ width: '0%' }}
                        animate={{ width: step === 1 ? '50%' : '100%' }}
                    />
                </div>
            </div>

            {renderStep()}
        </AuthLayout>
    );
}
