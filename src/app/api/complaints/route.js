import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import prisma from "@/lib/prisma";
import { verifySession } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("mcms_session")?.value;
    const session = token ? await verifySession(token) : null;

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const complaints = await prisma.complaint.findMany({
      where: session.role === "ADMIN" ? {} : { userId: Number(session.userId) },
      include: {
        department: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(complaints);
  } catch (error) {
    console.error("Fetch complaints error:", error);

    return NextResponse.json(
      { message: "Failed to fetch complaints" },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("mcms_session")?.value;
    const session = token ? await verifySession(token) : null;

    if (!session || session.role !== "CITIZEN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const title = body.title;
    const description = body.description;
    const category = body.category;
    const location = body.location;
    const wardNumber = body.wardNumber;

    const allowedCategories = [
      "GARBAGE",
      "ROADS",
      "STREETLIGHTS",
      "WATER_SUPPLY",
      "DRAINAGE",
      "SANITATION",
    ];

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof location !== "string" ||
      typeof wardNumber !== "string" ||
      !title.trim() ||
      !description.trim() ||
      !location.trim() ||
      !wardNumber.trim() ||
      !allowedCategories.includes(category)
    ) {
      return NextResponse.json(
        {
          message:
            "Please provide all valid complaint details, including ward number.",
        },
        { status: 400 },
      );
    }

    if (
      title.trim().length < 3 ||
      title.trim().length > 120 ||
      description.trim().length < 10 ||
      description.trim().length > 3000 ||
      location.trim().length > 250 ||
      wardNumber.trim().length > 30
    ) {
      return NextResponse.json(
        {
          message:
            "One or more fields exceed the allowed length or are too short.",
        },
        { status: 400 },
      );
    }

    const referenceId = `MCMS-${randomUUID().slice(0, 8).toUpperCase()}`;

    const complaint = await prisma.complaint.create({
      data: {
        referenceId,
        title: title.trim(),
        description: description.trim(),
        category,
        location: location.trim(),
        wardNumber: wardNumber.trim(),
        userId: Number(session.userId),

        history: {
          create: {
            status: "SUBMITTED",
            remarks: "Complaint submitted by citizen.",
            changedById: Number(session.userId),
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Complaint submitted successfully.",
        complaint,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Complaint submission error:", error);

    return NextResponse.json(
      { message: "Unable to submit complaint." },
      { status: 500 },
    );
  }
}
