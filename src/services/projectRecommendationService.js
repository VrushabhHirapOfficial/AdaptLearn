import { callGemini } from './geminiService';

/**
 * projectRecommendationService.js
 * 
 * Logic to generate adaptive project ideas based on user's course progress.
 */

export async function generateProjectRecommendations(userData) {
    const { courses = [], stats = {} } = userData;
    const { conceptsMastered = 0, quizAccuracy = 0 } = stats;

    // Focus on the most recently accessed course (matching "My Learning" logic)
    const activeCourse = courses.sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))[0];

    if (!activeCourse) {
        return {
            error: "Please enroll in a course to get project recommendations.",
            status: "empty"
        };
    }

    const { title, progress, difficulty } = activeCourse;

    // Logic for adaptive difficulty (can be influenced by aggregate stats)
    let targetDifficulty = "Beginner";
    if (progress >= 35 || conceptsMastered > 20) targetDifficulty = "Intermediate";
    if (progress > 75 || conceptsMastered > 50) targetDifficulty = "Advanced";

    const prompt = `
You are a Senior Project Architect. Suggest 3 unique, real-world project ideas for a student based on their "My Learning" dashboard activity.

User Profiling:
- Concepts Mastered: ${conceptsMastered}
- Recent Mastery Level: ${quizAccuracy}%
- Active Focus: ${title} (${progress}% complete)
- Baseline Difficulty: ${difficulty}
- Target Project Difficulty: ${targetDifficulty}

Generate exactly 3 project ideas. For each, include:
- Title
- Real-world use case
- System flow/Architecture summary
- Tech stack recommendation (tailored to ${title})
- Difficulty Level: ${targetDifficulty}
- Stretch goals (advanced features)

Return ONLY a valid JSON array of objects. No markdown fences.
JSON schema:
[{"title": "...", "useCase": "...", "flow": "...", "techStack": ["..."], "difficulty": "...", "stretchGoals": ["..."]}]`.trim();

    try {
        const raw = await callGemini(prompt);
        const projects = JSON.parse(raw.replace(/```json|```/gi, '').trim());

        if (Array.isArray(projects) && projects.length > 0) {
            return { projects, status: "success", targetDifficulty };
        }
        throw new Error('Invalid AI response format');
    } catch (err) {
        console.error('generateProjectRecommendations failed:', err);
        return {
            error: "Failed to generate project ideas. Please try again soon.",
            status: "error"
        };
    }
}
