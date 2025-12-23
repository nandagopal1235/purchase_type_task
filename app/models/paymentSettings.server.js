import db from "../db.server";
 
export async function getPaymentSettings(shop) {
  return await db.paymentSettings.findFirst({
    where: { shop },
  });
}
 
export async function savePaymentSettings(shop, settings) {
  const existing = await getPaymentSettings(shop);
 
  if (existing) {
    return await db.paymentSettings.update({
      where: { id: existing.id },
      data: settings,
    });
  }
 
  return await db.paymentSettings.create({
    data: {
      shop,
      ...settings,
    },
  });
}
 