import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
  const { shop, payload } =
    await authenticate.webhook(request);

  const orderId = payload.id;
  const paymentMethod = payload.payment_gateway_names;
  const paymentStatus = payload.financial_status;

  const lineItems = payload.line_items || [];

  const subscriptionItemCount = lineItems.filter(
    (item) => item.selling_plan_allocation
  ).length;

  const otpItemCount = lineItems.filter(
    (item) => !item.selling_plan_allocation
  ).length;

  console.log("📦 Orders create webhook");
  console.log("Shop:", shop);
  console.log("Order ID:", orderId);
  console.log("Payment method:", paymentMethod);
  console.log("OTP items:", otpItemCount);
  console.log("Subscription items:", subscriptionItemCount);
  console.log("Payment status:", paymentStatus);

  return new Response("OK");
};
