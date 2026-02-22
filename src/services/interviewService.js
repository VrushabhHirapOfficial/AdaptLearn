import { callGemini } from './geminiService';

/**
 * interviewService.js
 * 
 * Logic to generate adaptive interview questions using Gemini AI.
 */

export async function generateInterviewQuestions(userData) {
    const { courses = [], name = 'User', stats = {} } = userData;
    const { conceptsMastered = 0, quizAccuracy = 0, totalHours = 0 } = stats;

    // Filter for completed or highly progressed courses to ensure topical relevance
    const relevantCourses = courses.filter(c => c.progress > 0);

    if (relevantCourses.length === 0) {
        return {
            error: "No active courses found. Complete some modules to unlock personalized interview prep!",
            status: "empty"
        };
    }

    const courseSummary = relevantCourses.map(c =>
        `- ${c.title} (${c.progress}% complete, Level: ${c.difficulty || 'Intermediate'})`
    ).join('\n');

    const prompt = `
You are an elite Tech Interviewer. Your task is to generate a personalized mock interview for ${name}.
Based on their learning journey from the "My Learning" dashboard:
- Total Learning Time: ${totalHours} hours
- Concepts Mastered: ${conceptsMastered}
- Overall Quiz Accuracy: ${quizAccuracy}%

Detailed progress in courses (sorted by most recent):
${courseSummary}

Generate exactly 10 interview questions structured as follows:
- 3 Logical Reasoning questions (problem-solving, puzzles)
- 3 Conceptual Theory questions (fundamental principles of the learned tech)
- 3 Coding/Programmatic questions (pseudo-code or specific implementations)
- 1 Real-world Scenario question (architecture or soft-skill technical challenge)

RULES:
1. Questions MUST match the difficulty levels specified for each course.
2. Return ONLY a valid JSON array of objects. No markdown fences.
3. Each object should have:
   - "id": unique string (e.g., "q1")
   - "type": "logical" | "conceptual" | "coding" | "scenario"
   - "question": The question text
   - "difficulty": "Beginner" | "Intermediate" | "Advanced"
   - "answerKey": A concise, hidden answer key or hints for evaluation.

JSON format example:
[{"id":"q1", "type":"conceptual", "question":"...", "difficulty":"Intermediate", "answerKey":"..."}]`.trim();

    try {
        const raw = await callGemini(prompt);
        const questions = JSON.parse(raw.replace(/```json|```/gi, '').trim());

        if (Array.isArray(questions) && questions.length > 0) {
            return { questions, status: "success" };
        }
        throw new Error('Invalid AI response');
    } catch (err) {
        console.error('generateInterviewQuestions failed:', err);
        return {
            error: "Failed to generate questions. Please try again later.",
            status: "error"
        };
    }
}

/**
 * Optional: Evaluate user answer using Gemini
 */
export async function evaluateInterviewAnswer(question, userAnswer) {
    const prompt = `
Question: ${question}
User Answer: ${userAnswer}

Act as an interviewer. Provide constructive feedback on the user's answer.
- Score: 0 to 10
- Feedback: What was good, what was missing?
- Better Answer: Provide a concise exemplary answer.

Return ONLY a valid JSON object:
{"score": 8, "feedback": "...", "exemplaryAnswer": "..."}`.trim();

    try {
        const raw = await callGemini(prompt);
        return JSON.parse(raw.replace(/```json|```/gi, '').trim());
    } catch (err) {
        console.error('evaluateInterviewAnswer failed:', err);
        return { score: 0, feedback: "Unable to evaluate at this time.", exemplaryAnswer: "" };
    }
}
