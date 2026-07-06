# Personal VPN E2E (EN)

End-to-end test framework for the **Personal VPN** purchase flow on [personal.freevpnplanet.com](https://personal.freevpnplanet.com/).

Built with **Playwright**, **TypeScript**, **Page Object Model**, and **data-driven testing**.

## Quick start

```bash
npm install
npx playwright install chromium
npx playwright test
npx playwright show-report
```

## Project structure

```
├── data/           # Test data (plans, payment methods, typed fixtures)
├── fixtures/       # Custom Playwright fixtures
├── pages/          # Page Object Model classes
├── tests/          # E2E test specs
├── playwright.config.ts
└── tsconfig.json
```

## Requirements

- Node.js 18+
- npm 9+

## Installation

```bash
npm install
npx playwright install chromium
```

Or use the npm shortcut:

```bash
npm run install:browsers
```

## Running tests

### Headless (CI / default)

```bash
npx playwright test
```

Equivalent npm script:

```bash
npm test
```

### Headed (visible browser)

```bash
npm run test:headed
```

### Interactive UI mode

```bash
npm run test:ui
```

### Debug mode

```bash
npm run test:debug
```

### Run a specific file

```bash
npx playwright test tests/personal-vpn.spec.ts
```

## HTML report

After a test run, open the Playwright HTML report:

```bash
npx playwright show-report
```

Equivalent npm script:

```bash
npm run report
```

## Code quality

```bash
# Lint
npm run lint

# Auto-fix lint issues
npm run lint:fix

# Format
npm run format

# Check formatting without writing
npm run format:check
```

## Configuration highlights

| Setting          | Value               | Reason                                |
| ---------------- | ------------------- | ------------------------------------- |
| `workers`        | `1`                 | Avoid WAF / rate-limit triggers       |
| `timeout`        | `60s`               | Payment gateway redirects can be slow |
| `expect.timeout` | `15s`               | Stable assertions without hard waits  |
| `retries`        | `2` in CI           | Flaky network recovery in pipelines   |
| `trace`          | `retain-on-failure` | Debug failed runs from HTML report    |

## Writing tests

Import `test` and `expect` from fixtures (not directly from `@playwright/test`):

```typescript
import { test, expect } from '@fixtures/base';

test('example', async ({ personalVpnPage, page }) => {
  await personalVpnPage.open();
  await expect(page).toHaveURL(/personal\.freevpnplanet\.com/);
});
```
