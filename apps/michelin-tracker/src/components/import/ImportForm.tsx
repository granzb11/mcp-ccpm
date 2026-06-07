"use client";

import { useRef, useState } from "react";

interface ImportResult {
  imported: number;
  total: number;
}

export function ImportForm() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = inputRef.current?.files?.[0];
    if (!file) return;

    setStatus("loading");
    setError(null);
    setResult(null);

    const fd = new FormData();
    fd.append("file", file);

    try {
      const res = await fetch("/api/import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Import failed");
      setResult(data);
      setStatus("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setStatus("error");
    }
  };

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold mb-2">Import from Excel</h1>
      <p className="text-sm text-gray-500 mb-6">
        Upload your <code className="bg-gray-100 px-1 rounded">michelin_tracker.xlsx</code> file.
        Existing records (matched by name + date) will be skipped.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-red-400 transition-colors">
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            id="file-input"
          />
          <label htmlFor="file-input" className="cursor-pointer">
            <div className="text-4xl mb-2">📂</div>
            <p className="text-sm font-medium text-gray-700">Click to select a file</p>
            <p className="text-xs text-gray-400 mt-1">.xlsx or .xls</p>
          </label>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 text-sm font-medium"
        >
          {status === "loading" ? "Importing…" : "Import"}
        </button>
      </form>

      {status === "success" && result && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
          ✓ Imported {result.imported} of {result.total} restaurants
          {result.total - result.imported > 0 &&
            ` (${result.total - result.imported} skipped as duplicates)`}
        </div>
      )}

      {status === "error" && error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
          ✗ {error}
        </div>
      )}
    </div>
  );
}
