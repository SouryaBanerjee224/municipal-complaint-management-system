"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewComplaintPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "GARBAGE",
    location: "",
    wardNumber: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/complaints", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Submission failed.");
        return;
      }

      router.push("/citizen/dashboard");
      router.refresh();
    } catch {
      setError("Server connection failed.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full border border-slate-300 rounded-lg p-3 bg-white text-slate-900 placeholder:text-slate-500 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

  const labelClass = "block text-sm font-semibold text-slate-800 mb-2";

  return (
    <main className="min-h-screen bg-slate-100">
      <nav className="bg-blue-950 text-white p-5 shadow-md">
        <h1 className="text-xl font-bold">🏛️ MCMS - Citizen Portal</h1>
      </nav>

      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link
          href="/citizen/dashboard"
          className="text-blue-700 font-semibold hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="bg-white rounded-xl shadow-md border border-slate-200 p-6 md:p-8 mt-5">
          <h2 className="text-2xl font-bold text-slate-900">
            Submit a Municipal Complaint
          </h2>

          <p className="text-slate-600 mt-2 mb-7">
            Provide accurate details so the concerned department can identify
            and address your issue.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={labelClass}>Complaint Title</label>

              <input
                name="title"
                type="text"
                required
                minLength={3}
                maxLength={120}
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Garbage not collected"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="GARBAGE">Garbage Collection</option>
                <option value="ROADS">Roads and Potholes</option>
                <option value="STREETLIGHTS">Streetlights</option>
                <option value="WATER_SUPPLY">Water Supply</option>
                <option value="DRAINAGE">Drainage</option>
                <option value="SANITATION">Sanitation</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Location / Address</label>

              <input
                name="location"
                type="text"
                required
                maxLength={250}
                value={form.location}
                onChange={handleChange}
                placeholder="Enter the affected area or full address"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Ward Number</label>

              <input
                name="wardNumber"
                type="text"
                required
                maxLength={30}
                value={form.wardNumber}
                onChange={handleChange}
                placeholder="e.g. 12 or Ward 12"
                className={inputClass}
              />

              <p className="text-xs text-slate-500 mt-2">
                Enter the municipal ward number where the issue is located.
              </p>
            </div>

            <div>
              <label className={labelClass}>Complaint Description</label>

              <textarea
                name="description"
                required
                minLength={10}
                maxLength={3000}
                rows={5}
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the municipal issue in detail..."
                className={inputClass}
              />
            </div>

            {error && (
              <p className="text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-800 hover:bg-blue-900 text-white font-semibold p-3 rounded-lg transition disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
