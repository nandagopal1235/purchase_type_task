import '@shopify/ui-extensions/preact';
import {render} from 'preact';
import {useAppMetafields} from '@shopify/ui-extensions/checkout/preact';
 
export default () => {
  render(<Extension />, document.body);
};
 
function Extension() {
  
  const lines = shopify.lines.current || [];
 
  const purchaseTypes = lines.map((line) => {
    const attr = line.attributes?.find((a) => a.key === 'purchase_type');
    return attr?.value || 'otp';
  });
 
  const hasOtp = purchaseTypes.includes('otp');
  const hasSubscription = purchaseTypes.includes('subscription');
 
  // Read the shop-level metafield written by your admin app
  const [settingsEntry] = useAppMetafields({
    type: 'shop',
    namespace: 'payment_rules',
    key: 'settings',
  });
 
  let hideCodForSubscription = false;
  let renameBogusForOtp = false;
 
  if (settingsEntry?.metafield?.value) {
    try {
      const parsed = JSON.parse(settingsEntry.metafield.value);
      hideCodForSubscription = !!parsed.hide_cod_for_subscription;
      renameBogusForOtp = !!parsed.rename_bogus_for_otp;
    } catch (e) {
      // Fail safe: keep defaults if JSON is invalid
    }
  }
 
  console.log('Settings entry from metafield:', settingsEntry);
  console.log('Hide COD for Subscription:', hideCodForSubscription);
  console.log('Rename Bogus for OTP:', renameBogusForOtp);

 
  if (hasOtp && hasSubscription && hideCodForSubscription) {
    return (
      <s-banner tone="warning">
        Cash on Delivery is disabled because your cart contains subscription
        products.
      </s-banner>
    );
  }
 
  if (hasSubscription && !hideCodForSubscription) {
    return <s-banner tone="info">All payment methods are accepted!</s-banner>;
  }
 
  if (hasSubscription && hideCodForSubscription) {
    return (
      <s-banner tone="info">
        Some payment methods may be unavailable for subscription items.
      </s-banner>
    );
  }
 
  if (hasOtp) {
    return (
      <s-banner tone="success">
        All payment methods are available for One-Time Purchase items.
      </s-banner>
    );
  }
 
  return null;
}
