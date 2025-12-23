import { authenticate } from "../shopify.server";
import {
  getPaymentSettings,
  savePaymentSettings,
} from "../models/paymentSettings.server";

export async function loader({ request }) {
  const { session } = await authenticate.public.appProxy(request);

  const settings = await getPaymentSettings(session.shop);

  return new Response(
    JSON.stringify({
      hide_cod_for_subscription:
        settings?.hide_cod_for_subscription ?? true,
      rename_bogus_for_otp:
        settings?.rename_bogus_for_otp ?? true,
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

export async function action({ request }) {
  const { session } = await authenticate.admin(request);
  const payload = await request.json();

  await savePaymentSettings(session.shop, payload);

  return new Response(null, { status: 200 });
}
