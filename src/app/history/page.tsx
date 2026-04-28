"use client";

import { useState, useEffect, useCallback } from "react";
import { TranslationMetadata } from "@/types";

export default function HistoryPage() {
  const [licenseKey, setLicenseKey] = useState("");
  const [inputKey, setInputKey] = useState("");
  const [translations, setTranslations] = useState<TranslationMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    if (!licenseKey) return;
    setIsLoading(true);
    setError(null);

    try {
      const url = `/api/history?licenseKey=${encodeURIComponent(licenseKey)}`;
      const response = await fetch(url);
      const data = (await response.json()) as { translations?: TranslationMetadata[]; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Failed to load history");
      }

      setTranslations(data.translations || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setIsLoading(false);
    }
  }, [licenseKey]);

  useEffect(() => {
    if (licenseKey) {
      void fetchHistory();
    }
  }, [licenseKey, fetchHistory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseKey(inputKey.trim());
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const statusBadge = (status: TranslationMetadata["status"]) => {
    const map: Record<TranslationMetadata["status"], string> = {
      completed: "bg-green-100 text-green-700",
      processing: "bg-yellow-100 text-yellow-700",
      pending: "bg-blue-100 text-blue-700",
      failed: "bg-red-100 text-red-700",
    };
    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Translation History
        </h1>
        <p className="text-gray-600">
          View all your previous translations and download files.
        </p>
      </div>

      {/* License Key Filter */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-8">
        <input
          type="text"
          value={inputKey}
          onChange={(e) => setInputKey(e.target.value)}
          placeholder="Enter your license key to view history..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="submit"
          disabled={!inputKey.trim()}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          Load History
        </button>
      </form>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-3">⏳</div>
          <p>Loading translations...</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm mb-6">
          ❌ {error}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && licenseKey && translations.length === 0 && !error && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-3">📭</div>
          <p>No translations found for this license key.</p>
        </div>
      )}

      {/* No Key Yet */}
      {!licenseKey && !isLoading && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-4xl mb-3">🔑</div>
          <p>Enter your license key above to view your translation history.</p>
        </div>
      )}

      {/* Translations Table */}
      {translations.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  File
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Languages
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Date
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Status
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">
                  Download
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {translations.map((t) => (
                <tr key={t.translationId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900 truncate max-w-[160px]">
                      {t.outputFileName}
                    </p>
                    <p className="text-gray-400 text-xs truncate max-w-[160px]">
                      {t.inputFileName}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {t.fromLang.toUpperCase()} → {t.toLang.toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {formatDate(t.createdAt)}
                  </td>
                  <td className="px-4 py-3">{statusBadge(t.status)}</td>
                  <td className="px-4 py-3">
                    {t.status === "completed" ? (
                      <a
                        href={`/api/translate/${t.translationId}/file`}
                        className="text-indigo-600 hover:underline text-xs font-medium"
                      >
                        ⬇️ Download
                      </a>
                    ) : (
                      <span className="text-gray-400 text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
