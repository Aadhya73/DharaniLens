
import { randomUUID } from "node:crypto";
import { db } from "@/prisma/db";


// Retrieve all cases
export async function GET() {
  try {
    const cases = await db.orm.Case.all();

    return Response.json({
      success: true,
      count: cases.length,
      cases,
    });
  } catch (error) {
    console.error("Fetch cases error:", error);

    return Response.json(
      { success: false, message: "Unable to retrieve cases." },
      { status: 500 }
    );
  }
}

// Create a new case
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const district = typeof body.district === "string" ? body.district.trim() : "";
    const tehsil = typeof body.tehsil === "string" ? body.tehsil.trim() : "";
    const village = typeof body.village === "string" ? body.village.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : null;

    if (!title || !district || !tehsil || !village) {
      return Response.json(
        {
          success: false,
          message: "Title, district, tehsil and village are required.",
        },
        { status: 400 }
      );
    }

    const newCase = await db.orm.Case.create({
      caseNumber: `DL-${randomUUID().slice(0, 8).toUpperCase()}`,
      title,
      description,
      district,
      tehsil,
      village,
    });

    return Response.json(
      {
        success: true,
        message: "Case created successfully.",
        case: newCase,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create case error:", error);

    return Response.json(
      { success: false, message: "Unable to create case." },
      { status: 500 }
    );
  }
}
