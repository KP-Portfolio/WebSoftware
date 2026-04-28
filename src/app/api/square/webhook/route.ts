import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { updateLicense, getUsage } from "@/lib/auth/license";
import { putJson } from "@/lib/s3/client";

const BUCKET = process.env.AWS_S3_BUCKET || "";

function verifySquareSignature(
  body: string,
  signature: string,
  webhookSecret: string,
  notificationUrl: string
): boolean {
  const hmac = crypto.createHmac("sha256", webhookSecret);
  hmac.update(notificationUrl + body);
  const expectedSignature = hmac.digest("base64");
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-square-hmacsha256-signature") || "";
    const webhookSecret = process.env.SQUARE_WEBHOOK_SECRET || "";

    if (webhookSecret) {
      const notificationUrl =
        process.env.NEXT_PUBLIC_APP_URL
          ? `${process.env.NEXT_PUBLIC_APP_URL}/api/square/webhook`
          : request.url;

      if (!verifySquareSignature(body, signature, webhookSecret, notificationUrl)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const event = JSON.parse(body) as {
      type: string;
      data?: {
        object?: {
          payment?: {
            id: string;
            order_id?: string;
            note?: string;
            amount_money?: { amount: number; currency: string };
          };
        };
      };
    };

    if (event.type === "payment.completed") {
      const payment = event.data?.object?.payment;
      if (payment) {
        const logKey = `logs/${new Date().toISOString().split("T")[0]}.json`;
        try {
          const logEntry = {
            eventType: event.type,
            paymentId: payment.id,
            orderId: payment.order_id,
            amount: payment.amount_money,
            timestamp: new Date().toISOString(),
          };
          await putJson(BUCKET, logKey, logEntry);
        } catch {
          // Non-critical, continue processing
        }

        // If the payment note contains a licenseKey, add credits
        if (payment.note) {
          const match = payment.note.match(/licenseKey:(\S+)/);
          if (match) {
            const licenseKey = match[1];
            try {
              const usage = await getUsage(licenseKey);
              const creditsToAdd = Math.floor((payment.amount_money?.amount || 0) / 100);
              await updateLicense(licenseKey, {
                usageLimit: usage.usageLimit + creditsToAdd,
              });
            } catch (error) {
              console.error("Failed to update license credits:", error);
            }
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: unknown) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
