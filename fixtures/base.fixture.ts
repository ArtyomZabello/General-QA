import { test as base } from '@playwright/test';
import { BasePage } from '../pages/base.page';

/**
 * Extend this interface when adding new Page Object classes.
 * Each property maps to a fixture that initializes the corresponding POM.
 */
type PageFixtures = {
  basePage: BasePage;
};

/**
 * Example POM wrapper. Replace with concrete page classes as they are implemented.
 */
class ExamplePage extends BasePage {
  // Add page-specific locators and methods here.
}

export const test = base.extend<PageFixtures>({
  basePage: async ({ page }, use) => {
    const basePage = new ExamplePage(page);
    await use(basePage);
  },
});

export { expect } from '@playwright/test';
