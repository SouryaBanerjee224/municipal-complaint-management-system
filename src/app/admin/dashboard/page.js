"use client";

import { useEffect, useState } from "react";
import LogoutButton from "@/app/components/LogoutButton";

const statusOptions = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "RESOLVED",
  "REJECTED",
  "DUPLICATE",
];

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [complaintResponse, departmentResponse] = await Promise.all([
        fetch("/api/complaints"),
        fetch("/api/departments"),
      ]);

      if (!complaintResponse.ok || !departmentResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const complaintData = await complaintResponse.json();
      const departmentData = await departmentResponse.json();

      setComplaints(complaintData);
      setDepartments(departmentData);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateComplaint(id, status, departmentId) {
    setMessage("");
    setError("");

    try {
      const response = await fetch(`/api/admin/complaints/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          departmentId: departmentId || null,
          remarks: "Updated by administrator.",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed.");
      }

      setMessage("Complaint updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const total = complaints.length;

  const pending = complaints.filter((c) =>
    ["SUBMITTED", "UNDER_REVIEW"].includes(c.status),
  ).length;

  const inProgress = complaints.filter((c) =>
    ["ASSIGNED", "IN_PROGRESS"].includes(c.status),
  ).length;

  const resolved = complaints.filter((c) => c.status === "RESOLVED").length;

  return (
    <main className="min-h-screen bg-slate-200">
      <nav className="bg-slate-950 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div>
          <h1 className="text-xl font-bold">🏛️ MCMS</h1>
          <p className="text-xs text-slate-300">Administration Portal</p>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium hidden sm:block">
            System Administrator
          </span>
          <LogoutButton />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-950">Admin Dashboard</h2>
          <p className="text-slate-700 mt-2">
            Monitor and manage municipal complaints.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {[
            { label: "Total Complaints", value: total, icon: "📋" },
            { label: "Pending Review", value: pending, icon: "⏳" },
            { label: "In Progress", value: inProgress, icon: "🔧" },
            { label: "Resolved", value: resolved, icon: "✅" },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white rounded-xl p-6 shadow-md border border-slate-300"
            >
              <div className="text-3xl mb-3">{item.icon}</div>
              <p className="text-slate-700 text-sm font-medium">{item.label}</p>
              <p className="text-3xl font-bold text-slate-950 mt-2">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {message && (
          <div className="mb-5 p-4 rounded-lg bg-green-100 border border-green-300 text-green-900 font-medium">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 p-4 rounded-lg bg-red-100 border border-red-300 text-red-900 font-medium">
            {error}
          </div>
        )}

        <section className="bg-white rounded-xl shadow-md border border-slate-300 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-xl font-bold text-slate-950">All Complaints</h3>
            <p className="text-sm text-slate-600 mt-1">
              Assign departments and update complaint statuses.
            </p>
          </div>

          {loading ? (
            <p className="p-10 text-center text-slate-600">
              Loading complaints...
            </p>
          ) : complaints.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📭</div>
              <h4 className="text-lg font-semibold text-slate-900">
                No complaints received
              </h4>
              <p className="text-slate-600 mt-2">
                Citizen complaints will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-slate-800">
                <thead className="bg-slate-100 text-slate-700 text-sm">
                  <tr>
                    <th className="p-4">Reference ID</th>
                    <th className="p-4">Complaint</th>
                    <th className="p-4">Citizen</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {complaints.map((complaint) => (
                    <tr
                      key={complaint.id}
                      className="border-t border-slate-200 hover:bg-slate-50"
                    >
                      <td className="p-4 font-semibold text-blue-800">
                        {complaint.referenceId}
                      </td>

                      <td className="p-4">
                        <p className="font-semibold text-slate-900">
                          {complaint.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {complaint.category.replaceAll("_", " ")}
                        </p>
                      </td>

                      <td className="p-4 text-sm">
                        {complaint.user.name}
                        <p className="text-xs text-slate-500">
                          {complaint.user.email}
                        </p>
                      </td>

                      <td className="p-4 text-sm">{complaint.location}</td>

                      <td className="p-4">
                        <select
                          value={complaint.departmentId || ""}
                          onChange={(e) =>
                            updateComplaint(
                              complaint.id,
                              complaint.status,
                              e.target.value,
                            )
                          }
                          className="border border-slate-300 rounded-lg p-2 text-sm bg-white text-slate-800"
                        >
                          <option value="">Not assigned</option>
                          {departments.map((department) => (
                            <option key={department.id} value={department.id}>
                              {department.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-4">
                        <select
                          value={complaint.status}
                          onChange={(e) =>
                            updateComplaint(
                              complaint.id,
                              e.target.value,
                              complaint.departmentId || "",
                            )
                          }
                          className="border border-slate-300 rounded-lg p-2 text-sm bg-white text-slate-800"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status.replaceAll("_", " ")}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="p-4">
                        <span className="text-xs text-slate-500">
                          Auto-saves
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="text-center text-sm text-slate-500 mt-8">
          Municipal Complaint Management System © 2026
        </p>
      </div>
    </main>
  );
}
