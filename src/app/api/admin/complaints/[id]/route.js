import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function PATCH(request, { params }) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("mcms_session")?.value;
    const session = token ? await verifySession(token) : null;

    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const complaintId = Number(id);

    if (!Number.isInteger(complaintId) || complaintId <= 0) {
      return NextResponse.json(
        { message: "Invalid complaint ID." },
        { status: 400 },
      );
    }

    const { status, departmentId, remarks } = await request.json();

    const allowedStatuses = [
      "SUBMITTED",
      "UNDER_REVIEW",
      "ASSIGNED",
      "IN_PROGRESS",
      "RESOLVED",
      "REJECTED",
      "DUPLICATE",
    ];

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { message: "Invalid complaint status." },
        { status: 400 },
      );
    }

    const complaint = await prisma.complaint.findUnique({
      where: { id: complaintId },
    });

    if (!complaint) {
      return NextResponse.json(
        { message: "Complaint not found." },
        { status: 404 },
      );
    }

    let assignedDepartmentId = null;

    if (departmentId !== null && departmentId !== "") {
      assignedDepartmentId = Number(departmentId);

      if (
        !Number.isInteger(assignedDepartmentId) ||
        assignedDepartmentId <= 0
      ) {
        return NextResponse.json(
          { message: "Invalid department." },
          { status: 400 },
        );
      }

      const department = await prisma.department.findUnique({
        where: { id: assignedDepartmentId },
      });

      if (!department) {
        return NextResponse.json(
          { message: "Department not found." },
          { status: 404 },
        );
      }
    }

    const updatedComplaint = await prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id: complaintId },
        data: {
          status,
          departmentId: assignedDepartmentId,
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId,
          status,
          remarks: remarks?.trim() || "Complaint updated by administrator.",
          changedById: Number(session.userId),
        },
      });

      return updated;
    });

    return NextResponse.json({
      message: "Complaint updated successfully.",
      complaint: updatedComplaint,
    });
  } catch (error) {
    console.error("Admin complaint update error:", error);
    return NextResponse.json(
      { message: "Unable to update complaint." },
      { status: 500 },
    );
  }
}
