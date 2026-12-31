import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Home } from "lucide-react";
import PublicNavbar from "../components/PublicNavbar";

export default function ErrorPage({ code = 404, title = "Page Not Found", message }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      <div className="flex min-h-[75vh] items-center justify-center px-4 py-16">
        <div className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <p className="mt-4 font-mono text-sm font-bold text-primary-600">ERROR {code}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm text-slate-600">
            {message || "The page you are looking for doesn't exist or may have been moved."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={() => window.history.back()} className="btn-secondary">
              <ArrowLeft className="h-4 w-4" />
              Go Back
            </button>
            <Link to="/" className="btn-primary">
              <Home className="h-4 w-4" />
              Return Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
