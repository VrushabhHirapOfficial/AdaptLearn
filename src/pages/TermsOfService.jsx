import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Layout from '../components/layout/Layout';

export default function TermsOfService() {
      useEffect(() => { window.scrollTo(0, 0); }, []);

      return (
            <Layout>
                  <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-32">
                        <Link to="/" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-white transition-colors mb-10">
                              <ArrowLeft size={16} />
                              Back to Home
                        </Link>

                        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
                              Terms of Service
                        </h1>
                        <p className="text-sm text-white/30 mb-12 border-b border-white/[0.06] pb-8">
                              Last updated: February 18, 2026
                        </p>

                        <div className="space-y-10 text-white/50 text-sm leading-relaxed">
                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">1. Acceptance of Terms</h2>
                                    <p>
                                          By accessing or using AdaptLearn's adaptive learning platform (the "Platform"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, you may not access or use the Platform. These Terms constitute a legally binding agreement between you and AdaptLearn.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">2. Eligibility</h2>
                                    <p>
                                          You must be at least 13 years of age to use the Platform. If you are between 13 and 18, you must have the consent of a parent or legal guardian. By using the Platform, you represent and warrant that you meet these eligibility requirements.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">3. Account Registration</h2>
                                    <ul className="list-disc list-inside space-y-2 ml-4">
                                          <li>You must provide accurate and complete information when creating an account</li>
                                          <li>You are responsible for maintaining the confidentiality of your login credentials</li>
                                          <li>You are responsible for all activities that occur under your account</li>
                                          <li>You must notify us immediately of any unauthorized access or security breach</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">4. Use of the Platform</h2>
                                    <h3 className="text-base font-semibold text-white/70 mb-3">4.1 Permitted Use</h3>
                                    <p className="mb-4">
                                          The Platform is provided for personal, non-commercial educational purposes. You may access course content, take quizzes, participate in revision sessions, complete projects, and practice interview simulations as made available by AdaptLearn.
                                    </p>

                                    <h3 className="text-base font-semibold text-white/70 mb-3">4.2 Prohibited Conduct</h3>
                                    <p className="mb-3">You agree not to:</p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>Copy, redistribute, or commercially exploit any Platform content</li>
                                          <li>Reverse engineer, decompile, or attempt to extract the source code of our AI algorithms</li>
                                          <li>Use automated tools, bots, or scrapers to access the Platform</li>
                                          <li>Share your account credentials with others or allow multiple users per account</li>
                                          <li>Submit false, misleading, or plagiarized content</li>
                                          <li>Interfere with or disrupt the Platform's infrastructure or other users' experience</li>
                                          <li>Attempt to bypass or manipulate the adaptive learning system</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">5. Intellectual Property</h2>
                                    <p className="mb-3">
                                          All content on the Platform — including courses, quizzes, AI-generated feedback, project templates, interview simulations, and the adaptive learning engine itself — is owned by AdaptLearn or its licensors and is protected by intellectual property laws.
                                    </p>
                                    <p>
                                          You retain ownership of any original content you create on the Platform (e.g., project submissions, notes). By submitting content, you grant AdaptLearn a non-exclusive, worldwide license to use, display, and analyze your content for the purpose of providing and improving the Platform.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">6. AI-Powered Features</h2>
                                    <p className="mb-3">
                                          The Platform uses artificial intelligence to personalize your learning experience. You acknowledge that:
                                    </p>
                                    <ul className="list-disc list-inside space-y-1.5 ml-4">
                                          <li>AI-generated content and recommendations are tools, not substitutes for professional advice</li>
                                          <li>Adaptive difficulty adjustments are based on algorithmic analysis and may not be perfect</li>
                                          <li>Interview simulations are practice tools and do not guarantee real-world performance</li>
                                          <li>Learning analytics provide estimates and should be used as directional guidance</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">7. Payment & Subscriptions</h2>
                                    <ul className="list-disc list-inside space-y-2 ml-4">
                                          <li>Certain features may require a paid subscription</li>
                                          <li>Subscription fees are billed in advance on a recurring basis</li>
                                          <li>You may cancel your subscription at any time; access continues until the end of the billing period</li>
                                          <li>Refunds are handled on a case-by-case basis at our discretion</li>
                                          <li>We reserve the right to change pricing with 30 days' notice</li>
                                    </ul>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">8. Termination</h2>
                                    <p>
                                          We may suspend or terminate your access to the Platform at any time for violation of these Terms or for any other reason at our sole discretion. Upon termination, your right to use the Platform ceases immediately. You may request export of your data within 30 days of termination.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">9. Disclaimers</h2>
                                    <p className="uppercase text-[11px] tracking-wider text-white/30 leading-relaxed">
                                          The Platform is provided "as is" and "as available" without warranties of any kind, either express or implied. AdaptLearn does not guarantee that the Platform will be uninterrupted, error-free, or free of harmful components. We disclaim all warranties, including implied warranties of merchantability, fitness for a particular purpose, and non-infringement.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">10. Limitation of Liability</h2>
                                    <p>
                                          To the maximum extent permitted by law, AdaptLearn shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of data, revenue, or learning progress, arising from your use of the Platform.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">11. Changes to These Terms</h2>
                                    <p>
                                          We reserve the right to modify these Terms at any time. Material changes will be communicated via email or a prominent notice on the Platform. Your continued use of the Platform after changes constitutes your acceptance of the updated Terms.
                                    </p>
                              </section>

                              <section>
                                    <h2 className="text-xl font-bold text-white mb-4">12. Governing Law</h2>
                                    <p>
                                          These Terms shall be governed by and construed in accordance with the laws of India, without regard to its conflict of law provisions. Any disputes arising from these Terms shall be subject to the exclusive jurisdiction of the courts located in India.
                                    </p>
                              </section>

                              <section className="border-t border-white/[0.06] pt-8">
                                    <p className="text-white/30">
                                          If you have questions about these Terms, contact us at{' '}
                                          <span className="text-white/50">legal@adaptlearn.io</span>.
                                    </p>
                              </section>
                        </div>
                  </div>
            </Layout>
      );
}
