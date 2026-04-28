export interface CheckoutSession {
  sessionId: string;
  checkoutUrl: string;
  userId: string;
  amount: number;
}

export interface PaymentVerification {
  sessionId: string;
  status: "completed" | "pending" | "failed";
  userId: string;
  amount: number;
  paidAt?: string;
}

export async function createCheckoutSession(
  userId: string,
  amount: number,
  description = "Translate Genie Credits"
): Promise<CheckoutSession> {
  const accessToken = process.env.SQUARE_ACCESS_TOKEN || "";

  if (!accessToken) {
    throw new Error(
      "Square Access Token is not configured. Please set SQUARE_ACCESS_TOKEN environment variable."
    );
  }

  const isProduction = process.env.NODE_ENV === "production";
  const baseUrl = isProduction
    ? "https://connect.squareup.com"
    : "https://connect.squareupsandbox.com";

  const idempotencyKey = `${userId}-${Date.now()}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const response = await fetch(
    `${baseUrl}/v2/online-checkout/payment-links`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "Square-Version": "2024-01-18",
      },
      body: JSON.stringify({
        idempotency_key: idempotencyKey,
        quick_pay: {
          name: description,
          price_money: {
            amount: Math.round(amount * 100),
            currency: "USD",
          },
          location_id: process.env.SQUARE_LOCATION_ID || "",
        },
        checkout_options: {
          redirect_url: `${appUrl}/account?payment=success&session=${idempotencyKey}`,
        },
      }),
    }
  );

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(
      `Square API error: ${response.status} ${response.statusText} - ${errorData}`
    );
  }

  const data = (await response.json()) as {
    payment_link: {
      id: string;
      url: string;
    };
  };

  return {
    sessionId: data.payment_link.id,
    checkoutUrl: data.payment_link.url,
    userId,
    amount,
  };
}

export async function verifyPayment(
  sessionId: string
): Promise<PaymentVerification> {
  const accessToken = process.env.SQUARE_ACCESS_TOKEN || "";

  if (!accessToken) {
    throw new Error(
      "Square Access Token is not configured. Please set SQUARE_ACCESS_TOKEN environment variable."
    );
  }

  const isProduction = process.env.NODE_ENV === "production";
  const baseUrl = isProduction
    ? "https://connect.squareup.com"
    : "https://connect.squareupsandbox.com";

  const response = await fetch(
    `${baseUrl}/v2/online-checkout/payment-links/${sessionId}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Square-Version": "2024-01-18",
      },
    }
  );

  if (!response.ok) {
    throw new Error(
      `Square API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as {
    payment_link: {
      id: string;
      order_id?: string;
      created_at: string;
    };
  };

  return {
    sessionId: data.payment_link.id,
    status: data.payment_link.order_id ? "completed" : "pending",
    userId: "",
    amount: 0,
    paidAt: data.payment_link.order_id ? data.payment_link.created_at : undefined,
  };
}
