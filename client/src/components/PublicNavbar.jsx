import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { HeartPulse, Menu, X, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, role } = useAuth();

  const dashboardPath =
    role === "doctor"
      ? "/doctor/dashboard"
      : role === "admin"
      ? "/admin/dashboard"
      : "/patient/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-navy-900">MyPHR</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-primary-600">
              Health Records
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-semibold transition ${
                isActive ? "text-primary-600" : "text-slate-600 hover:text-slate-900"
              }`
            }
          >
            Home
          </NavLink>
          <a href="/#features" className="text-sm font-semibold text-slate-600 hover:text-slate-900">
            Features
          </a>
          <a href="/#workflow" className="text-sm font-semibold text-slate-600 hover:text-slate-900">
            How It Works
          </a>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-sm font-semibold transition ${
                isActive ? "text-primary-600" : "text-slate-600 hover:text-slate-900"
              }`
            }
          >
            About
          </NavLink>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link to={dashboardPath} className="btn-primary">
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Register Patient
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setOpen(false)} className="text-sm font-semibold text-slate-700">
              Home
            </Link>
            <Link to="/about" onClick={() => setOpen(false)} className="text-sm font-semibold text-slate-700">
              About
            </Link>
            <div className="mt-2 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link to={dashboardPath} onClick={() => setOpen(false)} className="btn-primary">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="btn-primary">
                    Register Patient
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
