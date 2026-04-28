import { getJson, putJson } from "@/lib/s3/client";
import { LicenseData } from "@/types";

const BUCKET = process.env.AWS_S3_BUCKET || "";

export async function validateLicense(licenseKey: string): Promise<LicenseData> {
  try {
    const license = await getJson<LicenseData>(
      BUCKET,
      `licenses/${licenseKey}.json`
    );

    if (!license.isActive) {
      throw new Error("License is not active");
    }

    if (license.usageCount >= license.usageLimit) {
      throw new Error(
        `Usage limit reached (${license.usageCount}/${license.usageLimit}). Please purchase more credits.`
      );
    }

    return license;
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      (error.message === "License is not active" ||
        error.message.includes("Usage limit reached"))
    ) {
      throw error;
    }
    throw new Error("Invalid or expired license key");
  }
}

export async function incrementUsage(licenseKey: string): Promise<LicenseData> {
  const license = await getJson<LicenseData>(
    BUCKET,
    `licenses/${licenseKey}.json`
  );

  const updated: LicenseData = {
    ...license,
    usageCount: license.usageCount + 1,
    updatedAt: new Date().toISOString(),
  };

  await putJson(BUCKET, `licenses/${licenseKey}.json`, updated);
  return updated;
}

export async function getUsage(licenseKey: string): Promise<{
  usageCount: number;
  usageLimit: number;
  remaining: number;
}> {
  const license = await getJson<LicenseData>(
    BUCKET,
    `licenses/${licenseKey}.json`
  );

  return {
    usageCount: license.usageCount,
    usageLimit: license.usageLimit,
    remaining: Math.max(0, license.usageLimit - license.usageCount),
  };
}

export async function updateLicense(
  licenseKey: string,
  data: Partial<LicenseData>
): Promise<LicenseData> {
  const license = await getJson<LicenseData>(
    BUCKET,
    `licenses/${licenseKey}.json`
  );

  const updated: LicenseData = {
    ...license,
    ...data,
    licenseKey,
    updatedAt: new Date().toISOString(),
  };

  await putJson(BUCKET, `licenses/${licenseKey}.json`, updated);
  return updated;
}

export async function createLicense(
  licenseKey: string,
  userId: string,
  plan: LicenseData["plan"] = "free"
): Promise<LicenseData> {
  const usageLimitMap: Record<LicenseData["plan"], number> = {
    free: 5,
    basic: 50,
    pro: 500,
  };

  const license: LicenseData = {
    licenseKey,
    userId,
    usageCount: 0,
    usageLimit: usageLimitMap[plan],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    plan,
  };

  await putJson(BUCKET, `licenses/${licenseKey}.json`, license);
  return license;
}
