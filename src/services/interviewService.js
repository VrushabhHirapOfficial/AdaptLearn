import { callGemini } from './geminiService';
import { staticInterviewQuestions } from '../data/staticInterview';

/**
 * interviewService.js
 * 
 * Logic to generate interview questions and evaluate answers via Gemini.
 */

export async function generateInterviewQuestions(userData) {
    const { courses = [], name = 'User', stats = {} } = userData;
    const { conceptsMastered = 0, quizAccuracy = 0, totalHours = 0 } = stats;

    // Filter for completed or moderately progressed courses (progress > 50%)
    const relevantCourses = courses.filter(c => c.progress > 50 || c.status === 'completed');

    // Persona & Dynamic Question Logic
    if (relevantCourses.length === 0) {
        // Fallback to static "General Tech" interview if no specific courses match
        return {
            questions: staticInterviewQuestions,
            status: "success",
            isFallback: true,
            message: "I've prepared a General Technical Interview for you while you complete your courses!"
        };
    }

    const courseSummary = relevantCourses.map(c =>
        `- ${c.title}: ${c.difficulty} level, ${c.progress}% mastered.`
    ).join('\n');

    const prompt = `
You are a Lead Technical Recruiter at a Fortune 500 tech company. Your mission is to conduct a world-class, high-pressure, and deeply technical mock interview for ${name}.
The candidate has completed or mastered the following technical domains:
${courseSummary}

Your Interview Persona:
- Professional, sharp, and highly critical.
- You don't ask for definitions; you ask for trade-offs, architectural decisions, and troubleshooting strategies.
- You use phrases like "In a production environment...", "Suppose you encounter...", "How would you justify..."

Interview Guidelines:
- Generate 5 highly technical questions.
- Questions must be multi-sentence and scenario-based.
- Focus on the "Mastered" courses but feel free to cross-pollinate concepts.

Return ONLY a perfectly formatted JSON array of 5 objects:
- "id": "q1"... "q5"
- "type": "architecture" | "scenario" | "deep-dive" | "troubleshooting"
- "question": "The interview style question text"
- "difficulty": "Advanced"
- "idealAnswerOutline": "2-3 comprehensive points a 10/10 candidate must cover."

CRITICAL: Return ONLY raw JSON. No markdown backticks. No prefix.
JSON Example:
[{"id":"q1", "type":"deep-dive", "question":"...", "difficulty":"Advanced", "idealAnswerOutline":"..."}]`.trim();

    try {
        const raw = await callGemini(prompt);
        // Robust JSON extraction
        const jsonMatch = raw.match(/\[[\s\S]*\]/);
        const cleaned = jsonMatch ? jsonMatch[0] : raw.replace(/```json|```/gi, '').trim();
        const questions = JSON.parse(cleaned);

        if (Array.isArray(questions) && questions.length > 0) {
            return { questions, status: "success" };
        }
        throw new Error('Invalid AI response structure');
    } catch (err) {
        console.error('generateInterviewQuestions failed:', err);
        // Fallback to static questions on any API error
        return {
            questions: staticInterviewQuestions,
            status: "success",
            isFallback: true,
            error: "Connecting to the live AI engine failed. Initializing Offline Mode."
        };
    }
}

export async function evaluateInterviewAnswer(question, idealOutline, userAnswer) {
    const prompt = `
Question: ${question}
Ideal Answer Outline: ${idealOutline}
User Answer: ${userAnswer}

Act as a world-class interviewer. Provide critical and constructive feedback.
- Score: 0 to 100
- Feedback: What was strong? What was technically inaccurate or weak?
- Missing Points: 2-3 specific technical keys they missed.
- Improved Answer: A concise, executive-level answer for this question.

Return ONLY a valid JSON object:
{"score": 85, "feedback": "...", "missingPoints": "...", "improvedAnswer": "..."}`.trim();

    try {
        const raw = await callGemini(prompt);
        return JSON.parse(raw.replace(/```json|```/gi, '').trim());
    } catch (err) {
        console.error('evaluateInterviewAnswer failed:', err);
        return {
            score: 0,
            feedback: "Evaluation engine is currently unavailable. Reviewing your answer against the ideal outline is recommended.",
            missingPoints: "Unable to analyze.",
            improvedAnswer: ""
        };
    }
}
