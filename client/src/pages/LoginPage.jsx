import React, { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  ShieldCheck,
  Stethoscope,
  User,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import PublicNavbar from "../components/PublicNavbar";

const ROLE_CONFIG = {
  patient: {
    label: "Patient",
    icon: User,
    idLabel: "Health ID, Email, or Aadhaar",
    placeholder: "PHR-2026-100001 or rohan.patil@example.com",
    demoId: "PHR-2026-100001",
    demoPass: "patient123",
    demoDesc: "Rohan V Patil (Patient)",
    redirect: "/patient/dashboard",
  },
  doctor: {
    label: "Doctor",
    icon: Stethoscope,
    idLabel: "Doctor Email or Doctor ID",
    placeholder: "dr.mehta@myphr.in or DOC-2026-1001",
    demoId: "dr.mehta@myphr.in",
    demoPass: "doctor123",
    demoDesc: "Dr. Arjun K Mehta (General Medicine)",
    redirect: "/doctor/dashboard",
  },
  admin: {
    label: "Admin",
    icon: ShieldCheck,
    idLabel: "Administrator Email",
    placeholder: "admin@myphr.in",
    demoId: "admin@myphr.in",
    demoPass: "admin123",
    demoDesc: "System Administrator",
    redirect: "/admin/dashboard",
  },
};

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const initialRole = ["patient", "doctor", "admin"].includes(searchParams.get("role"))
    ? searchParams.get("role")
    : "patient";

  const [role, setRole] = useState(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { login, isAuthenticated, role: authRole } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && authRole) {
      navigate(ROLE_CONFIG[authRole]?.redirect || "/", { replace: true });
    }
  }, [isAuthenticated, authRole, navigate]);

  const cfg = ROLE_CONFIG[role];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password) {
      setError("Please enter both your login ID/email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const data = await login({ role, identifier: identifier.trim(), password });
      toast.success(`Welcome back, ${data.user.fullName || data.user.name}!`);
      navigate(cfg.redirect, { replace: true });
    } catch (err) {
      setError(err.friendlyMessage || "Invalid credentials. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setIdentifier(cfg.demoId);
    setPassword(cfg.demoPass);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-16">
        {/* Left Context Panel */}
        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-navy-900 to-primary-800 p-8 text-white shadow-elevated lg:col-span-5">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <HeartPulse className="h-6 w-6 text-primary-200" />
            </div>
            <h1 className="mt-5 text-2xl font-extrabold tracking-tight">
              Secure Access to Your Health Portal
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
              Sign in as a Patient, Doctor, or Administrator to manage health records, view
              prescriptions, and coordinate care securely.
            </p>
          </div>

          {/* Demo Helper */}
          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary-200">
              <Sparkles className="h-3.5 w-3.5" />
              Demo Account ({cfg.label})
            </p>
            <p className="mt-1.5 text-xs text-slate-200">{cfg.demoDesc}</p>
            <div className="mt-2 space-y-1 font-mono text-xs text-white/95">
              <p>ID: {cfg.demoId}</p>
              <p>Pass: {cfg.demoPass}</p>
            </div>
            <button
              type="button"
              onClick={fillDemo}
              className="mt-3 w-full rounded-xl bg-white px-3 py-2 text-xs font-bold text-navy-900 transition hover:bg-primary-50"
            >
              Auto-Fill {cfg.label} Credentials
            </button>
          </div>
        </div>

        {/* Right Form */}
        <div className="card p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900">Sign In to MyPHR</h2>
            <p className="mt-1 text-sm text-slate-500">
              Select your portal role and enter your account credentials.
            </p>
          </div>

          {/* Role Switcher */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1.5">
            {Object.entries(ROLE_CONFIG).map(([key, item]) => {
              const Icon = item.icon;
              const active = role === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setRole(key);
                    setError("");
                    setIdentifier("");
                    setPassword("");
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                    active
                      ? "bg-white text-primary-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label className="label-text">{cfg.idLabel}</label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={cfg.placeholder}
                className="input-field"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="label-text">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <Lock className="h-4 w-4" />
              {submitting ? "Signing in securely..." : `Sign In as ${cfg.label}`}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New patient without a Health ID?{" "}
            <Link to="/register" className="font-bold text-primary-600 hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
