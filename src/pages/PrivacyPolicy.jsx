import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';

export default function PrivacyPolicy() {
      useEffect(() => { window.scrollTo(0, 0); }, []);

      return (
            <Layout>
                  <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
                        <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors mb-10">
                              <ArrowLeft size={16} />
                              Back to Home
                        </Link>

                        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
                              Privacy Policy
                        </h1>
                        <p className="text-sm text-white/30 mb-12 border-b border-white/[0.06] pb-8">
                              Last updated: February 18, 2026
                        </p>

                        <div className="space-y-10 text-white/50 text-sm leading-relaxed">
                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">1. Introduction</h2>
                                    <p>
                                          AdaptLearn ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our adaptive learning platform, including our website and any related services (collectively, the "Platform").
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">2. Information We Collect</h2>
                                    <h3 className="text-base font-semibold text-white/70 mb-3">2.1 Personal Information</h3>
                                    <p className="mb-3">When you create an account, we may collect:</p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Name and email address</li>
                                          <li>Profile picture (optional)</li>
                                          <li>Educational background and learning preferences</li>
                                          <li>Account credentials</li>
                                    </ul>

                                    <h3 className="text-base font-semibold text-white/70 mb-3 mt-6">2.2 Learning Data</h3>
                                    <p className="mb-3">To power our adaptive engine, we automatically collect:</p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Quiz scores, completion rates, and time spent on lessons</li>
                                          <li>Learning patterns, strengths, and areas for improvement</li>
                                          <li>Revision history and spaced repetition performance</li>
                                          <li>Project submissions and interview practice sessions</li>
                                    </ul>

                                    <h3 className="text-base font-semibold text-white/70 mb-3 mt-6">2.3 Technical Data</h3>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Device type, browser type, and operating system</li>
                                          <li>IP address and approximate location</li>
                                          <li>Usage analytics (pages visited, features used, session duration)</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">3. How We Use Your Information</h2>
                                    <ul className="list-disc list-inside space-y-2 ml-4">
                                          <li><span className="text-white/60 font-medium">Personalization:</span> Adapt learning paths, difficulty levels, and revision schedules to your cognitive patterns</li>
                                          <li><span className="text-white/60 font-medium">Platform Improvement:</span> Analyze aggregate data to improve our AI algorithms and content quality</li>
                                          <li><span className="text-white/60 font-medium">Communication:</span> Send progress updates, learning reminders, and platform announcements</li>
                                          <li><span className="text-white/60 font-medium">Security:</span> Detect and prevent fraud, abuse, and unauthorized access</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">4. Data Sharing</h2>
                                    <p className="mb-3">We do <strong className="text-white">not</strong> sell your personal data. We may share information with:</p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Service providers who assist in platform operations (hosting, analytics)</li>
                                          <li>Legal authorities when required by law or to protect our rights</li>
                                          <li>Third parties with your explicit consent</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">5. Data Security</h2>
                                    <p>
                                          We implement industry-standard security measures including encryption at rest and in transit, regular security audits, and access controls. However, no method of electronic storage is 100% secure, and we cannot guarantee absolute security.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">6. Your Rights</h2>
                                    <p className="mb-3">You have the right to:</p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Access, update, or delete your personal information</li>
                                          <li>Export your learning data in a portable format</li>
                                          <li>Opt out of non-essential communications</li>
                                          <li>Request restriction or erasure of your data</li>
                                    </ul>
                                    <p className="mt-3">
                                          To exercise these rights, contact us at <span className="text-white">privacy@adaptlearn.io</span>.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">7. Cookies</h2>
                                    <p>
                                          We use essential cookies for authentication and platform functionality, and optional analytics cookies to understand usage patterns. You can manage cookie preferences through your browser settings.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">8. Changes to This Policy</h2>
                                    <p>
                                          We may update this Privacy Policy from time to time. We will notify you of material changes by posting the updated policy on this page and updating the "Last Updated" date.
                                    </p>
                              </section>

                              <section className="border-t border-white/[0.06] pt-8">
                                    <p className="text-white/30">
                                          If you have questions about this Privacy Policy, contact us at{' '}
                                          <span className="text-white/50">support@adaptlearn.io</span>.
                                    </p>
                              </section>
                        </div>
                  </div>
            </Layout>
      );
}
