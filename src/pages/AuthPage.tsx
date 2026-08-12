import { useEffect, useState } from "react";

const MAX_OTP_ATTEMPTS = 5;
const LOCK_MS = 5 * 60 * 1000;
const RESEND_COOLDOWN_MS = 45 * 1000;
import { useAuth, type AccountType } from "@/hooks/useAuth";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  GraduationCap,
  Briefcase,
  Building2,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import mascotLogo from "@/assets/mascot-logo.png";
import { lovable } from "@/integrations/lovable/index";

const accountTypes: {
  value: AccountType;
  label: string;
  icon: typeof User;
  blurb: string;
}[] = [
  {
    value: "student",
    label: "Student",
    icon: GraduationCap,
    blurb: "Take courses, submit assignments and earn certificates.",
  },
  {
    value: "staff",
    label: "Staff / Instructor",
    icon: Briefcase,
    blurb: "Teach, mentor and manage learners and course content.",
  },
  {
    value: "client",
    label: "Client / Business",
    icon: Building2,
    blurb: "Hire us to design and build your app or software.",
  },
];

const AuthPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const from = (location.state as any)?.from?.pathname || "/dashboard";

  const typeParam = searchParams.get("type") as AccountType | null;
  const [isLogin, setIsLogin] = useState(!typeParam);
  const [accountType, setAccountType] = useState<AccountType>(
    typeParam && ["student", "staff", "client"].includes(typeParam) ? typeParam : "student",
  );
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpAttempts, setOtpAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [resendAt, setResendAt] = useState<number>(0);
  const { signIn, signUp, verifyEmailOtp, resendEmailOtp } = useAuth();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!otpSent) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [otpSent]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }
  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !fullName)) {
      toast.error("Please fill in all fields");
      return;
    }
    if (!isLogin && accountType !== "student" && !company.trim()) {
      toast.error("Please enter your organization name");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.toLowerCase().includes("invalid")) {
            toast.error("Invalid email or password");
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success("Welcome back!");
          navigate(from, { replace: true });
        }
      } else {
        const { error } = await signUp(email, password, fullName, {
          accountType,
          company: company.trim(),
          jobTitle: jobTitle.trim(),
        });
        if (error) {
          if (error.message.toLowerCase().includes("registered")) {
            toast.error("This email is already registered. Please sign in.");
          } else {
            toast.error(error.message);
          }
        } else {
          setOtpSent(true);
          setOtp("");
          setOtpAttempts(0);
          setLockedUntil(null);
          setResendAt(Date.now() + RESEND_COOLDOWN_MS);
          toast.success("We sent a 6-digit code to your email.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedUntil && Date.now() < lockedUntil) {
      toast.error(
        `Too many incorrect codes. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)}s or request a new code.`,
      );
      return;
    }
    if (otp.trim().length < 6) {
      toast.error("Enter the 6-digit code from your email");
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await verifyEmailOtp(email, otp);
      if (error) {
        const attempts = otpAttempts + 1;
        setOtpAttempts(attempts);
        setOtp("");
        const expired = /expire/i.test(error.message ?? "");
        if (attempts >= MAX_OTP_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCK_MS);
          toast.error(
            `Too many incorrect codes. Verification is locked for ${LOCK_MS / 60000} minutes — request a new code after that.`,
          );
        } else {
          const left = MAX_OTP_ATTEMPTS - attempts;
          toast.error(
            expired
              ? "That code has expired. Request a new one."
              : `Incorrect code. ${left} attempt${left === 1 ? "" : "s"} left before verification is temporarily locked.`,
          );
        }
      } else {
        toast.success("Email verified — welcome!");
        setOtpAttempts(0);
        setLockedUntil(null);
        navigate(from, { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (lockedUntil && Date.now() < lockedUntil) {
      toast.error(
        `Please wait ${Math.ceil((lockedUntil - Date.now()) / 1000)}s before requesting a new code.`,
      );
      return;
    }
    if (Date.now() < resendAt) {
      toast.error(`You can request a new code in ${Math.ceil((resendAt - Date.now()) / 1000)}s.`);
      return;
    }
    setSubmitting(true);
    try {
      const { error } = await resendEmailOtp(email);
      if (error) {
        toast.error(
          /rate|too many/i.test(error.message ?? "")
            ? "Too many code requests. Please wait a few minutes and try again."
            : error.message,
        );
      } else {
        setOtp("");
        setOtpAttempts(0);
        setLockedUntil(null);
        setResendAt(Date.now() + RESEND_COOLDOWN_MS);
        toast.success("New code sent.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (otpSent) {
    const lockSecondsLeft = lockedUntil ? Math.max(0, Math.ceil((lockedUntil - now) / 1000)) : 0;
    const isLocked = lockSecondsLeft > 0;
    const resendSecondsLeft = Math.max(0, Math.ceil((resendAt - now) / 1000));
    const attemptsLeft = Math.max(0, MAX_OTP_ATTEMPTS - otpAttempts);
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <a href="/" className="mb-4 inline-flex items-center gap-3">
              <img src={mascotLogo} alt="AI Scholar" className="h-12 w-12 rounded-full" />
              <span className="font-display text-xl font-bold tracking-wider text-primary">AI SCHOLAR</span>
            </a>
            <h1 className="font-display text-2xl font-bold text-foreground">Verify your email</h1>
            <p className="mt-2 text-muted-foreground">
              Enter the 6-digit code we sent to <span className="text-foreground">{email}</span>
            </p>
          </div>

          <form
            onSubmit={handleVerifyOtp}
            className="gradient-card space-y-5 rounded-2xl border border-border/50 p-8"
          >
            <div className="relative">
              <ShieldCheck size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                disabled={isLocked}
                className="w-full rounded-lg border border-border bg-secondary/50 py-3 pl-12 pr-4 text-center font-heading text-lg tracking-[0.5em] text-foreground placeholder:tracking-normal placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
            {isLocked ? (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
                Too many incorrect codes. Verification is locked for {lockSecondsLeft}s. Request a
                new code once the timer ends.
              </p>
            ) : attemptsLeft < MAX_OTP_ATTEMPTS ? (
              <p className="text-center text-sm text-muted-foreground">
                {attemptsLeft} attempt{attemptsLeft === 1 ? "" : "s"} left before verification locks.
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting || isLocked}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-heading text-base font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
            >
              {submitting ? <Loader2 size={18} className="animate-spin" /> : "Verify & Continue"}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={submitting || isLocked || resendSecondsLeft > 0}
                className="font-semibold text-primary hover:underline disabled:opacity-50"
              >
                {resendSecondsLeft > 0 ? `Resend code (${resendSecondsLeft}s)` : "Resend code"}
              </button>
              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="text-muted-foreground hover:underline"
              >
                Use a different email
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <a href="/" className="inline-flex items-center gap-3 mb-4">
            <img src={mascotLogo} alt="AI Scholar" className="h-12 w-12 rounded-full" />
            <span className="font-display text-xl font-bold tracking-wider text-primary">AI SCHOLAR</span>
          </a>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {isLogin
              ? "Sign in to your workspace"
              : "Tell us who you are so we can set up the right workspace"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="gradient-card rounded-2xl border border-border/50 p-8 space-y-5">
          {!isLogin && (
            <div className="space-y-2">
              <p className="font-heading text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                I'm signing up as
              </p>
              <div className="grid gap-2">
                {accountTypes.map((t) => {
                  const active = accountType === t.value;
                  return (
                    <button
                      type="button"
                      key={t.value}
                      onClick={() => setAccountType(t.value)}
                      className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                        active
                          ? "border-primary bg-primary/10"
                          : "border-border bg-secondary/40 hover:border-primary/40"
                      }`}
                    >
                      <t.icon
                        size={18}
                        className={`mt-0.5 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`}
                      />
                      <span>
                        <span className="block font-heading text-sm font-semibold text-foreground">
                          {t.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">{t.blurb}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!isLogin && (
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Full Name"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/50 pl-12 pr-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          )}

          {!isLogin && accountType !== "student" && (
            <>
              <div className="relative">
                <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={accountType === "client" ? "Company Name" : "Department / School"}
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/50 pl-12 pr-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
              <div className="relative">
                <Briefcase size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Job Title (optional)"
                  autoComplete="organization-title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/50 pl-12 pr-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              placeholder="Email Address"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/50 pl-12 pr-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div className="relative">
            <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="password"
              placeholder="Password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/50 pl-12 pr-4 py-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-heading text-base font-semibold text-primary-foreground transition-all hover:shadow-lg hover:shadow-primary/25 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <>
                {isLogin ? "Sign In" : "Create Account"}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

          <div className="relative flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">OR</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={async () => {
              const result = await lovable.auth.signInWithOAuth("apple", {
                redirect_uri: window.location.origin + "/dashboard",
              });
              if (result.error) {
                toast.error(result.error.message || "Apple sign-in failed");
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-foreground py-3 font-heading text-base font-semibold text-background transition-all hover:opacity-90"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.05 12.04c-.03-2.93 2.39-4.34 2.5-4.41-1.36-1.99-3.48-2.27-4.24-2.3-1.81-.18-3.53 1.07-4.45 1.07-.92 0-2.34-1.04-3.84-1.01-1.98.03-3.8 1.15-4.82 2.92-2.05 3.56-.52 8.83 1.48 11.72.98 1.41 2.15 3 3.69 2.94 1.48-.06 2.04-.96 3.84-.96s2.3.96 3.87.93c1.6-.03 2.61-1.43 3.59-2.85 1.13-1.63 1.6-3.21 1.62-3.29-.04-.02-3.11-1.19-3.14-4.76zM14.13 3.61c.81-.99 1.36-2.36 1.21-3.73-1.17.05-2.59.78-3.43 1.76-.75.87-1.41 2.27-1.23 3.61 1.31.1 2.64-.66 3.45-1.64z" />
            </svg>
            Continue with Apple
          </button>

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="font-semibold text-primary hover:underline"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;
