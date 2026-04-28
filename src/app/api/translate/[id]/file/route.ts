import { NextRequest, NextResponse } from "next/server";
import { downloadFileFromS3, getJson } from "@/lib/s3/client";
import { TranslationMetadata } from "@/types";

const BUCKET = process.env.AWS_S3_BUCKET || "";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Translation ID is required" },
        { status: 400 }
      );
    }

    // Fetch metadata to get the output S3 key
    let metadata: TranslationMetadata;
    try {
      metadata = await getJson<TranslationMetadata>(
        BUCKET,
        `translations/${id}/metadata.json`
      );
    } catch {
      return NextResponse.json(
        { error: "Translation not found" },
        { status: 404 }
      );
    }

    if (metadata.status !== "completed") {
      return NextResponse.json(
        { error: `Translation is not yet completed. Status: ${metadata.status}` },
        { status: 400 }
      );
    }

    // Download file from S3
    const fileBuffer = await downloadFileFromS3(BUCKET, metadata.outputS3Key);

    // Determine content type
    const ext = metadata.outputFileName.split(".").pop()?.toLowerCase();
    const contentTypeMap: Record<string, string> = {
      txt: "text/plain",
      html: "text/html",
      htm: "text/html",
      pdf: "application/pdf",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    };

    const contentType =
      contentTypeMap[ext || "txt"] || "application/octet-stream";

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${metadata.outputFileName}"`,
        "Content-Length": fileBuffer.length.toString(),
      },
    });
  } catch (error: unknown) {
    console.error("Download error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
