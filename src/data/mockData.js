// ─── Courses ────────────────────────────────────────────
export const courses = [
  {
    id: 'react_101',
    title: 'React Fundamentals',
    description: 'Master the building blocks of modern web applications with React.',
    difficulty: 'Beginner',
    progress: 72,
    lessons: 18,
    duration: '12h 30m',
    thumbnail: null,
    color: 'from-blue-500 to-cyan-400',
    category: 'Frontend',
  },
  {
    id: 'python_301',
    title: 'Advanced Python',
    description: 'Deep dive into Python with decorators, generators, async patterns and more.',
    difficulty: 'Advanced',
    progress: 45,
    lessons: 24,
    duration: '18h 00m',
    thumbnail: null,
    color: 'from-yellow-400 to-orange-500',
    category: 'Backend',
  },
  {
    id: 'dsa_201',
    title: 'Data Structures & Algorithms',
    description: 'Build a strong foundation in DSA for coding interviews and system design.',
    difficulty: 'Intermediate',
    progress: 30,
    lessons: 32,
    duration: '24h 00m',
    thumbnail: null,
    color: 'from-purple-500 to-pink-500',
    category: 'Computer Science',
  },
  {
    id: 'machine_learning_101',
    title: 'Machine Learning Basics',
    description: 'Understand supervised learning, neural networks, and model evaluation.',
    difficulty: 'Intermediate',
    progress: 15,
    lessons: 20,
    duration: '16h 00m',
    thumbnail: null,
    color: 'from-emerald-500 to-teal-400',
    category: 'AI / ML',
  },
  {
    id: 'system_design_101',
    title: 'System Design Masterclass',
    description: 'Learn to design scalable systems — load balancers, databases, caching and more.',
    difficulty: 'Advanced',
    progress: 60,
    lessons: 14,
    duration: '10h 00m',
    thumbnail: null,
    color: 'from-rose-500 to-red-400',
    category: 'Architecture',
  },
  {
    id: 'java_101',
    title: 'Java Spring Boot',
    description: 'Build production-grade REST APIs with Spring Boot, JPA and Security.',
    difficulty: 'Intermediate',
    progress: 0,
    lessons: 22,
    duration: '15h 30m',
    thumbnail: null,
    color: 'from-orange-500 to-amber-400',
    category: 'Backend',
  },
];

// ─── Course Detail (single course view) ─────────────────
export const courseDetail = {
  id: 'react-fundamentals',
  title: 'React Fundamentals',
  description: 'Master the building blocks of modern web applications with React.',
  concepts: [
    { id: 1, title: 'JSX & Components', completed: true },
    { id: 2, title: 'Props & State', completed: true },
    { id: 3, title: 'Event Handling', completed: true },
    { id: 4, title: 'Conditional Rendering', completed: false },
    { id: 5, title: 'Lists & Keys', completed: false },
    { id: 6, title: 'useEffect & Lifecycle', completed: false },
    { id: 7, title: 'Custom Hooks', completed: false },
    { id: 8, title: 'Context API', completed: false },
  ],
  transcript: `Welcome to React Fundamentals! In this lesson, we'll explore how JSX works under the hood and why components are the building blocks of every React application.\n\nJSX allows you to write HTML-like syntax in your JavaScript files. Behind the scenes, it compiles to React.createElement() calls. Components can be either function components or class components, but modern React strongly favors functions with hooks.\n\nLet's build your first component together...`,
  recommendedVideos: [
    { id: 1, title: 'Understanding Virtual DOM', duration: '8:30' },
    { id: 2, title: 'State Management Patterns', duration: '12:15' },
    { id: 3, title: 'React Performance Tips', duration: '10:45' },
    { id: 4, title: 'Building Custom Hooks', duration: '14:20' },
  ],
  notes: '',
  progress: 37.5,
};

// ─── Quiz Data ──────────────────────────────────────────
export const quizQuestions = [
  {
    id: 1,
    question: 'What is the correct way to create a React component?',
    options: [
      'function MyComponent() { return <div /> }',
      'const MyComponent = <div />',
      'class MyComponent { render() {} }',
      'React.component("MyComponent")',
    ],
    correct: 0,
  },
  {
    id: 2,
    question: 'Which hook is used for side effects in React?',
    options: ['useState', 'useEffect', 'useContext', 'useReducer'],
    correct: 1,
  },
  {
    id: 3,
    question: 'What does JSX stand for?',
    options: [
      'JavaScript XML',
      'Java Syntax Extension',
      'JSON XML Syntax',
      'JavaScript Extension',
    ],
    correct: 0,
  },
  {
    id: 4,
    question: 'How do you pass data from parent to child in React?',
    options: ['State', 'Props', 'Context', 'Refs'],
    correct: 1,
  },
  {
    id: 5,
    question: 'What is the virtual DOM?',
    options: [
      'A copy of the real DOM kept in memory',
      'A server-side rendering technique',
      'A CSS framework',
      'A testing library',
    ],
    correct: 0,
  },
];

// ─── Revision Cards ─────────────────────────────────────
export const revisionCards = [
  {
    id: 1,
    concept: 'React Hooks — useEffect',
    lastStudied: '2 days ago',
    nextRevision: 'Today',
    urgency: 'high',
    subject: 'React',
  },
  {
    id: 2,
    concept: 'Binary Search Algorithm',
    lastStudied: '5 days ago',
    nextRevision: 'Tomorrow',
    urgency: 'medium',
    subject: 'DSA',
  },
  {
    id: 3,
    concept: 'SQL Joins & Subqueries',
    lastStudied: '1 week ago',
    nextRevision: 'Today',
    urgency: 'high',
    subject: 'Databases',
  },
  {
    id: 4,
    concept: 'Python Decorators',
    lastStudied: '3 days ago',
    nextRevision: 'In 2 days',
    urgency: 'low',
    subject: 'Python',
  },
  {
    id: 5,
    concept: 'REST API Design',
    lastStudied: '4 days ago',
    nextRevision: 'Today',
    urgency: 'high',
    subject: 'Backend',
  },
  {
    id: 6,
    concept: 'CSS Flexbox & Grid',
    lastStudied: '1 day ago',
    nextRevision: 'In 3 days',
    urgency: 'low',
    subject: 'Frontend',
  },
];

// ─── Projects ───────────────────────────────────────────
export const projects = [
  {
    id: 1,
    title: 'E-Commerce Dashboard',
    difficulty: 'Intermediate',
    skills: ['React', 'Tailwind CSS', 'Chart.js'],
    description: 'Build a responsive admin dashboard with product management and analytics.',
  },
  {
    id: 2,
    title: 'Chat Application',
    difficulty: 'Advanced',
    skills: ['WebSocket', 'Node.js', 'React'],
    description: 'Create a real-time chat app with rooms, typing indicators, and message history.',
  },
  {
    id: 3,
    title: 'Weather App',
    difficulty: 'Beginner',
    skills: ['API Integration', 'React', 'CSS'],
    description: 'Fetch and display weather data with a clean, animated interface.',
  },
  {
    id: 4,
    title: 'Portfolio Website',
    difficulty: 'Beginner',
    skills: ['HTML', 'CSS', 'JavaScript'],
    description: 'Design and build a personal portfolio with smooth animations and responsive layout.',
  },
  {
    id: 5,
    title: 'Task Management API',
    difficulty: 'Intermediate',
    skills: ['Spring Boot', 'REST', 'PostgreSQL'],
    description: 'Build a full CRUD REST API for task management with authentication.',
  },
  {
    id: 6,
    title: 'ML Image Classifier',
    difficulty: 'Advanced',
    skills: ['Python', 'TensorFlow', 'Flask'],
    description: 'Train a CNN to classify images and serve predictions via a REST API.',
  },
];

// ─── Interview Questions ────────────────────────────────
export const interviewQuestions = [
  "Tell me about yourself and your experience with software development.",
  "What is the difference between == and === in JavaScript?",
  "Explain the concept of closures in JavaScript.",
  "How does React's virtual DOM work?",
  "What are the SOLID principles in object-oriented programming?",
  "Describe a challenging bug you've fixed and your approach.",
  "What is the difference between SQL and NoSQL databases?",
  "How would you design a URL shortening service?",
  "Explain the difference between REST and GraphQL.",
  "What is your approach to testing in software development?",
];

// ─── Analytics Data ─────────────────────────────────────
export const analyticsData = {
  learningTime: [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.2 },
    { day: 'Wed', hours: 1.8 },
    { day: 'Thu', hours: 4.0 },
    { day: 'Fri', hours: 2.9 },
    { day: 'Sat', hours: 1.2 },
    { day: 'Sun', hours: 3.5 },
  ],
  accuracy: [
    { week: 'W1', score: 65 },
    { week: 'W2', score: 70 },
    { week: 'W3', score: 68 },
    { week: 'W4', score: 78 },
    { week: 'W5', score: 82 },
    { week: 'W6', score: 85 },
    { week: 'W7', score: 88 },
    { week: 'W8', score: 91 },
  ],
  conceptMastery: [
    { concept: 'React', mastery: 85 },
    { concept: 'Python', mastery: 72 },
    { concept: 'DSA', mastery: 58 },
    { concept: 'SQL', mastery: 90 },
    { concept: 'System Design', mastery: 45 },
    { concept: 'Java', mastery: 65 },
  ],
  weeklyProgress: [
    { week: 'W1', lessons: 5, quizzes: 2 },
    { week: 'W2', lessons: 8, quizzes: 3 },
    { week: 'W3', lessons: 6, quizzes: 4 },
    { week: 'W4', lessons: 10, quizzes: 5 },
    { week: 'W5', lessons: 7, quizzes: 3 },
    { week: 'W6', lessons: 12, quizzes: 6 },
  ],
};

// ─── User Profile ───────────────────────────────────────
export const userProfile = {
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: null,
  initials: 'JD',
  learningStyle: 'Visual Learner',
  joinedDate: 'January 2025',
  coursesEnrolled: 4,
  totalHours: 86,
  currentStreak: 12,
  longestStreak: 28,
  achievements: [
    { id: 1, title: 'First Quiz', icon: '🎯', earned: true },
    { id: 2, title: '7-Day Streak', icon: '🔥', earned: true },
    { id: 3, title: 'Course Complete', icon: '🎓', earned: true },
    { id: 4, title: '30-Day Streak', icon: '⚡', earned: false },
    { id: 5, title: 'Quiz Master', icon: '🏆', earned: false },
    { id: 6, title: 'Project Builder', icon: '🚀', earned: false },
  ],
};

// ─── Testimonials ───────────────────────────────────────
export const testimonials = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Computer Science Student',
    quote: "AdaptLearn completely changed how I study. The spaced repetition feature alone doubled my retention rate. I went from struggling with algorithms to acing my DSA course.",
    avatar: null,
    initials: 'SC',
  },
  {
    id: 2,
    name: 'Rahul Patel',
    role: 'Self-taught Developer',
    quote: "The adaptive quizzes are incredible — they focus exactly on the areas I'm weakest in. I landed my first dev job after 4 months of using AdaptLearn.",
    avatar: null,
    initials: 'RP',
  },
  {
    id: 3,
    name: 'Emily Rodriguez',
    role: 'Bootcamp Graduate',
    quote: "The interview prep feature gave me the confidence I needed. It felt like practicing with a real interviewer. Highly recommend for anyone preparing for tech interviews.",
    avatar: null,
    initials: 'ER',
  },
];

// ─── My Learning Data ───────────────────────────────────
export const myLearningData = {
  enrolledCourses: [
    { id: 'react_101', title: 'React Fundamentals', progress: 72, lastAccessed: '2 hours ago' },
    { id: 'python_301', title: 'Advanced Python', progress: 45, lastAccessed: '1 day ago' },
    { id: 'dsa_201', title: 'Data Structures & Algorithms', progress: 30, lastAccessed: '3 days ago' },
    { id: 'system_design_101', title: 'System Design Masterclass', progress: 60, lastAccessed: '5 hours ago' },
  ],
  recentActivity: [
    { id: 1, action: 'Completed lesson', detail: 'JSX & Components', course: 'React Fundamentals', time: '2 hours ago' },
    { id: 2, action: 'Scored 85%', detail: 'Python Basics Quiz', course: 'Advanced Python', time: '1 day ago' },
    { id: 3, action: 'Started lesson', detail: 'Linked Lists', course: 'Data Structures & Algorithms', time: '3 days ago' },
    { id: 4, action: 'Completed project', detail: 'REST API Design', course: 'System Design Masterclass', time: '5 days ago' },
  ],
  stats: {
    totalHours: 86,
    coursesCompleted: 2,
    quizzesTaken: 34,
    avgScore: 82,
  },
};
