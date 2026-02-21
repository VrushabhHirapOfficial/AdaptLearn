import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { ref, update } from 'firebase/database';
import { auth, db } from '../firebase/config';
import { mapAuthError } from '../lib/auth-errors';
import { AuthError } from '../components/auth/AuthError';
import AuthLayout from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { Github } from 'lucide-react';

export default function Login() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState({ message: '', code: '' });
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error.message) setError({ message: '', code: '' });
    };

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError({ message: '', code: '' });

        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                formData.email,
                formData.password
            );
            const user = userCredential.user;

            // Update metadata: lastLogin and deviceName
            await update(ref(db, `users/${user.uid}`), {
                lastLogin: new Date().toISOString(),
                deviceName: navigator.userAgent
            });

            navigate('/dashboard');
        } catch (err) {
            console.error("Login error:", err);
            setError({
                message: mapAuthError(err.code),
                code: err.code
            });
        } finally {
            setIsLoading(false);
        }
    };

    const isEmailError = error.code?.includes('email') || error.code?.includes('user-not-found') || error.code?.includes('invalid-credential');
    const isPasswordError = error.code?.includes('password') || error.code?.includes('invalid-credential');

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Enter your credentials to access your account"
        >
            <div className="grid gap-6">
                <form onSubmit={handleLogin}>
                    <div className="grid gap-4">
                        <AuthError message={error.message} code={error.code} />

                        <div className="grid gap-2">
                            <Label htmlFor="email" className={isEmailError ? "text-destructive" : ""}>Email</Label>
                            <Input
                                id="email"
                                name="email"
                                placeholder="name@example.com"
                                type="email"
                                autoCapitalize="none"
                                autoComplete="email"
                                autoCorrect="off"
                                disabled={isLoading}
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className={isEmailError ? "border-destructive focus-visible:ring-destructive" : ""}
                            />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className={isPasswordError ? "text-destructive" : ""}>Password</Label>
                                <Link to="/forgot-password" disabled={isLoading} className="text-sm text-primary underline-offset-4 hover:underline">
                                    Forgot password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="••••••••"
                                disabled={isLoading}
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className={isPasswordError ? "border-destructive focus-visible:ring-destructive" : ""}
                            />
                        </div>
                        <Button isLoading={isLoading}>
                            Sign In with Email
                        </Button>
                    </div>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-background px-2 text-muted-foreground">
                            Or continue with
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Button variant="outline" type="button" disabled={isLoading} onClick={() => alert("Google Auth coming soon!")}>
                        <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><title>Google</title><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.813.96 6.493 2.56l2.36-2.36C19.067 1.093 16.08 0 12.48 0 5.627 0 .08 6.587.08 13.52c0 7.2 5.387 13.573 12.4 13.573 3.733 0 6.44-1.227 8.52-3.387 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" /></svg>
                        Google
                    </Button>
                    <Button variant="outline" type="button" disabled={isLoading} onClick={() => alert("Github Auth coming soon!")}>
                        <Github className="mr-2 h-4 w-4" />
                        Github
                    </Button>
                </div>

                <p className="px-8 text-center text-sm text-muted-foreground">
                    Don't have an account?{" "}
                    <Link to="/signup" className="underline underline-offset-4 hover:text-primary">
                        Sign up
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
}
