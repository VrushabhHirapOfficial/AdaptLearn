import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';
import { SearchProvider } from './context/SearchContext';
import { lazy, Suspense } from 'react';
import Landing from './pages/Landing';

// Lazy-load all non-landing pages
const Signup = lazy(() => import('./pages/Signup'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const MyLearning = lazy(() => import('./pages/MyLearning'));
const Quiz = lazy(() => import('./pages/Quiz'));
const Revision = lazy(() => import('./pages/Revision'));
const Projects = lazy(() => import('./pages/Projects'));
const InterviewPrep = lazy(() => import('./pages/InterviewPrep'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Profile = lazy(() => import('./pages/Profile'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const CourseRecommendation = lazy(() => import('./pages/CourseRecommendation'));
const PreVideoQuiz = lazy(() => import('./pages/PreVideoQuiz'));

// Route protection components
const ProtectedRoute = ({ children }) => {
    const { currentUser, loading } = useAuth();
    if (loading) return <PageLoader />;
    return currentUser ? children : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
    const { currentUser, loading } = useAuth();
    if (loading) return <PageLoader />;
    return !currentUser ? children : <Navigate to="/dashboard" />;
};

// Minimal loading fallback
const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="w-6 h-6 border-2 border-current border-t-transparent rounded-full animate-spin" />
    </div>
);

function App() {
    return (
        <ThemeProvider>
            <SearchProvider>
                <Router>
                    <Suspense fallback={<PageLoader />}>
                        <Routes>
                            <Route path="/" element={<Landing />} />

                            {/* Public only routes */}
                            <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                            <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

                            {/* Protected routes */}
                            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                            <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
                            <Route path="/courses/recommendation" element={<ProtectedRoute><CourseRecommendation /></ProtectedRoute>} />
                            <Route path="/courses/:id" element={<ProtectedRoute><CourseDetail /></ProtectedRoute>} />
                            <Route path="/my-learning" element={<ProtectedRoute><MyLearning /></ProtectedRoute>} />
                            <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
                            <Route path="/pre-quiz" element={<ProtectedRoute><PreVideoQuiz /></ProtectedRoute>} />
                            <Route path="/revision" element={<ProtectedRoute><Revision /></ProtectedRoute>} />
                            <Route path="/projects" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
                            <Route path="/interview-prep" element={<ProtectedRoute><InterviewPrep /></ProtectedRoute>} />
                            <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
                            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

                            <Route path="/privacy" element={<PrivacyPolicy />} />
                            <Route path="/terms" element={<TermsOfService />} />
                        </Routes>
                    </Suspense>
                </Router>
            </SearchProvider>
        </ThemeProvider>
    );
}

export default App;
