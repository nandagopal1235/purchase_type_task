import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
  const { payload, session, topic, shop } =
    await authenticate.webhook(request);

  console.log(`Webhook received: ${topic} from ${shop}`);

  const currentScope = payload.current;

  if (session) {
    await db.session.update({
      where: { id: session.id },
      data: {
        scope: currentScope.toString(),
      },
    });
  }

  return new Response("OK");
};

 