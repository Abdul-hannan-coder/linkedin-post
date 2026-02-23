"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Linkedin, Mail, ArrowRight, ArrowLeft, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuthContext } from "@/lib/hooks/auth/AuthContext";
import { buildGoogleLoginUrl } from "@/lib/hooks/googleoauth/api";
import { signupRequest, loginRequest } from "@/lib/hooks/auth/api";

export default function SignupPage() {
  const router = useRouter();
  const { isHydrated, user } = useAuthContext();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      if (!isHydrated) {
        setIsCheckingAuth(true);
        return;
      }
      if (user) {
        // Workspace-first: if already logged in, go to workspace selection
        router.replace("/select-workspace");
      } else {
        setIsCheckingAuth(false);
      }
    };
    checkAuthStatus();
  }, [isHydrated, user, router]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await signupRequest({
        email,
        username: email.split("@")[0],
        full_name: fullName,
        password,
      });
      await loginRequest({ email, password });
      // After signup + auto-login, go to workspace selection first
      router.replace("/select-workspace");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignup = () => {
    window.location.href = buildGoogleLoginUrl();
  };

  if (!isHydrated || isCheckingAuth) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-primary rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 font-medium">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center relative overflow-hidden pt-20">
      <div className="absolute inset-0 grid-bg opacity-40 -z-10" />
      <div className="glow-effect top-1/4 -left-20 w-[500px] h-[500px] -z-10" />
      <div className="glow-effect bottom-1/4 -right-20 w-[500px] h-[500px] -z-10" />

      <div className="container max-w-6xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-16 relative z-10 py-12">
        <div className="flex-1 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Link href="/" className="inline-flex items-center gap-2 mb-8 group">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                <Linkedin className="w-6 h-6 fill-current" />
              </div>
              <span className="text-2xl font-black text-slate-900 tracking-tight">Postsiva</span>
            </Link>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
              Start your growth <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                journey today
              </span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 max-w-md mx-auto lg:mx-0">
              Join professionals using Postsiva to grow their LinkedIn presence with AI and automation.
            </p>
            <div className="space-y-4">
              {[
                "Create & schedule posts",
                "AI content generation",
                "Personal & Organization pages",
              ].map((text, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 text-slate-700 font-medium justify-center lg:justify-start"
                >
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <ArrowRight className="w-3 h-3" />
                  </div>
                  {text}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/50"
          >
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-900 mb-2">Create Account</h2>
              <p className="text-slate-500">Enter your details to get started</p>
            </div>

            <div className="space-y-4 mb-8">
              <Button
                type="button"
                onClick={handleGoogleSignup}
                disabled={isSubmitting}
                variant="outline"
                className="w-full h-12 rounded-xl border-slate-200 hover:bg-slate-50 gap-3 font-bold text-slate-700 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="flex shrink-0 w-5 h-5" aria-hidden>
                  <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                </span>
                Continue with Google
              </Button>
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-4 text-slate-400 font-medium tracking-widest">
                    Or with email
                  </span>
                </div>
              </div>
            </div>

            <form className="space-y-5" onSubmit={handleSignup}>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-bold text-center"
                >
                  {error}
                </motion.div>
              )}
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isSubmitting}
                    className="h-12 pl-12 rounded-xl border-slate-200 focus:ring-primary/20 focus:border-primary disabled:bg-slate-50 disabled:cursor-not-allowed"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    className="h-12 pl-12 rounded-xl border-slate-200 focus:ring-primary/20 focus:border-primary disabled:bg-slate-50 disabled:cursor-not-allowed"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 ml-1">Password</label>
                <Input
                  type="password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isSubmitting}
                  className="h-12 px-4 rounded-xl border-slate-200 focus:ring-primary/20 focus:border-primary disabled:bg-slate-50 disabled:cursor-not-allowed"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 font-bold text-base shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Creating Account..." : "Get Started Free"}
              </Button>
            </form>

            <div className="mt-8 text-center space-y-4">
              <p className="text-slate-500 font-medium">
                Already have an account?{" "}
                <Link href="/login" className="text-primary font-bold hover:underline">
                  Log in
                </Link>
              </p>
              <div className="pt-4">
                <Link href="/">
                  <Button
                    variant="ghost"
                    className="text-slate-400 hover:text-primary gap-2 font-bold text-sm transition-all duration-300"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
