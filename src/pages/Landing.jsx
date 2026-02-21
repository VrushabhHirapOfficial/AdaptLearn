import { lazy, Suspense } from 'react';
import Layout from '../components/layout/Layout';
import Hero from '../components/sections/Hero';

// Lazy-load below-the-fold sections
const ProblemSection = lazy(() => import('../components/sections/ProblemSection'));
const BeforeAfter = lazy(() => import('../components/sections/BeforeAfter'));
const Features = lazy(() => import('../components/sections/Features'));
const StatsSection = lazy(() => import('../components/sections/StatsSection'));
const SkillShowcase = lazy(() => import('../components/sections/SkillShowcase'));
const HowItWorks = lazy(() => import('../components/sections/HowItWorks'));
const CallToAction = lazy(() => import('../components/sections/CallToAction'));

export default function Landing() {
    return (
        <Layout>
            <Hero />
            <Suspense fallback={null}>
                {/* <ProblemSection /> */}
                <BeforeAfter />
                <Features />
                <SkillShowcase />
                <HowItWorks />
                <StatsSection />
                <CallToAction />
            </Suspense>
        </Layout>
    );
}
