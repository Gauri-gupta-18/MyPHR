import React from "react";
import { Users, Layers, ShieldCheck, Database, Code2 } from "lucide-react";
import PublicNavbar from "../components/PublicNavbar";

const TEAM = [
  { name: "Kushagra Ashok Dwivedi", id: "23BHI10153" },
  { name: "Nishant Majumdar", id: "23BHI10076" },
  { name: "Gauri Gupta", id: "23BHI10001" },
  { name: "Aditi", id: "23BHI10121" },
  { name: "Sujal Gupta", id: "23BHI10071" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-primary-800 p-8 text-white sm:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-200">
            About the Project
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            MyPHR — A Public Health Record Management System
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
            MyPHR is a comprehensive digital solution designed to modernize paper-based health
            record keeping. It streamlines processes for patients, doctors, and administrators—improving
            data accuracy, prescription safety, accessibility, and timely clinical decision-making.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: Code2,
              title: "Frontend Stack",
              items: ["React.js 18", "Tailwind CSS", "React Router DOM v6", "Axios HTTP Client"],
            },
            {
              icon: Layers,
              title: "Backend Stack",
              items: ["Node.js & Express.js", "RESTful API Architecture", "JWT Authentication", "bcrypt Password Hashing"],
            },
            {
              icon: Database,
              title: "Database & Storage",
              items: ["MongoDB with Mongoose ODM", "Automatic Local JSON Fallback", "Patients, Doctors & Admins", "Prescriptions & Audit Logs"],
            },
          ].map((box) => (
            <div key={box.title} className="card">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <box.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-slate-900">{box.title}</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                {box.items.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="card p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900">
            <Users className="h-5 w-5 text-primary-600" />
            Project Team Members
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-xs font-extrabold text-white">
                  {member.name
                    .split(" ")
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{member.name}</p>
                  <p className="font-mono text-xs text-primary-700">{member.id}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
