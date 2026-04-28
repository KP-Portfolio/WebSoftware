import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { uploadFileToS3, putJson, getPresignedDownloadUrl } from "@/lib/s3/client";
import { translateDocument } from "@/lib/azure/translate";
import { validateLicense, incrementUsage } from "@/lib/auth/license";
import { TranslationMetadata } from "@/types";

const BUCKET = process.env.AWS_S3_BUCKET || "";

const translateRequestSchema = z.object({
  fromLang: z.string().min(2).max(10),
  toLang: z.string().min(2).max(10),
  licenseKey: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const file = formData.get("file") as File | null;
    const fromLang = formData.get("fromLang") as string;
    const toLang = formData.get("toLang") as string;
    const licenseKey = formData.get("licenseKey") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const validation = translateRequestSchema.safeParse({
      fromLang,
      toLang,
      licenseKey,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request parameters", details: validation.error.issues },
        { status: 400 }
      );
    }

    // Validate license
    let license;
    try {
      license = await validateLicense(licenseKey);
    } catch (error: unknown) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "License validation failed" },
        { status: 403 }
      );
    }

    const translationId = uuidv4();
    const inputFileName = file.name;
    const outputFileName = `translated_${inputFileName}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    // Upload input file to S3
    const inputS3Key = `translations/${translationId}/input/${inputFileName}`;
    await uploadFileToS3(BUCKET, inputS3Key, fileBuffer, file.type);

    // Create initial metadata
    const metadata: TranslationMetadata = {
      translationId,
      userId: license.userId,
      licenseKey,
      inputFileName,
      outputFileName,
      fromLang,
      toLang,
      status: "processing",
      createdAt: new Date().toISOString(),
      inputS3Key,
      outputS3Key: "",
    };

    await putJson(
      BUCKET,
      `translations/${translationId}/metadata.json`,
      metadata
    );

    // Translate the document
    let translationResult;
    try {
      translationResult = await translateDocument(
        fileBuffer,
        fromLang,
        toLang,
        inputFileName
      );
    } catch (error: unknown) {
      const failedMetadata: TranslationMetadata = {
        ...metadata,
        status: "failed",
        error: error instanceof Error ? error.message : "Translation failed",
        completedAt: new Date().toISOString(),
      };

      await putJson(
        BUCKET,
        `translations/${translationId}/metadata.json`,
        failedMetadata
      );

      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Translation failed" },
        { status: 500 }
      );
    }

    // Upload translated output to S3
    const outputS3Key = `translations/${translationId}/output/${outputFileName}`;
    await uploadFileToS3(
      BUCKET,
      outputS3Key,
      translationResult.translatedBuffer,
      file.type
    );

    // Increment license usage
    await incrementUsage(licenseKey);

    // Update metadata with completion
    const completedMetadata: TranslationMetadata = {
      ...metadata,
      status: "completed",
      outputS3Key,
      completedAt: new Date().toISOString(),
    };

    await putJson(
      BUCKET,
      `translations/${translationId}/metadata.json`,
      completedMetadata
    );

    // Generate presigned download URL
    const downloadUrl = await getPresignedDownloadUrl(BUCKET, outputS3Key);

    return NextResponse.json({
      translationId,
      outputFileName,
      downloadUrl,
      metadata: completedMetadata,
    });
  } catch (error: unknown) {
    console.error("Translation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
