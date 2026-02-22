import { callGemini } from './geminiService';
import { staticProjects } from '../data/staticProjects';

/**
 * projectRecommendationService.js
 * 
 * Logic to generate adaptive project ideas based on user's course progress.
 */

export async function generateProjectRecommendations(userData) {
    const { courses = [], stats = {} } = userData;
    const { conceptsMastered = 0, quizAccuracy = 0 } = stats;

    // Focus on the most recently accessed course (matching "My Learning" logic)
    const sortedCourses = [...courses].sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
    const activeCourse = sortedCourses[0];

    // Fallback logic for no courses
    if (!activeCourse) {
        console.log("No active course found. Providing beginner fallbacks.");
        const beginnerProjects = staticProjects.flatMap(cat =>
            cat.projects.filter(p => p.difficulty === 'Beginner')
        ).slice(0, 3);

        return {
            projects: beginnerProjects,
            status: "success",
            targetDifficulty: "Beginner",
            isFallback: true,
            message: "Enroll in a course to get targeted projects! Here are some great starting points."
        };
    }

    const { title, progress, difficulty, category } = activeCourse;
    console.log(`Generating projects for focus: ${title} (${category})`);

    // Logic for adaptive difficulty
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
        // Robust JSON extraction
        const jsonMatch = raw.match(/\[[\s\S]*\]/);
        const cleaned = jsonMatch ? jsonMatch[0] : raw.replace(/```json|```/gi, '').trim();
        const projects = JSON.parse(cleaned);

        if (Array.isArray(projects) && projects.length > 0) {
            return { projects, status: "success", targetDifficulty };
        }
        throw new Error('Invalid AI response structure');
    } catch (err) {
        console.error('AI Project Generation failed, using static fallback:', err);

        // 1. Try to match specific category
        let matchedCategory = staticProjects.find(cat =>
            cat.category.toLowerCase() === (category || '').toLowerCase() ||
            (category || '').toLowerCase().includes(cat.category.toLowerCase()) ||
            cat.category.toLowerCase().includes((category || '').toLowerCase())
        );

        // 2. If no direct match, try to find category based on title keywords
        if (!matchedCategory && title) {
            const lowTitle = title.toLowerCase();
            if (lowTitle.includes('react') || lowTitle.includes('web')) matchedCategory = staticProjects.find(c => c.category === 'Frontend');
            else if (lowTitle.includes('python') || lowTitle.includes('api')) matchedCategory = staticProjects.find(c => c.category === 'Backend');
            else if (lowTitle.includes('ai') || lowTitle.includes('learning')) matchedCategory = staticProjects.find(c => c.category === 'AI / ML');
            else if (lowTitle.includes('system') || lowTitle.includes('design')) matchedCategory = staticProjects.find(c => c.category === 'Architecture');
        }

        // 3. Absolute fallback
        if (!matchedCategory) matchedCategory = staticProjects[0];

        // Filter projects by difficulty, but fallback to any in category if empty
        let finalFallbacks = matchedCategory.projects.filter(p => p.difficulty === targetDifficulty);
        if (finalFallbacks.length === 0) {
            finalFallbacks = matchedCategory.projects;
        }

        return {
            projects: finalFallbacks.slice(0, 3),
            status: "success",
            targetDifficulty,
            isFallback: true,
            error: null // Clear error to ensure UI renders projects
        };
    }
}
