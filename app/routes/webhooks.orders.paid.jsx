import { authenticate } from "../shopify.server";
export const action = async ({ request }) => {
  console.log("💰 Orders Paid Webhook Triggered");

  const { topic, shop, payload } =
    await authenticate.webhook(request);

  const orderId = payload.id;
  const paymentMethod =
    payload.payment_gateway_names?.[0] || "unknown";
  const paymentStatus = payload.financial_status;

  let otpItemCount = 0;
  let subscriptionItemCount = 0;

  for (const item of payload.line_items || []) {
    const purchaseType = (item.properties || []).find(
      (p) => p.name === "purchase_type"
    )?.value;

    if (purchaseType === "one-time-purchase") {
      otpItemCount += item.quantity;
    }

    if (purchaseType === "subscription") {
      subscriptionItemCount += item.quantity;
    }
  }

  console.log("Orders Paid Details:");
  console.log({
    shop,
    orderId,
    paymentMethod,
    otpItemCount,
    subscriptionItemCount,
    paymentStatus,
  });

  return new Response("OK", { status: 200 });
};
