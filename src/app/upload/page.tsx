"use client";

import { useState, useRef, useCallback } from "react";
import { SUPPORTED_LANGUAGES } from "@/lib/azure/translate";
import { TranslationResult } from "@/types";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fromLang, setFromLang] = useState("en");
  const [toLang, setToLang] = useState("es");
  const [licenseKey, setLicenseKey] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED_TYPES = [
    ".txt",
    ".html",
    ".htm",
    ".docx",
    ".xlsx",
    ".pptx",
    ".pdf",
  ];

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !licenseKey.trim()) return;

    setIsTranslating(true);
    setError(null);
    setResult(null);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fromLang", fromLang);
      formData.append("toLang", toLang);
      formData.append("licenseKey", licenseKey.trim());

      setProgress(30);

      const response = await fetch("/api/translate", {
        method: "POST",
        body: formData,
      });

      setProgress(80);

      const data = (await response.json()) as TranslationResult & { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Translation failed");
      }

      setProgress(100);
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setIsTranslating(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upload & Translate
        </h1>
        <p className="text-gray-600">
          Upload your document, choose languages, and get a translated file back
          instantly.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* File Drop Zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            isDragging
              ? "border-indigo-500 bg-indigo-50"
              : file
              ? "border-green-400 bg-green-50"
              : "border-gray-300 bg-white hover:border-indigo-400 hover:bg-gray-50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleFileChange}
            className="hidden"
          />
          {file ? (
            <div>
              <div className="text-4xl mb-2">✅</div>
              <p className="font-semibold text-green-700">{file.name}</p>
              <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
              <p className="text-xs text-gray-400 mt-1">
                Click to choose a different file
              </p>
            </div>
          ) : (
            <div>
              <div className="text-4xl mb-2">📂</div>
              <p className="font-semibold text-gray-700">
                Drag & drop your file here
              </p>
              <p className="text-sm text-gray-500 mt-1">
                or click to browse
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Supported: {ACCEPTED_TYPES.join(", ")}
              </p>
            </div>
          )}
        </div>

        {/* Language Selectors */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From Language
            </label>
            <select
              value={fromLang}
              onChange={(e) => setFromLang(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To Language
            </label>
            <select
              value={toLang}
              onChange={(e) => setToLang(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* License Key */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            License Key
          </label>
          <input
            type="text"
            value={licenseKey}
            onChange={(e) => setLicenseKey(e.target.value)}
            placeholder="Enter your license key..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <p className="text-xs text-gray-400 mt-1">
            Don&apos;t have a license?{" "}
            <a href="/account" className="text-indigo-600 hover:underline">
              Get one here →
            </a>
          </p>
        </div>

        {/* Progress Bar */}
        {isTranslating && (
          <div>
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Translating...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
            ❌ {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-5">
            <h3 className="font-semibold text-green-800 mb-2">
              ✅ Translation Complete!
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              <span className="font-medium">{result.outputFileName}</span> is
              ready to download.
            </p>
            <div className="flex gap-3">
              <a
                href={result.downloadUrl}
                download={result.outputFileName}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                ⬇️ Download Translated File
              </a>
              <a
                href={`/api/translate/${result.translationId}/file`}
                className="px-4 py-2 bg-white border border-green-600 text-green-700 rounded-lg text-sm font-medium hover:bg-green-50 transition-colors"
              >
                Stream Download
              </a>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!file || !licenseKey.trim() || isTranslating}
          className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold text-base hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
        >
          {isTranslating ? "Translating..." : "Translate Document →"}
        </button>
      </form>
    </div>
  );
}
