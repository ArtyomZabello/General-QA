/** Subscription plan visible on the Personal VPN landing page. */
export type PlanName = '2 days' | '1 month' | '1 year';

/** Payment gateway option on the checkout step. */
export type PaymentMethodName = 'Credit Card' | 'Cryptocurrency';

export type PlanData = {
  /** Human-readable label shown in the UI. */
  name: PlanName;
  /** Value of the `offer_id` radio input in `#PPG`. */
  offerValue: string;
};

export type PaymentMethodData = {
  /** Human-readable label shown in the UI. */
  name: PaymentMethodName;
  /** Value of the `gateway` radio input on the payment step. */
  gatewayValue: string;
  /** RegExp used to assert redirect to the external checkout provider. */
  expectedUrlPattern: RegExp;
};

/** All subscription plans available on https://personal.freevpnplanet.com/. */
export const plans: readonly PlanData[] = [
  { name: '2 days', offerValue: '2_days' },
  { name: '1 month', offerValue: '1_month' },
  { name: '1 year', offerValue: '1_year' },
] as const;

/** All payment methods available on the payment step. */
export const paymentMethods: readonly PaymentMethodData[] = [
  {
    name: 'Credit Card',
    gatewayValue: 'stripe',
    expectedUrlPattern: /checkout\.stripe\.com/i,
  },
  {
    name: 'Cryptocurrency',
    gatewayValue: 'crypto',
    expectedUrlPattern: /cryptomus\.com|nowpayments\.io|heleket\.com/i,
  },
] as const;

/**
 * Resolves plan metadata by its display name.
 * @param planName - Visible plan label, e.g. `"1 month"`.
 */
export function getPlanByName(planName: PlanName): PlanData {
  const plan = plans.find((item) => item.name === planName);
  if (!plan) {
    throw new Error(`Unknown plan: ${planName}`);
  }
  return plan;
}

/**
 * Resolves payment method metadata by its display name.
 * @param methodName - Visible gateway label, e.g. `"Credit Card"`.
 */
export function getPaymentMethodByName(methodName: PaymentMethodName): PaymentMethodData {
  const method = paymentMethods.find((item) => item.name === methodName);
  if (!method) {
    throw new Error(`Unknown payment method: ${methodName}`);
  }
  return method;
}
