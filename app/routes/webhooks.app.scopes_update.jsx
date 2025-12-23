import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { payload, session, topic, shop } =
    await authenticate.webhook(request);

  console.log(`Webhook received: ${topic}`);
  console.log(`Shop: ${shop}`);

  const currentScope = payload.current;

  if (session) {
    await db.session.update({
      where: { id: session.id },
      data: {
        scope: String(currentScope),
      },
    });
  }

  return new Response("OK", { status: 200 });
};

 
 