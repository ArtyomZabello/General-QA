import { test as base } from '@playwright/test';

import { PersonalVpnPage } from '@pages/PersonalVpnPage';

type AppFixtures = {
  /** Page Object for the Personal VPN purchase flow. */
  personalVpnPage: PersonalVpnPage;
};

export const test = base.extend<AppFixtures>({
  personalVpnPage: async ({ page }, use) => {
    await use(new PersonalVpnPage(page));
  },
});

export { expect } from '@playwright/test';
