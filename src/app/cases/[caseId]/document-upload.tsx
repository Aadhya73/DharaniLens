
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const DOCUMENT_TYPES = [
  { value: "KHATAUNI", label: "Khatauni" },
  { value: "KHASRA", label: "Khasra / Gata" },
  { value: "REGISTRY", label: "Registry / Sale Deed" },
  { value: "MUTATION", label: "Mutation (Dakhil-Kharij)" },
  { value: "BHUNAKSHA", label: "Bhu-Naksha" },
  { value: "OTHER", label: "Other" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function DocumentUpload({
  caseId,
}: {
  caseId: number;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("KHATAUNI");
  const [language, setLanguage] = useState("Hindi");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  function selectFile(selectedFile?: File) {
    setMessage("");
    setError(false);

    if (!selectedFile) return;

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setError(true);
      setMessage("Only PDF, JPEG, PNG and WebP files are supported.");
      return;
    }

    if (selectedFile.size === 0 || selectedFile.size > MAX_FILE_SIZE) {
      setError(true);
      setMessage("File must be between 1 byte and 10 MB.");
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload() {
    if (!file || uploading) return;

    setUploading(true);
    setMessage("");
    setError(false);

    try {
      const formData = new FormData();

      formData.append("file", file);
      formData.append("caseId", String(caseId));
      formData.append("documentType", documentType);
      formData.append("language", language);

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Upload failed.");
      }

      setMessage("Document uploaded successfully!");
      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      router.refresh();
    } catch (err) {
      setError(true);
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong during upload."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {/* File selection area */}
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          selectFile(event.dataTransfer.files[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-7 text-center transition ${
          dragging
            ? "border-violet-600 bg-violet-100"
            : "border-violet-300 bg-violet-50/50 hover:bg-violet-50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.webp"
          className="hidden"
          onChange={(event) => selectFile(event.target.files?.[0])}
        />

        <Upload
          className="mx-auto mb-3 text-violet-600"
          size={30}
        />

        <p className="text-sm font-semibold text-gray-800">
          Drag and drop your document here
        </p>

        <p className="mt-1 text-sm text-violet-700">
          Or click to browse files
        </p>

        <p className="mt-2 text-xs text-gray-500">
          PDF, JPEG, PNG or WebP · Maximum 10 MB
        </p>
      </div>

      {/* Selected file */}
      {file && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="rounded-lg bg-violet-50 p-3 text-violet-600">
                <FileText size={20} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {file.name}
                </p>

                <p className="text-xs text-gray-500">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={uploading}
              onClick={() => {
                setFile(null);
                setMessage("");
                if (inputRef.current) {
                  inputRef.current.value = "";
                }
              }}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-red-500"
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>

          {/* Document details */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-600">
                Document category
              </label>

              <select
                value={documentType}
                disabled={uploading}
                onChange={(event) =>
                  setDocumentType(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-gray-600">
                Document language
              </label>

              <select
                value={language}
                disabled={uploading}
                onChange={(event) =>
                  setLanguage(event.target.value)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
                <option value="Both">Hindi and English</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>
          </div>

          {/* Upload button */}
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={17} />
            {uploading ? "Uploading..." : "Upload document"}
          </button>
        </div>
      )}

      {/* Upload feedback */}
      {message && (
        <div
          role="status"
          className={`mt-4 flex items-center gap-2 rounded-lg p-3 text-sm ${
            error
              ? "bg-red-50 text-red-700"
              : "bg-green-50 text-green-700"
          }`}
        >
          {error ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}

          {message}
        </div>
      )}
    </div>
  );
}
