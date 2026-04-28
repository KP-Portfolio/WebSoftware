"use client";

import { useState } from "react";

interface UsageInfo {
  usageCount: number;
  usageLimit: number;
  remaining: number;
}

interface LicenseInfo {
  valid: boolean;
  plan?: string;
  usage?: UsageInfo;
  error?: string;
}

export default function AccountPage() {
  const [licenseKey, setLicenseKey] = useState("");
  const [inputKey, setInputKey] = useState("");
  const [licenseInfo, setLicenseInfo] = useState<LicenseInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    const key = inputKey.trim();
    if (!key) return;

    setIsLoading(true);
    setError(null);
    setLicenseInfo(null);

    try {
      const response = await fetch("/api/license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseKey: key }),
      });

      const data = (await response.json()) as LicenseInfo;
      setLicenseInfo(data);
      if (data.valid) setLicenseKey(key);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to check license");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePurchase = async (_credits: number, price: number) => {
    if (!licenseKey) return;
    setIsCheckingOut(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: "user-" + licenseKey,
          amount: price,
          licenseKey,
        }),
      });

      const data = (await response.json()) as { checkoutUrl?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Checkout failed");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const planBadgeColor = (plan?: string) => {
    const map: Record<string, string> = {
      free: "bg-gray-100 text-gray-700",
      basic: "bg-blue-100 text-blue-700",
      pro: "bg-purple-100 text-purple-700",
    };
    return map[plan || "free"] || map.free;
  };

  const creditPackages = [
    { credits: 25, price: 9.99, label: "Starter" },
    { credits: 100, price: 29.99, label: "Growth", popular: true },
    { credits: 500, price: 99.99, label: "Professional" },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Account</h1>
        <p className="text-gray-600">
          Check your license status, usage, and purchase more credits.
        </p>
      </div>

      {/* License Check */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          🔑 License Status
        </h2>
        <form onSubmit={checkLicense} className="flex gap-3">
          <input
            type="text"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="Enter your license key..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={!inputKey.trim() || isLoading}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Checking..." : "Check"}
          </button>
        </form>

        {error && (
          <div className="mt-4 text-red-600 text-sm">❌ {error}</div>
        )}

        {licenseInfo && (
          <div className="mt-5">
            {licenseInfo.valid && licenseInfo.usage ? (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-green-600 font-semibold">
                    ✅ Valid License
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${planBadgeColor(licenseInfo.plan)}`}
                  >
                    {licenseInfo.plan} Plan
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Usage</span>
                      <span>
                        {licenseInfo.usage.usageCount} /{" "}
                        {licenseInfo.usage.usageLimit} translations
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-indigo-600 h-2 rounded-full transition-all"
                        style={{
                          width: `${Math.min(
                            100,
                            (licenseInfo.usage.usageCount /
                              licenseInfo.usage.usageLimit) *
                              100
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {licenseInfo.usage.remaining} translations remaining
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-red-600 text-sm mt-2">
                ❌ {licenseInfo.error || "Invalid license key"}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Purchase Credits */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">
          💳 Purchase Credits
        </h2>
        <p className="text-sm text-gray-500 mb-5">
          {licenseKey
            ? `Credits will be added to license: ${licenseKey}`
            : "Check your license above to enable purchasing."}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {creditPackages.map((pkg) => (
            <div
              key={pkg.label}
              className={`border-2 rounded-xl p-5 text-center relative ${
                pkg.popular
                  ? "border-indigo-500 bg-indigo-50"
                  : "border-gray-200"
              }`}
            >
              {pkg.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-indigo-600 text-white text-xs rounded-full font-semibold">
                  Most Popular
                </div>
              )}
              <p className="font-semibold text-gray-800 mb-1">{pkg.label}</p>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                ${pkg.price}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                {pkg.credits} translations
              </p>
              <button
                onClick={() => handlePurchase(pkg.credits, pkg.price)}
                disabled={!licenseKey || isCheckingOut}
                className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCheckingOut ? "Processing..." : "Buy Now"}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
