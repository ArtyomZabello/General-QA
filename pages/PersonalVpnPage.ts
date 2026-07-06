import { test, type Locator, type Page } from '@playwright/test';

import {
  getPaymentMethodByName,
  getPlanByName,
  type PaymentMethodName,
  type PlanName,
} from '@data/test-data';
import { BasePage } from '@pages/base.page';

/**
 * Page Object for the Personal VPN purchase flow on personal.freevpnplanet.com.
 *
 * Encapsulates locators and user actions for the two-step checkout:
 * plan selection (step 1) and payment method selection (step 2).
 *
 * @example
 * ```typescript
 * await personalVpnPage.open();
 * await personalVpnPage.selectPlan('1 month');
 * await personalVpnPage.emailInput.fill('user@example.com');
 * await personalVpnPage.confirmPlanButton.click();
 * ```
 */
export class PersonalVpnPage extends BasePage {
  /** Root container of the `personal_payment_gateway` form. */
  readonly paymentForm: Locator;

  /** Step 1 submit button that confirms the selected plan and opens the payment step. */
  readonly confirmPlanButton: Locator;

  /** Step 2 submit button that redirects to the external payment provider. */
  readonly proceedToPaymentButton: Locator;

  /** Email field required before leaving step 1. */
  readonly emailInput: Locator;

  /**
   * Creates a new Personal VPN page object bound to the given Playwright page.
   *
   * @param page - Active browser tab used for navigation and interactions.
   */
  constructor(page: Page) {
    super(page);
    this.paymentForm = page.locator('#PPG');
    this.confirmPlanButton = this.paymentForm.locator('button[type="submit"][data-step="1"]');
    this.proceedToPaymentButton = this.paymentForm.locator('button[type="submit"][data-step="2"]');
    this.emailInput = this.paymentForm.locator('input[name="email"]');
  }

  /**
   * Navigates to the Personal VPN landing page and waits for the payment form.
   *
   * @returns Resolves when the `#PPG` form is visible and ready for interaction.
   */
  async open(): Promise<void> {
    await test.step('Open Personal VPN landing page', async () => {
      await this.page.goto('/');
      await this.paymentForm.waitFor({ state: 'visible' });
    });
  }

  /**
   * Returns a locator for the plan radio input matching the given display name.
   *
   * @param planName - Visible plan label, e.g. `"1 month"` or `"1 year"`.
   * @returns Locator for the matching `offer_id` radio input inside `#PPG`.
   */
  planOption(planName: PlanName): Locator {
    const { offerValue } = getPlanByName(planName);
    return this.paymentForm.locator(`input[name="offer_id"][value="${offerValue}"]`);
  }

  /**
   * Returns a locator for the payment gateway radio input matching the given display name.
   *
   * @param methodName - Visible gateway label, e.g. `"Credit Card"` or `"Cryptocurrency"`.
   * @returns Locator for the matching `gateway` radio input inside `#PPG`.
   */
  paymentMethodOption(methodName: PaymentMethodName): Locator {
    const { gatewayValue } = getPaymentMethodByName(methodName);
    return this.paymentForm.locator(`input[name="gateway"][value="${gatewayValue}"]`);
  }

  /**
   * Selects a subscription plan on step 1.
   *
   * Uses a DOM click because plan radios can sit outside the visible viewport.
   *
   * @param planName - Visible plan label, e.g. `"1 month"`.
   * @returns Resolves when the target radio input has been clicked.
   */
  async selectPlan(planName: PlanName): Promise<void> {
    await test.step(`Select "${planName}" plan`, async () => {
      const { offerValue } = getPlanByName(planName);
      await this.selectRadioInput('offer_id', offerValue);
    });
  }

  /**
   * Selects a payment method on step 2.
   *
   * @param methodName - Visible gateway label, e.g. `"Cryptocurrency"`.
   * @returns Resolves when the target gateway radio input has been clicked.
   */
  async selectPaymentMethod(methodName: PaymentMethodName): Promise<void> {
    await test.step(`Select "${methodName}" payment method`, async () => {
      const { gatewayValue } = getPaymentMethodByName(methodName);
      await this.selectRadioInput('gateway', gatewayValue);
    });
  }

  /**
   * Submits step 2 and proceeds to the external payment provider.
   *
   * Accepts terms via DOM click because the native checkbox is visually hidden,
   * then triggers `form.requestSubmit()` to initiate the gateway redirect.
   *
   * @returns Resolves when the form submission has been dispatched.
   */
  async proceedToPayment(): Promise<void> {
    await test.step('Proceed to external payment provider', async () => {
      await this.paymentForm.evaluate(() => {
        const terms = document.querySelector('#qa-checkbox-terms') as HTMLInputElement | null;
        if (terms && !terms.checked) {
          terms.click();
        }

        const submitButton = document.querySelector(
          '#PPG button[type="submit"][data-step="2"]',
        ) as HTMLButtonElement | null;
        const form = document.getElementById('PPG') as HTMLFormElement | null;
        if (form && submitButton) {
          form.requestSubmit(submitButton);
        }
      });
    });
  }

  /**
   * Clicks a radio input inside the payment form.
   * DOM evaluate is used because some options sit outside the visible viewport.
   */
  private async selectRadioInput(inputName: string, value: string): Promise<void> {
    await this.paymentForm.evaluate(
      (root, { name, val }) => {
        const input = root.querySelector(
          `input[name="${name}"][value="${val}"]`,
        ) as HTMLInputElement | null;
        input?.click();
      },
      { name: inputName, val: value },
    );
  }
}
