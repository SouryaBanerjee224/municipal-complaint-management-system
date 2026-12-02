import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";
import LogoutButton from "@/app/components/LogoutButton";

export default async function CitizenDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("mcms_session")?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) redirect("/login");
  if (session.role !== "CITIZEN") redirect("/admin/dashboard");

  const complaints = await prisma.complaint.findMany({
    where: { userId: Number(session.userId) },
    orderBy: { createdAt: "desc" },
  });

  const total = complaints.length;

  const pending = complaints.filter(
    (c) => !["RESOLVED", "REJECTED", "DUPLICATE"].includes(c.status),
  ).length;

  const resolved = complaints.filter((c) => c.status === "RESOLVED").length;

  return (
    <main className="min-h-screen bg-slate-200">
      <nav className="bg-blue-950 text-white px-6 py-4 flex justify-between items-center shadow-md">
        <div>
          <h1 className="text-xl font-bold">🏛️ MCMS</h1>
          <p className="text-xs text-blue-200">Citizen Portal</p>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium hidden sm:block">
            Welcome, {session.name}
          </span>
          <LogoutButton />
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 md:p-10">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-950">
              Citizen Dashboard
            </h2>
            <p className="text-slate-700 mt-2">
              Submit complaints and track their progress.
            </p>
          </div>

          <Link
            href="/citizen/complaints/new"
            className="bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold text-center shadow-sm"
          >
            + Submit Complaint
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            { label: "Total Complaints", value: total, icon: "📋" },
            { label: "Pending Complaints", value: pending, icon: "⏳" },
            { label: "Resolved Complaints", value: resolved, icon: "✅" },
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

        <section className="bg-white rounded-xl shadow-md border border-slate-300 overflow-hidden">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-xl font-bold text-slate-950">
              My Recent Complaints
            </h3>
            <p className="text-slate-600 text-sm mt-1">
              Track the progress of your submitted complaints.
            </p>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="text-5xl mb-4">📭</div>
              <h4 className="text-lg font-semibold text-slate-900">
                No complaints yet
              </h4>
              <p className="text-slate-600 mt-2">
                Submit your first complaint to get started.
              </p>
              <Link
                href="/citizen/complaints/new"
                className="inline-block mt-5 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-lg font-semibold"
              >
                Submit a Complaint
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-slate-800">
                <thead className="bg-slate-100 text-slate-700 text-sm">
                  <tr>
                    <th className="p-4">Reference ID</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Category</th>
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

                      <td className="p-4 font-medium text-slate-900">
                        {complaint.title}
                      </td>

                      <td className="p-4 text-slate-700">
                        {complaint.category.replaceAll("_", " ")}
                      </td>

                      <td className="p-4">
                        <span className="bg-blue-100 text-blue-900 border border-blue-200 px-3 py-1 rounded-full text-xs font-bold">
                          {complaint.status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="p-4">
                        <Link
                          href={`/citizen/complaints/${complaint.id}`}
                          className="inline-block bg-blue-700 hover:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-semibold"
                        >
                          Track
                        </Link>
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
