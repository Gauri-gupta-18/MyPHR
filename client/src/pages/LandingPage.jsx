import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  Lock,
  ShieldCheck,
  Stethoscope,
  UserPlus,
  Users,
  Activity,
  CheckCircle2,
  ClipboardPlus,
  LayoutDashboard,
} from "lucide-react";
import PublicNavbar from "../components/PublicNavbar";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-800 to-primary-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary-200 ring-1 ring-inset ring-white/15 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5" />
              Public Health Record Management System
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Your Complete Digital{" "}
              <span className="bg-gradient-to-r from-primary-300 to-sky-300 bg-clip-text text-transparent">
                Health Record
              </span>{" "}
              in One Secure Place.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              MyPHR streamlines healthcare delivery for patients, doctors, and administrators — with
              instant patient registration, unique Health IDs, digital prescriptions, appointment
              scheduling, and JWT-secured access control.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-primary-900/30 transition hover:bg-primary-400"
              >
                <UserPlus className="h-4 w-4" />
                Register as Patient
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Sign In to Portal
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary-300" />
                JWT &amp; bcrypt Security
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary-300" />
                Patient, Doctor &amp; Admin Portals
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary-300" />
                Printable Digital Prescriptions
              </span>
            </div>
          </div>

          {/* Right Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-200">
                    Quick Portal Access
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-white">Choose Your Role</p>
                </div>
                <Activity className="h-6 w-6 text-primary-300" />
              </div>
              <div className="mt-4 space-y-3">
                {[
                  {
                    title: "Patient Portal",
                    desc: "View Health ID, records, prescriptions & book visits",
                    icon: Users,
                    to: "/login?role=patient",
                    color: "bg-primary-500/20 text-primary-200",
                  },
                  {
                    title: "Doctor Portal",
                    desc: "Search patients by Health ID & issue prescriptions",
                    icon: Stethoscope,
                    to: "/login?role=doctor",
                    color: "bg-sky-500/20 text-sky-200",
                  },
                  {
                    title: "Admin Console",
                    desc: "Manage users, doctors, reports & audit logs",
                    icon: LayoutDashboard,
                    to: "/login?role=admin",
                    color: "bg-violet-500/20 text-violet-200",
                  },
                ].map((item) => (
                  <Link
                    key={item.title}
                    to={item.to}
                    className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-navy-900/50 p-4 transition hover:border-primary-400/50 hover:bg-navy-900/80"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <item.icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white">{item.title}</p>
                      <p className="text-xs text-slate-300">{item.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-primary-300" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
            System Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Everything Needed for Modern Health Record Management
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
            Built directly on the MyPHR architecture to eliminate paper clutter, reduce prescription
            errors, and keep patient information safe and accessible.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: UserPlus,
              title: "Patient Registration & Health ID",
              desc: "Register patients with personal info, Aadhaar, blood group, medical history, and emergency contact. Automatically generates a unique Health ID.",
            },
            {
              icon: FileText,
              title: "Detailed Digital Prescriptions",
              desc: "View and print prescriptions with doctor specialty, complaints, diagnosis, medicine dosage, frequency, duration, instructions, and advice.",
            },
            {
              icon: Stethoscope,
              title: "Doctor Clinical Workspace",
              desc: "Doctors search patients by Health ID or Aadhaar, review medical history and allergies, add prescriptions, and manage daily schedules.",
            },
            {
              icon: CalendarCheck,
              title: "Appointments & Rx Requests",
              desc: "Patients can schedule consultations or submit prescription renewal requests directly to their preferred specialist.",
            },
            {
              icon: Lock,
              title: "Role-Based JWT Security",
              desc: "Passwords hashed with bcrypt and every protected route verified via JWT tokens with strict patient, doctor, and admin permissions.",
            },
            {
              icon: LayoutDashboard,
              title: "Admin Analytics & Audit Logs",
              desc: "Administrators oversee users, onboard doctors, inspect blood group & diagnosis analytics, export CSV reports, and track audit activity.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="card group transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-elevated"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 transition group-hover:bg-primary-600 group-hover:text-white">
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{feat.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="border-y border-slate-200 bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-primary-600">
              End-to-End Flow
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
              How MyPHR Works
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-4">
            {[
              {
                step: "01",
                title: "Register",
                desc: "New patients submit personal, medical history & emergency contact details to receive a unique Health ID.",
                icon: UserPlus,
              },
              {
                step: "02",
                title: "Secure Login",
                desc: "Users authenticate with credentials; the server verifies bcrypt hashes and issues a JWT session token.",
                icon: Lock,
              },
              {
                step: "03",
                title: "Manage Records",
                desc: "Patients view & update records; doctors search records & issue structured digital prescriptions.",
                icon: ClipboardPlus,
              },
              {
                step: "04",
                title: "Review & Logout",
                desc: "Print prescriptions, track appointments, review admin reports, and sign out securely to clear the session.",
                icon: ShieldCheck,
              },
            ].map((s) => (
              <div key={s.step} className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                <span className="font-mono text-xs font-bold text-primary-600">STEP {s.step}</span>
                <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm">
                  <s.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 py-10 text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="text-center sm:text-left">
            <p className="text-sm font-bold text-white">
              MyPHR — Public Health Record Management System
            </p>
            <p className="mt-1 text-xs">
              Built with Node.js, Express, MongoDB / Mongoose, React &amp; Tailwind CSS.
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs font-semibold">
            <Link to="/about" className="hover:text-white">
              About &amp; Team
            </Link>
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
