import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { validateLicense, getUsage } from "@/lib/auth/license";

const licenseSchema = z.object({
  licenseKey: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown;
    const validation = licenseSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { licenseKey } = validation.data;

    const license = await validateLicense(licenseKey);
    const usage = await getUsage(licenseKey);

    return NextResponse.json({
      valid: true,
      plan: license.plan,
      usage,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        valid: false,
        error: error instanceof Error ? error.message : "License validation failed",
      },
      { status: 400 }
    );
  }
}
