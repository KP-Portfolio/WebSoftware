import { NextRequest, NextResponse } from "next/server";
import { listObjects, getJson } from "@/lib/s3/client";
import { TranslationMetadata } from "@/types";

const BUCKET = process.env.AWS_S3_BUCKET || "";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const licenseKey = searchParams.get("licenseKey");

    const keys = await listObjects(BUCKET, "translations/");

    const metadataKeys = keys.filter((k) => k.endsWith("metadata.json"));

    const metadataPromises = metadataKeys.map(async (key) => {
      try {
        return await getJson<TranslationMetadata>(BUCKET, key);
      } catch {
        return null;
      }
    });

    let allMetadata = (await Promise.all(metadataPromises)).filter(
      Boolean
    ) as TranslationMetadata[];

    // Filter by licenseKey if provided
    if (licenseKey) {
      allMetadata = allMetadata.filter((m) => m.licenseKey === licenseKey);
    }

    // Sort by creation date (newest first)
    allMetadata.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ translations: allMetadata });
  } catch (error: unknown) {
    console.error("History fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch translation history" },
      { status: 500 }
    );
  }
}
