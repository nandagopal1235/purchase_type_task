import { useEffect, useState } from "react";
import { authenticate } from "../shopify.server";

export async function loader({ request }) {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query {
      shop {
        metafield(namespace: "payment_rules", key: "settings") {
          value
        }
      }
    }
  `);

  const result = await response.json();

  const settings = result.data.shop.metafield?.value
    ? JSON.parse(result.data.shop.metafield.value)
    : {
        hide_cod_for_subscription: false,
        rename_bogus_for_otp: false,
      };

  return new Response(JSON.stringify(settings), {
    headers: { "Content-Type": "application/json" },
  });
}

export async function action({ request }) {
  const { admin } = await authenticate.admin(request);
  const body = await request.json();

  const shopResponse = await admin.graphql(`
    query {
      shop {
        id
      }
    }
  `);

  const shopResult = await shopResponse.json();
  const shopId = shopResult.data.shop.id;

  await admin.graphql(
    `
    mutation SavePaymentSettings($value: String!, $ownerId: ID!) {
      metafieldsSet(
        metafields: [
          {
            namespace: "payment_rules"
            key: "settings"
            type: "json"
            value: $value
            ownerId: $ownerId
          }
        ]
      ) {
        userErrors {
          message
        }
      }
    }
    `,
    {
      variables: {
        value: JSON.stringify(body),
        ownerId: shopId,
      },
    }
  );

  return new Response(JSON.stringify({ success: true }), {
    headers: { "Content-Type": "application/json" },
  });
}

export default function Settings() {
  const [hideCod, setHideCod] = useState(false);
  const [renameBogus, setRenameBogus] = useState(false);

  useEffect(() => {
    fetch("/app/settings")
      .then((res) => res.json())
      .then((data) => {
        setHideCod(Boolean(data.hide_cod_for_subscription));
        setRenameBogus(Boolean(data.rename_bogus_for_otp));
      });
  }, []);

  const saveSettings = async () => {
    await fetch(window.location.pathname, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        hide_cod_for_subscription: hideCod,
        rename_bogus_for_otp: renameBogus,
      }),
    });

    alert("Settings saved successfully");
  };

  return (
    <div
      style={{
        maxWidth: "520px",
        margin: "40px auto",
        padding: "24px",
        border: "1px solid #e1e1e1",
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        fontFamily: "sans-serif",
      }}
    >
      <h2 style={{ marginBottom: "20px" }}>Payment Settings</h2>

      <div style={{ marginBottom: "16px" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            checked={hideCod}
            onChange={(e) => setHideCod(e.target.checked)}
          />
          Hide Cash on Delivery for Subscription items
        </label>
      </div>

      <div style={{ marginBottom: "24px" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            checked={renameBogus}
            onChange={(e) => setRenameBogus(e.target.checked)}
          />
          Rename Bogus Gateway for One-Time Purchase items
        </label>
      </div>

      <button
        onClick={saveSettings}
        style={{
          padding: "10px 18px",
          backgroundColor: "#008060",
          color: "#ffffff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "14px",
        }}
      >
        Save Settings
      </button>
    </div>
  );
}
