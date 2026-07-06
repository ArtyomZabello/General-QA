import type { BrowserContext, Page } from '@playwright/test';

import { paymentMethods, plans, type PaymentMethodName, type PlanName } from '@data/test-data';
import { expect, test } from '@fixtures/base';

/** Plans covered by the TZ purchase-flow matrix (month / year). */
const TARGETED_PLAN_NAMES: readonly PlanName[] = ['1 month', '1 year'];

/** Payment methods covered by the TZ purchase-flow matrix. */
const TARGETED_METHOD_NAMES: readonly PaymentMethodName[] = ['Credit Card', 'Cryptocurrency'];

const checkoutMatrix = plans
  .filter((plan) => TARGETED_PLAN_NAMES.includes(plan.name))
  .flatMap((plan) =>
    paymentMethods
      .filter((method) => TARGETED_METHOD_NAMES.includes(method.name))
      .map((method) => ({ plan, method })),
  );

/** Typical markers of external payment provider URLs (excludes the on-site `/payment/` step). */
const PAYMENT_GATEWAY_URL_PATTERN = /checkout|pay|stripe|crypto|invoice|bill/i;

/** External gateways may respond slowly when creating invoices. */
const GATEWAY_REDIRECT_TIMEOUT_MS = 30_000;

function generateTestEmail(): string {
  return `vpn.qa.${Date.now()}.${Math.floor(Math.random() * 10_000)}@gmail.com`;
}

/**
 * Returns true when the URL points to a third-party checkout, not the VPN site itself.
 */
function isExternalPaymentGatewayUrl(url: URL): boolean {
  if (/freevpnplanet\.com$/i.test(url.hostname)) {
    return false;
  }
  return PAYMENT_GATEWAY_URL_PATTERN.test(url.href);
}

/**
 * Waits for a redirect to an external payment gateway in the same tab or a newly opened tab.
 * @returns The page that landed on the payment provider URL.
 */
async function waitForPaymentGatewayRedirect(
  page: Page,
  context: BrowserContext,
  timeout: number,
): Promise<Page> {
  const sameTabRedirect = page
    .waitForURL(isExternalPaymentGatewayUrl, { timeout })
    .then(() => page);

  const newTabRedirect = context.waitForEvent('page', { timeout }).then(async (newPage) => {
    await newPage.waitForLoadState('domcontentloaded');
    await newPage.waitForURL(isExternalPaymentGatewayUrl, { timeout });
    return newPage;
  });

  return Promise.race([sameTabRedirect, newTabRedirect]);
}

test.describe('Personal VPN Purchase E2E Matrix', () => {
  test.describe.configure({ timeout: 90_000 });
  test.use({ viewport: { width: 1920, height: 1080 } });

  for (const { plan, method } of checkoutMatrix) {
    test(`@e2e @purchase Should redirect to payment gateway | plan: ${plan.name} | method: ${method.name}`, async ({
      personalVpnPage,
      page,
      context,
    }) => {
      test.info().annotations.push({
        type: 'Test Type',
        description: 'E2E Purchase Flow',
      });

      const email = generateTestEmail();

      await test.step('Open Personal VPN landing page', async () => {
        await personalVpnPage.open();
      });

      await test.step(`Select "${plan.name}" plan`, async () => {
        await personalVpnPage.selectPlan(plan.name);
        await expect(personalVpnPage.planOption(plan.name)).toBeChecked();
      });

      await test.step('Submit step 1 and open payment method selection', async () => {
        await personalVpnPage.emailInput.fill(email);
        await personalVpnPage.confirmPlanButton.click();
        await expect(page).toHaveURL(/\/payment\//);
        await expect(page.getByRole('heading', { name: 'Choose payment method' })).toBeVisible();
      });

      await test.step(`Select "${method.name}" payment method`, async () => {
        await personalVpnPage.selectPaymentMethod(method.name);
        await expect(personalVpnPage.paymentMethodOption(method.name)).toBeChecked();
      });

      const gatewayPage = await test.step('Proceed to external payment gateway', async () => {
        const [redirectedPage] = await Promise.all([
          waitForPaymentGatewayRedirect(page, context, GATEWAY_REDIRECT_TIMEOUT_MS),
          personalVpnPage.proceedToPayment(),
        ]);
        return redirectedPage;
      });

      await test.step('Verify payment gateway URL', async () => {
        await expect(gatewayPage).toHaveURL(isExternalPaymentGatewayUrl, {
          timeout: GATEWAY_REDIRECT_TIMEOUT_MS,
        });
        await expect(gatewayPage).toHaveURL(method.expectedUrlPattern, {
          timeout: GATEWAY_REDIRECT_TIMEOUT_MS,
        });
      });
    });
  }
});
