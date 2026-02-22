/**
 * geminiService.js
 *
 * Provides two AI-powered helpers:
 *   1. extractTopicsFromTranscript(transcriptText, videoTitle)  → string[]
 *   2. generateQuizQuestions(topics, videoTitle)                → QuizQuestion[]
 *
 * Uses the Gemini 2.0 Flash REST API.
 * Falls back to a domain-aware question/topic bank when the API is unavailable.
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const GEMINI_URL = GEMINI_API_KEY
    ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`
    : null;

// ─── Shared fetch helper ──────────────────────────────────────────────────────
export async function callGemini(prompt) {
    if (!GEMINI_URL) throw new Error('No Gemini API key configured.');

    const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
        }),
    });

    if (!res.ok) {
        if (res.status === 429) throw new Error('QUOTA_EXCEEDED: You have reached the Gemini API free limit. Please wait a minute and try again.');
        throw new Error(`Gemini API error ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// ═══════════════════════════════════════════════════════════════════════════
// 1. TOPIC EXTRACTION
// ═══════════════════════════════════════════════════════════════════════════

export async function extractTopicsFromTranscript(transcriptText, videoTitle = '') {
    const trimmed = transcriptText.slice(0, 8000);
    const prompt = `
You are an expert educator. Extract 5 to 8 key concepts from this video transcript.
Video title: "${videoTitle}"
Return ONLY a valid JSON array of short topic strings (2-5 words each). No markdown fences.
Example: ["Variables & Data Types","For Loops","Functions","Scope","Recursion"]
Transcript:
${trimmed}`.trim();

    try {
        const raw = await callGemini(prompt);
        const topics = JSON.parse(raw.replace(/```json|```/gi, '').trim());
        if (Array.isArray(topics) && topics.length > 0) return topics;
        throw new Error('empty response');
    } catch (err) {
        console.warn('extractTopicsFromTranscript fell back to keyword map:', err.message);
        return getTopicsFromTitle(videoTitle);
    }
}

// ─── Domain keyword → topic map ──────────────────────────────────────────────
function getTopicsFromTitle(title = '') {
    const t = title.toLowerCase();
    if (/ui.?ux|figma|design|wireframe|prototype|user experience|user interface|mockup|sketch|branding/.test(t))
        return ['User Research & Personas', 'Wireframing & Prototyping', 'Visual Hierarchy', 'Figma Basics', 'Usability Testing', 'Design Systems'];
    if (/react/.test(t))
        return ['JSX & Components', 'State & Props', 'Hooks (useState, useEffect)', 'React Router', 'Context API', 'Performance Optimisation'];
    if (/next\.?js|nextjs/.test(t))
        return ['App Router', 'Server Components', 'API Routes', 'Data Fetching', 'Middleware', 'Deployment'];
    if (/node\.?js|express/.test(t))
        return ['HTTP & REST Basics', 'Express Routing', 'Middleware', 'Authentication & JWT', 'Database Integration', 'Error Handling'];
    if (/machine learning|deep learning|neural|tensorflow|pytorch/.test(t))
        return ['Supervised Learning', 'Neural Networks', 'Data Preprocessing', 'Model Evaluation', 'Overfitting & Regularisation', 'Feature Engineering'];
    if (/typescript/.test(t))
        return ['Types & Interfaces', 'Generics', 'Type Guards', 'Enums', 'Utility Types', 'TypeScript with React'];
    if (/javascript/.test(t))
        return ['Variables & Closures', 'DOM Manipulation', 'Async/Await & Promises', 'ES6+ Features', 'Event Handling', 'Modules'];
    if (/python/.test(t))
        return ['Variables & Data Types', 'Functions & Scope', 'OOP in Python', 'File Handling', 'Libraries & Modules', 'Error Handling'];
    if (/css|tailwind|sass|scss/.test(t))
        return ['Box Model & Layout', 'Flexbox', 'CSS Grid', 'Responsive Design', 'Animations & Transitions', 'CSS Variables'];
    if (/html/.test(t))
        return ['HTML Structure & Semantics', 'Forms & Inputs', 'Accessibility', 'Meta & SEO', 'Tables & Media', 'HTML5 APIs'];
    if (/django/.test(t))
        return ['Models & ORM', 'Views & Templates', 'URL Routing', 'Forms & Validation', 'Authentication', 'REST Framework'];
    if (/algorithm|data structure/.test(t))
        return ['Arrays & Linked Lists', 'Stacks & Queues', 'Trees & Graphs', 'Sorting Algorithms', 'Dynamic Programming', 'Big-O Complexity'];
    if (/docker|kubernetes|devops|ci.?cd|aws|cloud/.test(t))
        return ['Containers & Images', 'Docker Compose', 'Networking', 'CI/CD Pipelines', 'Cloud Deployment', 'Monitoring & Logging'];
    return ['Core Concepts', 'Fundamentals', 'Advanced Techniques', 'Best Practices', 'Real-World Applications'];
}

// ═══════════════════════════════════════════════════════════════════════════
// 2. QUIZ QUESTION GENERATION
// ═══════════════════════════════════════════════════════════════════════════

export async function generateQuizQuestions(topics, videoTitle = '') {
    const prompt = `
You are an expert educator creating a pre-learning assessment quiz.
The student is about to watch the video: "${videoTitle}"

The student claims they already know the concepts covered in these specific Video Chapters:
${topics.map(t => `- ${t}`).join('\n')}

Generate exactly 5 multiple-choice questions testing conceptual understanding of the EXACT topics covered in those specific chapters. 
DO NOT explicitly mention the chapter names in the questions, just test the underlying concepts.

Return ONLY a valid JSON array with exactly 5 objects. No markdown fences. Shape:
[{"id":"q1","question":"...","options":["A","B","C","D"],"correct":0}]

Rules:
- "correct" is the 0-based index of the correct answer
- Each question must have exactly 4 options
- Questions must be directly about the core concepts of the selected chapters, not vague generic programming questions
- Vary difficulty across questions`.trim();

    try {
        const raw = await callGemini(prompt);
        const questions = JSON.parse(raw.replace(/```json|```/gi, '').trim());
        if (Array.isArray(questions) && questions.length > 0) {
            return questions.map((q, i) => ({ ...q, id: q.id || `q${i + 1}` }));
        }
        throw new Error('empty response');
    } catch (err) {
        console.warn('generateQuizQuestions fell back to question bank:', err.message);
        return getQuestionBankQuestions(topics, videoTitle);
    }
}

// ─── Domain-aware question bank ───────────────────────────────────────────────
// Each domain has 10+ questions; we pick 5 that best match the selected topics.
const QUESTION_BANK = {
    'ui-ux': [
        { question: 'What is the primary purpose of a wireframe in UI/UX design?', options: ['To define the final colour palette', 'To create a low-fidelity structural blueprint of a page', 'To write the application logic', 'To build the database schema'], correct: 1 },
        { question: 'Which of the following best defines "user persona"?', options: ['A real user who tests the product', 'A fictional character representing a user segment based on research', 'The product owner\'s wishlist', 'A legal document about user rights'], correct: 1 },
        { question: 'In Figma, what is a "component"?', options: ['A reusable UI element that can be instantiated multiple times', 'A font file', 'A color variable', 'A keyboard shortcut'], correct: 0 },
        { question: 'What does "visual hierarchy" mean in design?', options: ['Making everything the same size for consistency', 'Arranging elements to guide the viewer\'s eye by importance', 'Using only one typeface throughout', 'Avoiding the use of colour'], correct: 1 },
        { question: 'What is a usability test?', options: ['A test to measure server performance', 'Observing real users interacting with a product to identify pain points', 'A code review process', 'A design sprint methodology'], correct: 1 },
        { question: 'What is a "design system"?', options: ['A collection of reusable components, guidelines, and tokens for consistent UI', 'A project management tool', 'A server-side rendering framework', 'A type of database'], correct: 0 },
        { question: 'What does "affordance" mean in UX design?', options: ['The cost of a design tool', 'A property of an object that suggests how it should be used', 'The number of users on the platform', 'A colour contrast ratio'], correct: 1 },
        { question: 'What is the difference between UX and UI?', options: ['They are identical terms', 'UX focuses on user experience & research; UI focuses on visual interface design', 'UX is only about mobile apps; UI is about web', 'UI covers back-end logic; UX covers databases'], correct: 1 },
        { question: 'What is a "prototype" in design?', options: ['A final shipped product', 'An interactive simulation of a product used for testing before development', 'A type of wireframe tool', 'A user interview transcript'], correct: 1 },
        { question: 'What is "gestalt" theory and why is it relevant to UI design?', options: ['A coding paradigm for UI frameworks', 'A set of psychological principles explaining how people perceive visual groups', 'A cloud deployment strategy', 'A typography classification system'], correct: 1 },
    ],
    'react': [
        { question: 'What does JSX stand for and what does it allow you to write?', options: ['JavaScript XML — HTML-like syntax inside JavaScript', 'JavaScript Extension — server-side templates', 'JSON Extended — configuration files', 'Java Scripting Language'], correct: 0 },
        { question: 'What is the difference between state and props in React?', options: ['They are identical', 'State is internal and mutable; props are external and read-only', 'Props are internal and mutable; state is external', 'State is only used in class components'], correct: 1 },
        { question: 'What hook would you use to perform a side effect like fetching data?', options: ['useState', 'useRef', 'useEffect', 'useMemo'], correct: 2 },
        { question: 'What does the React Context API solve?', options: ['Slow rendering', 'Prop drilling — passing data through many component layers', 'Network requests', 'CSS styling'], correct: 1 },
        { question: 'What is the purpose of the key prop when rendering a list in React?', options: ['To style list items', 'To help React identify which items changed, were added, or removed', 'To sort the list alphabetically', 'To set the tab index'], correct: 1 },
        { question: 'When does useEffect with an empty dependency array [] run?', options: ['On every render', 'Only once, after the initial mount', 'Never', 'On every state change'], correct: 1 },
        { question: 'What is React.memo used for?', options: ['Memoizing expensive calculations', 'Preventing a component from re-rendering if its props have not changed', 'Managing global state', 'Fetching data'], correct: 1 },
    ],
    'node': [
        { question: 'What is the role of middleware in Express.js?', options: ['To store data in a database', 'A function that processes requests before they reach the route handler', 'A templating engine', 'A caching mechanism'], correct: 1 },
        { question: 'What does JWT stand for and what is it used for?', options: ['JSON Web Token — for stateless authentication', 'Java Web Template — for frontend rendering', 'JavaScript Worker Thread — for background tasks', 'JSON Widget Type — for UI components'], correct: 0 },
        { question: 'What is the difference between app.get and app.post in Express?', options: ['No difference', 'app.get handles read requests; app.post handles write/create requests', 'app.get is deprecated', 'app.post returns HTML only'], correct: 1 },
        { question: 'What is the event loop in Node.js?', options: ['A for-loop that runs forever', 'A mechanism that allows Node to perform non-blocking I/O operations', 'A CSS animation helper', 'A database query scheduler'], correct: 1 },
        { question: 'What npm command initialises a new Node.js project?', options: ['npm start', 'npm init', 'npm create', 'npm build'], correct: 1 },
    ],
    'python': [
        { question: 'What is a Python decorator?', options: ['A CSS styling function', 'A function that wraps another function to extend its behaviour without modifying it', 'A type of for-loop', 'A class inheritance pattern'], correct: 1 },
        { question: 'What is the difference between a list and a tuple in Python?', options: ['No difference', 'Lists are mutable; tuples are immutable', 'Tuples are mutable; lists are immutable', 'Lists can only store numbers'], correct: 1 },
        { question: 'What does the __init__ method do in a Python class?', options: ['Deletes the object', 'Acts as the constructor, initialising object attributes when an instance is created', 'Imports a module', 'Prints the object'], correct: 1 },
        { question: 'What is a list comprehension in Python?', options: ['A way to document a list', 'A concise syntax for creating lists from iterables', 'A sorting function', 'A type annotation'], correct: 1 },
        { question: 'What does pip install do?', options: ['Runs a Python script', 'Installs a third-party package from PyPI', 'Compiles Python to machine code', 'Creates a virtualenv'], correct: 1 },
    ],
    'ml': [
        { question: 'What is overfitting in machine learning?', options: ['When a model performs well on training data but poorly on unseen data', 'When a model is too simple to learn patterns', 'When training takes too long', 'When the dataset is too large'], correct: 0 },
        { question: 'What is the purpose of a train/test split?', options: ['To speed up training', 'To evaluate how well a model generalises to unseen data', 'To reduce the dataset size', 'To select features'], correct: 1 },
        { question: 'What does a neural network\'s activation function do?', options: ['Normalises input data', 'Introduces non-linearity, enabling the network to learn complex patterns', 'Stores weights', 'Selects training examples'], correct: 1 },
        { question: 'What is feature engineering?', options: ['Building hardware for ML', 'Creating, selecting, or transforming input variables to improve model performance', 'Training the final model', 'Deploying a model to production'], correct: 1 },
        { question: 'What is gradient descent?', options: ['A database indexing technique', 'An optimisation algorithm that minimises a loss function by iteratively updating weights', 'A data augmentation technique', 'A regularisation method'], correct: 1 },
    ],
    'javascript': [
        { question: 'What is a closure in JavaScript?', options: ['A syntax error', 'A function that remembers its lexical scope even when executed outside that scope', 'A way to close the browser window', 'An arrow function'], correct: 1 },
        { question: 'What is the difference between == and === in JavaScript?', options: ['No difference', '=== checks value AND type; == only checks value with type coercion', '== is stricter than ===', '=== works only with strings'], correct: 1 },
        { question: 'What does async/await do in JavaScript?', options: ['Makes code run faster', 'Allows writing asynchronous code in a synchronous style using Promises', 'Prevents errors', 'Creates background threads'], correct: 1 },
        { question: 'What is event delegation?', options: ['Passing events between components', 'Attaching a single event listener to a parent element to handle events from children', 'Removing event listeners', 'Preventing event bubbling'], correct: 1 },
        { question: 'What is the difference between let, const and var?', options: ['They are identical', 'var is function-scoped; let/const are block-scoped; const cannot be reassigned', 'const is function-scoped; var is block-scoped', 'let can only hold numbers'], correct: 1 },
    ],
    'algorithms': [
        { question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], correct: 2 },
        { question: 'What does Big-O notation describe?', options: ['The exact runtime of an algorithm', 'The upper bound of an algorithm\'s growth rate relative to input size', 'The memory usage only', 'The number of lines of code'], correct: 1 },
        { question: 'Which data structure uses LIFO (Last In, First Out) ordering?', options: ['Queue', 'Stack', 'Linked List', 'Heap'], correct: 1 },
        { question: 'What is dynamic programming?', options: ['Programming with dynamic typing', 'Breaking a problem into overlapping subproblems and storing results to avoid recomputation', 'A type of recursion without base cases', 'Writing flexible code'], correct: 1 },
        { question: 'What is the time complexity of quicksort in the average case?', options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], correct: 1 },
    ],
    'css': [
        { question: 'What is the CSS box model?', options: ['A 3D CSS animation technique', 'A model where every element is a box with content, padding, border, and margin', 'A CSS preprocessor concept', 'A layout grid system'], correct: 1 },
        { question: 'What is the difference between Flexbox and Grid?', options: ['They are identical', 'Flexbox is one-dimensional (row or column); Grid is two-dimensional (rows AND columns)', 'Grid is deprecated', 'Flexbox only works in Chrome'], correct: 1 },
        { question: 'What does "position: absolute" do?', options: ['Keeps the element in the normal document flow', 'Positions the element relative to its nearest positioned ancestor, removing it from normal flow', 'Makes the element fixed to the viewport', 'Hides the element'], correct: 1 },
        { question: 'What is a CSS custom property (variable)?', options: ['A JavaScript variable used in CSS', 'A reusable value defined with -- prefix, e.g., --primary-color', 'A deprecated CSS feature', 'A class name'], correct: 1 },
        { question: 'What does "z-index" control?', options: ['Horizontal position', 'The stacking order of elements along the z-axis (depth)', 'Font size', 'Opacity'], correct: 1 },
    ],
    'generic': [
        { question: 'Why is separation of concerns an important software principle?', options: ['It makes code slower', 'It divides a program into distinct sections, each handling a specific concern, improving maintainability', 'It reduces the number of files', 'It is only relevant for databases'], correct: 1 },
        { question: 'What is version control and why is it important?', options: ['A system for monitoring server performance', 'A system that tracks changes to code, enables collaboration, and allows reverting to previous states', 'A deployment pipeline tool', 'A testing framework'], correct: 1 },
        { question: 'What does DRY stand for in software development?', options: ['Design, Refactor, Yield', 'Don\'t Repeat Yourself — avoid duplicating logic or data', 'Dynamic Runtime Yield', 'Debug, Reset, Yield'], correct: 1 },
        { question: 'What is the purpose of unit testing?', options: ['To test the entire application flow end-to-end', 'To test individual functions or components in isolation to verify they work correctly', 'To measure server load', 'To validate database schemas'], correct: 1 },
        { question: 'What is an API?', options: ['A type of database', 'A set of rules and protocols that allows different software programs to communicate', 'A CSS framework', 'A version control system'], correct: 1 },
    ],
};

function detectDomain(topics, videoTitle) {
    const combined = [...topics, videoTitle].join(' ').toLowerCase();
    if (/ui.?ux|figma|design|wireframe|prototype|user experience/.test(combined)) return 'ui-ux';
    if (/react/.test(combined)) return 'react';
    if (/node|express/.test(combined)) return 'node';
    if (/python/.test(combined)) return 'python';
    if (/machine learning|neural|tensorflow|pytorch/.test(combined)) return 'ml';
    if (/javascript/.test(combined)) return 'javascript';
    if (/algorithm|data structure|sorting|graph|tree/.test(combined)) return 'algorithms';
    if (/css|tailwind|flexbox|grid|layout/.test(combined)) return 'css';
    return 'generic';
}

function getQuestionBankQuestions(topics, videoTitle) {
    const domain = detectDomain(topics, videoTitle);
    const pool = QUESTION_BANK[domain] || QUESTION_BANK.generic;
    // Shuffle and take 5
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5).map((q, i) => ({ ...q, id: `q${i + 1}` }));
}

// ═══════════════════════════════════════════════════════════════════════════
// 3. NOTES GENERATION FROM TRANSCRIPT
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Generate structured, effective study notes from a video transcript.
 * @param {Array<{text: string, start: number}>} transcriptItems  - Raw transcript segments
 * @param {string} videoTitle - Title of the video
 * @returns {Promise<string>} Markdown-formatted notes
 */
export async function generateNotesFromTranscript(transcriptItems, videoTitle = '') {
    // Combine transcript items into readable text (limit to ~10000 chars for API)
    const fullText = transcriptItems
        .map((item) => item.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 10000);

    const prompt = `
You are an expert educator and academic note-taker. Based on the following video transcript, create professional, comprehensive, and exhaustive lecture notes.

Video Title: "${videoTitle}"

Transcript:
${fullText}

Generate a "whole text of notes" that acts as a definitive study guide for this video. Use the following detailed markdown format:

# 📘 Comprehensive Study Guide: ${videoTitle}

## 🎯 Executive Summary
Provide a thorough 3-4 sentence overview of the core mission, target audience, and key learning outcomes of this lecture.

## 🔑 Core Pillars & Theoretical Framework
Identify the foundational concepts or "pillars" discussed in the video. For each, provide a deep-dive explanation with clear sub-points.

## 🧠 Detailed Technical Breakdown
Go through the lecture chronologically or logically. Document every major point, explanation, and example provided. Use hierarchical bullet points (up to 3 levels deep if needed).

## 📊 Key Highlights & Comparison Tables (if applicable)
If the video compares techniques or tools, create a table or list highlighting the pros/cons.

## 📌 Critical Insights & Expert Best Practices
What are the "pro tips" mentioned? What common mistakes should be avoided? Highlight these with specific attention.

## 📝 Comprehensive Technical Glossary
An exhaustive list of all technical terms, libraries, or methodologies mentioned, with simplified yet professional definitions.

## 📋 Summary & Synthesis
A multi-paragraph synthesis of how these concepts interconnect and their importance in the broader field.

## 🚀 Recommended Implementation & Next Steps
Based on the video content, suggest 3-5 specific project ideas or exercises the student should perform to master the material.

Rules:
- DO NOT mention AI, Gemini, or being an AI model.
- Use a professional, authoritative, and educational tone.
- Captured EVERY technical detail from the transcript.
- Include specific code snippets or commands EXPLICITLY as mentioned in the text.
- Format for maximum readability with headings, sub-headings, emoji indicators, and bold text.
- The outcome must feel like a definitive "textbook" chapter on the subject.
`.trim();

    try {
        const raw = await callGemini(prompt);
        if (raw && raw.trim().length > 100) return raw.trim();
        throw new Error('empty or too short response');
    } catch (err) {
        console.warn('generateNotesFromTranscript failed, using fallback:', err.message);
        // Fallback: basic notes from transcript text
        return generateFallbackNotes(transcriptItems, videoTitle);
    }
}

function generateFallbackNotes(transcriptItems, videoTitle) {
    const text = transcriptItems.map((i) => i.text).join(' ').trim();
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
    const keyPoints = sentences
        .filter((s) => s.trim().length > 30)
        .slice(0, 10)
        .map((s) => `- ${s.trim()}`);

    return `# 📚 Notes: ${videoTitle}

## 🎯 Overview
These notes were generated from the video transcript of "${videoTitle}".

## 📖 Key Points from the Video
${keyPoints.join('\n')}

## 📝 Summary
This video covers "${videoTitle}". Review the transcript tab for the full details of the lecture.

## ✅ Next Steps
- Re-watch sections you found difficult
- Practice the concepts discussed
- Take your own notes while re-watching
`;
}

// ═══════════════════════════════════════════════════════════════════════════
// 4. CHAPTER-SPECIFIC NOTES GENERATION
// ═══════════════════════════════════════════════════════════════════════════

export async function generateChapterNotes(chapterTitle, transcriptText, videoTitle = '') {
    const trimmed = transcriptText.slice(0, 15000); // Focus on the chapter's dialogue
    const prompt = `
You are a Subject Matter Expert and Educational Consultant. Your goal is to provide high-quality, comprehensive study notes for a specific chapter of a course.

Course Name: "${videoTitle}"
Chapter Focus: "${chapterTitle}"

Context (Transcript of dialogue for this chapter):
---
${trimmed}
---

Task:
Generate structured study notes for THIS CHAPTER ONLY. The notes should be professional, insightful, and clearly formatted.

Structure Requirements:
1. # 📓 ${chapterTitle} (as the main header)
2. ## 🎯 Chapter Overview: A 1-2 sentence summary of what this chapter covers within the context of ${videoTitle}.
3. ## 🧠 Core Concepts: Detailed breakdown of the main ideas, theories, or techniques discussed. Use bullet points and sub-bullets.
4. ## 💡 Key Takeaways: The most important points a student must remember.
5. ## 🛠️ Practical Application (if applicable): How to use these concepts in a real-world scenario or code.
6. ## 📚 Glossary: Define any technical terms introduced in this segment.

Formatting Rules:
- Output ONLY the Markdown content.
- Use bold text for emphasis on key terms.
- Use code blocks for any technical commands or snippets mentioned.
- Do NOT include introductory or concluding remarks like "Here are the notes...". Use an authoritative, educational tone.
`.trim();

    try {
        const raw = await callGemini(prompt);
        return raw;
    } catch (err) {
        console.warn('generateChapterNotes failed:', err.message);
        return `### ${chapterTitle}\n\n*Sorry, we couldn't generate AI notes for this chapter at the moment. Please try again later.*`;
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// 5. TOPIC-SPECIFIC GENERATION (LAZY LOADING)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Extract specific sub-topics/concepts from a chapter transcript.
 */
export async function extractTopicsFromChapter(transcriptText, chapterTitle = '') {
    const trimmed = transcriptText.slice(0, 8000);
    const prompt = `
You are an expert educational curator. Given this transcript for a chapter titled "${chapterTitle}", identify the 3 to 5 most important specific sub-topics or concepts discussed.
Return ONLY a valid JSON array of strings. Each string should be a short, professional topic name (2-5 words).
Example: ["Memory Management in Python", "The Global Interpreter Lock", "Reference Counting"]
Transcript:
${trimmed}`.trim();

    try {
        const raw = await callGemini(prompt);
        const topics = JSON.parse(raw.replace(/```json|```/gi, '').trim());
        if (Array.isArray(topics) && topics.length > 0) return topics;
        throw new Error('empty response');
    } catch (err) {
        console.warn('extractTopicsFromChapter failed:', err.message);
        return ['Core Concept Overview', 'Technical Implementation', 'Key Professional Takeaways'];
    }
}

/**
 * Generate a short, focused note for a specific sub-topic.
 */
export async function generateTopicNote(courseTitle, chapterTitle, topicTitle, chapterTranscript) {
    const trimmed = chapterTranscript.slice(0, 10000);
    const prompt = `
You are an expert educator. Generate a concise, high-impact study note for a specific topic within a larger lecture.

Course: "${courseTitle}"
Chapter: "${chapterTitle}"
Specific Topic: "${topicTitle}"

Context (Chapter Transcript):
---
${trimmed}
---

Task:
Generate a 2-3 paragraph educational summary focusing EXCLUSIVELY on "${topicTitle}". 
- Use Markdown formatting.
- Include a "💡 Key Insight" section.
- If the transcript mentions a specific example or code snippet related to this topic, include it.
- Maintain a professional, academic tone.
- Do NOT include any filler text like "Here is the note".
`.trim();

    try {
        return await callGemini(prompt);
    } catch (err) {
        console.error('generateTopicNote error:', err);
        return `*Failed to generate note for ${topicTitle}. Please try again.*`;
    }
}
