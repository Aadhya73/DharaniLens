
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/prisma/db";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const STORAGE_DIR = path.join(process.cwd(), "storage", "documents");

// GET: Retrieve documents, optionally filtered by caseId
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const caseIdParam = searchParams.get("caseId");

    const documents = await db.orm.Document.all();

    const filteredDocuments = caseIdParam
      ? documents.filter(
          (document) => document.caseId === Number(caseIdParam)
        )
      : documents;

    return Response.json({
      success: true,
      count: filteredDocuments.length,
      documents: filteredDocuments,
    });
  } catch (error) {
    console.error("Fetch documents error:", error);

    return Response.json(
      { success: false, message: "Unable to retrieve documents." },
      { status: 500 }
    );
  }
}

// POST: Upload a document and save its metadata
export async function POST(request: Request) {
  let savedFilePath: string | null = null;

  try {
    const formData = await request.formData();

    const file = formData.get("file");
    const caseIdValue = formData.get("caseId");
    const documentTypeValue = formData.get("documentType");
    const languageValue = formData.get("language");

    if (!(file instanceof File)) {
      return Response.json(
        { success: false, message: "Please select a document." },
        { status: 400 }
      );
    }

    const caseId = Number(caseIdValue);

    if (!Number.isInteger(caseId) || caseId <= 0) {
      return Response.json(
        { success: false, message: "A valid case ID is required." },
        { status: 400 }
      );
    }

    const cases = await db.orm.Case.all();
    const existingCase = cases.find((item) => item.id === caseId);

    if (!existingCase) {
      return Response.json(
        { success: false, message: "The specified case does not exist." },
        { status: 404 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return Response.json(
        {
          success: false,
          message: "File must be greater than 0 bytes and no larger than 10 MB.",
        },
        { status: 400 }
      );
    }

    const extension = ALLOWED_TYPES[file.type];

    if (!extension) {
      return Response.json(
        {
          success: false,
          message: "Only PDF, JPEG, PNG and WebP files are supported.",
        },
        { status: 400 }
      );
    }

    const documentType =
      typeof documentTypeValue === "string"
        ? documentTypeValue.trim()
        : "";

    const allowedDocumentTypes = [
      "KHATAUNI",
      "KHASRA",
      "REGISTRY",
      "MUTATION",
      "BHUNAKSHA",
      "OTHER",
    ];

    if (!allowedDocumentTypes.includes(documentType)) {
      return Response.json(
        { success: false, message: "Invalid document type." },
        { status: 400 }
      );
    }

    const language =
      typeof languageValue === "string" && languageValue.trim()
        ? languageValue.trim()
        : null;

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileHash = createHash("sha256").update(buffer).digest("hex");

    const caseStorageDir = path.join(STORAGE_DIR, String(caseId));
    await mkdir(caseStorageDir, { recursive: true });

    const storedFileName = `${randomUUID()}${extension}`;
    savedFilePath = path.join(caseStorageDir, storedFileName);

    await writeFile(savedFilePath, buffer, { flag: "wx" });

    const relativeFilePath = path
      .relative(process.cwd(), savedFilePath)
      .split(path.sep)
      .join("/");

    const document = await db.orm.Document.create({
      fileName: file.name,
      filePath: relativeFilePath,
      documentType,
      language,
      fileHash,
      ocrStatus: "PENDING",
      caseId,
    });

    return Response.json(
      {
        success: true,
        message: "Document uploaded successfully.",
        document,
      },
      { status: 201 }
    );
  } catch (error) {
    if (savedFilePath) {
      const { unlink } = await import("node:fs/promises");
      await unlink(savedFilePath).catch(() => {});
    }

    console.error("Document upload error:", error);

    return Response.json(
      { success: false, message: "Unable to upload document." },
      { status: 500 }
    );
  }
}
