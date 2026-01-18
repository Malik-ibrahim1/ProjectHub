import { Button } from "@/components/ui/button";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Mail, CheckCircle, KeyRound } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { z } from "zod";

const emailSchema = z.string().email("Please enter a valid email address");
const passwordSchema = z.string().min(6, "Password must be at least 6 characters");

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { signIn, signUp, user, loading, resendConfirmation, resetPassword } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; fullName?: string }>({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showResetSent, setShowResetSent] = useState(false);
  const [resending, setResending] = useState(false);
  const [emailConfirmed, setEmailConfirmed] = useState(false);

  // Check for email confirmation success from URL
  useEffect(() => {
    const confirmationSuccess = searchParams.get('confirmed');
    if (confirmationSuccess === 'true') {
      setEmailConfirmed(true);
      setTimeout(() => setEmailConfirmed(false), 5000);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user && !loading) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  const validateForm = () => {
    const newErrors: typeof errors = {};
    
    try {
      emailSchema.parse(email);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.email = e.errors[0].message;
      }
    }
    
    if (!isForgotPassword) {
      try {
        passwordSchema.parse(password);
      } catch (e) {
        if (e instanceof z.ZodError) {
          newErrors.password = e.errors[0].message;
        }
      }
    }
    
    if (isSignUp && !fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    
    if (isForgotPassword) {
      const { error } = await resetPassword(email);
      if (!error) {
        setShowResetSent(true);
      }
    } else if (isSignUp) {
      const { error, needsEmailConfirmation } = await signUp(email, password, fullName);
      if (!error && needsEmailConfirmation) {
        setShowConfirmation(true);
      } else if (!error) {
        navigate('/dashboard');
      }
    } else {
      const { error } = await signIn(email, password);
      if (!error) {
        navigate('/dashboard');
      }
    }
    
    setSubmitting(false);
  };

  const handleResendConfirmation = async () => {
    setResending(true);
    await resendConfirmation(email);
    setResending(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Email confirmation pending screen
  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="glass-card p-8 rounded-2xl">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
              <Mail className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Check your email</h1>
            <p className="text-muted-foreground mb-6">
              We've sent a confirmation link to <span className="text-foreground font-medium">{email}</span>. 
              Please click the link to verify your account.
            </p>
            <div className="space-y-4">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleResendConfirmation}
                disabled={resending}
              >
                {resending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Sending...
                  </span>
                ) : (
                  "Resend confirmation email"
                )}
              </Button>
              <button 
                onClick={() => {
                  setShowConfirmation(false);
                  setIsSignUp(false);
                }}
                className="text-sm text-primary hover:underline"
              >
                Back to sign in
              </button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-6">
            Didn't receive the email? Check your spam folder or try again.
          </p>
        </div>
      </div>
    );
  }

  // Password reset email sent screen
  if (showResetSent) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md text-center">
          <div className="glass-card p-8 rounded-2xl">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/20 flex items-center justify-center">
              <KeyRound className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Check your email</h1>
            <p className="text-muted-foreground mb-6">
              We've sent a password reset link to <span className="text-foreground font-medium">{email}</span>. 
              Click the link to reset your password.
            </p>
            <div className="space-y-4">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  setShowResetSent(false);
                  setIsForgotPassword(false);
                }}
              >
                Back to sign in
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-6">
            Didn't receive the email? Check your spam folder or try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>
          
          {/* Email confirmed success message */}
          {emailConfirmed && (
            <div className="mb-6 p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
              <p className="text-sm text-green-500">
                Email verified successfully! You can now sign in.
              </p>
            </div>
          )}
          
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">P</span>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {isForgotPassword 
                ? "Reset your password" 
                : isSignUp 
                  ? "Create your account" 
                  : "Welcome back"
              }
            </h1>
            <p className="text-muted-foreground">
              {isForgotPassword
                ? "Enter your email and we'll send you a reset link"
                : isSignUp 
                  ? "Join the client portal to manage your projects" 
                  : "Sign in to access your client portal"
              }
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && !isForgotPassword && (
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium mb-2">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Muhammad Ali"
                  className="w-full h-12 px-4 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
                {errors.fullName && (
                  <p className="text-sm text-destructive mt-1">{errors.fullName}</p>
                )}
              </div>
            )}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.pk"
                className="w-full h-12 px-4 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.email && (
                <p className="text-sm text-destructive mt-1">{errors.email}</p>
              )}
            </div>
            
            {!isForgotPassword && (
              <div>
                <label htmlFor="password" className="block text-sm font-medium mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-12 px-4 pr-12 rounded-lg bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive mt-1">{errors.password}</p>
                )}
              </div>
            )}
            
            {!isSignUp && !isForgotPassword && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-border" />
                  <span className="text-sm text-muted-foreground">Remember me</span>
                </label>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsForgotPassword(true);
                    setErrors({});
                  }}
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}
            
            <Button 
              type="submit" 
              variant="hero" 
              size="lg" 
              className="w-full"
              disabled={submitting}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  {isForgotPassword ? "Sending..." : isSignUp ? "Creating account..." : "Signing in..."}
                </span>
              ) : (
                isForgotPassword ? "Send reset link" : isSignUp ? "Create account" : "Sign in"
              )}
            </Button>
          </form>
          
          {isForgotPassword ? (
            <p className="text-center text-sm text-muted-foreground mt-8">
              Remember your password?{" "}
              <button 
                onClick={() => {
                  setIsForgotPassword(false);
                  setErrors({});
                }}
                className="text-primary hover:underline"
              >
                Back to sign in
              </button>
            </p>
          ) : (
            <p className="text-center text-sm text-muted-foreground mt-8">
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
              <button 
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setErrors({});
                }}
                className="text-primary hover:underline"
              >
                {isSignUp ? "Sign in" : "Create account"}
              </button>
            </p>
          )}
        </div>
      </div>
      
      {/* Right side - Visual */}
      <div className="hidden lg:flex flex-1 bg-secondary/30 items-center justify-center p-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_50%,hsl(38_92%_60%/0.1),transparent)]" />
        <div className="relative z-10 text-center max-w-md">
          <div className="glass-card p-8 mb-8">
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/20 flex items-center justify-center">
              <div className="w-8 h-8 rounded-lg bg-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Your dedicated portal</h3>
            <p className="text-muted-foreground">
              Track projects, share files, provide feedback, and view invoices—all in one place.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            🇵🇰 Made for Pakistani Agencies
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
