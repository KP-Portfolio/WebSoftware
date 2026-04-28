import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession } from "@/lib/square/payments";

const checkoutSchema = z.object({
  userId: z.string().min(1),
  amount: z.number().positive(),
  licenseKey: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as unknown;
    const validation = checkoutSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid request", details: validation.error.issues },
        { status: 400 }
      );
    }

    const { userId, amount, licenseKey } = validation.data;

    const description = licenseKey
      ? `Translate Genie Credits — licenseKey:${licenseKey}`
      : "Translate Genie Credits";

    const session = await createCheckoutSession(userId, amount, description);

    return NextResponse.json(session);
  } catch (error: unknown) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Checkout failed" },
      { status: 500 }
    );
  }
}
