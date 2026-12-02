import Link from "next/link";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

const statusLabels = {
  SUBMITTED: "Submitted",
  UNDER_REVIEW: "Under Review",
  ASSIGNED: "Assigned to Department",
  IN_PROGRESS: "Work in Progress",
  RESOLVED: "Resolved",
  REJECTED: "Rejected",
  DUPLICATE: "Duplicate Complaint",
};

export default async function TrackComplaintPage({ params }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("mcms_session")?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) redirect("/login");
  if (session.role !== "CITIZEN") redirect("/admin/dashboard");

  const { id } = await params;
  const complaintId = Number(id);

  if (!Number.isInteger(complaintId) || complaintId <= 0) {
    notFound();
  }

  const complaint = await prisma.complaint.findFirst({
    where: {
      id: complaintId,
      userId: Number(session.userId),
    },
    include: {
      department: true,
      history: {
        orderBy: { createdAt: "desc" },
        include: {
          changedBy: {
            select: { name: true, role: true },
          },
        },
      },
    },
  });

  if (!complaint) notFound();

  const isCompleted = ["RESOLVED", "REJECTED", "DUPLICATE"].includes(
    complaint.status,
  );

  return (
    <main className="min-h-screen bg-slate-200">
      <nav className="bg-blue-950 text-white px-6 py-4 shadow-md">
        <h1 className="text-xl font-bold">🏛️ MCMS</h1>
        <p className="text-xs text-blue-200">Complaint Tracking Portal</p>
      </nav>

      <div className="max-w-5xl mx-auto p-6 md:p-10">
        <Link
          href="/citizen/dashboard"
          className="text-blue-800 font-semibold hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-6 mb-8">
          <h2 className="text-3xl font-bold text-slate-950">
            Track Your Complaint
          </h2>
          <p className="text-slate-700 mt-2">
            Monitor the progress of your municipal complaint.
          </p>
        </div>

        <section className="bg-white rounded-xl shadow-md border border-slate-300 p-6 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Complaint Reference ID
              </p>
              <h3 className="text-xl font-bold text-blue-800 mt-1">
                {complaint.referenceId}
              </h3>
            </div>

            <span className="self-start bg-blue-100 text-blue-900 border border-blue-200 px-4 py-2 rounded-full text-sm font-bold">
              {statusLabels[complaint.status]}
            </span>
          </div>

          <hr className="my-6 border-slate-200" />

          <h3 className="text-xl font-bold text-slate-900 mb-4">
            Complaint Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <p className="text-sm text-slate-500">Title</p>
              <p className="font-semibold text-slate-900 mt-1">
                {complaint.title}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Category</p>
              <p className="font-semibold text-slate-900 mt-1">
                {complaint.category.replaceAll("_", " ")}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Location</p>
              <p className="font-semibold text-slate-900 mt-1">
                {complaint.location}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Assigned Department</p>
              <p className="font-semibold text-slate-900 mt-1">
                {complaint.department?.name || "Not assigned yet"}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-500">Submitted On</p>
              <p className="font-semibold text-slate-900 mt-1">
                {new Date(complaint.createdAt).toLocaleString("en-IN")}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-slate-500">Description</p>
            <p className="text-slate-800 mt-2 leading-relaxed whitespace-pre-wrap">
              {complaint.description}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-md border border-slate-300 p-6 md:p-8">
          <h3 className="text-xl font-bold text-slate-950 mb-2">
            Complaint Status History
          </h3>
          <p className="text-sm text-slate-600 mb-7">
            A record of all updates made to your complaint.
          </p>

          <div className="relative border-l-2 border-blue-200 ml-3 space-y-8">
            {complaint.history.map((item) => (
              <div key={item.id} className="relative pl-7">
                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-blue-700 border-2 border-white ring-2 ring-blue-200" />

                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <h4 className="font-bold text-slate-900">
                    {statusLabels[item.status]}
                  </h4>

                  <span className="text-xs text-slate-500">
                    {new Date(item.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>

                <p className="text-sm text-slate-700 mt-2">
                  {item.remarks || "Status updated."}
                </p>

                <p className="text-xs text-slate-500 mt-2">
                  Updated by: {item.changedBy?.name || "System"}
                  {item.changedBy?.role === "ADMIN" ? " (Administrator)" : ""}
                </p>
              </div>
            ))}
          </div>

          {isCompleted && (
            <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="font-semibold text-green-900">
                This complaint has reached a final status.
              </p>
            </div>
          )}
        </section>

        <div className="mt-6 text-center">
          <Link
            href="/citizen/dashboard"
            className="inline-block bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
