# 🛡️ Personal VPN E2E Automation Framework

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-45ba63?style=for-the-badge&logo=playwright&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint_9-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)

> **📊 [View Latest Playwright HTML Report](https://artyomzabello.github.io/General-QA/)**
>
> The HTML report is **automatically generated and deployed to GitHub Pages upon every successful push to the `main` branch** via the `deploy-reports` job in the pipeline. No manual steps required — open the link to inspect traces, screenshots, and nested test steps from the latest green build.

---

## About the Project

This repository contains a **QA Engineer take-home assignment** — a production-grade **Playwright + TypeScript** E2E framework that validates the **Personal VPN (EN) purchase flow** on [personal.freevpnplanet.com](https://personal.freevpnplanet.com/).

The test suite covers the full checkout journey defined in the specification:

1. **Select a subscription plan** — monthly or yearly tariff
2. **Choose a payment method** — Credit Card or Cryptocurrency
3. **Assert redirect to an external payment gateway** — Stripe (`checkout.stripe.com`) or Crypto providers (`cryptomus.com`, `nowpayments.io`, `heleket.com`)

Redirect interception handles both **same-tab navigation** and **new-tab popups**, ensuring stable assertions regardless of how the gateway opens.

---

## Key Features

|                                        |                                                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 🏗️ **Page Object Model (POM)**         | Locators and user actions encapsulated in `PersonalVpnPage` with nested `test.step()` for rich HTML reports and traces    |
| 🔌 **Custom Fixtures**                 | Typed Playwright fixtures (`personalVpnPage`) injected via `fixtures/base.ts` — zero boilerplate in specs                 |
| 📊 **Data-Driven Testing (DDT)**       | 2×2 checkout matrix (`1 month` / `1 year` × `Credit Card` / `Cryptocurrency`) driven by typed data in `data/test-data.ts` |
| 🏷️ **Test Metadata**                   | `@e2e` and `@purchase` tags plus `test.info().annotations` for filtering and reporting                                    |
| 🔒 **Shift-Left Security / DevSecOps** | **TruffleHog** secret scanning and **SCA** (`npm audit --audit-level=high`) run in CI _before_ tests execute              |
| 📐 **Strict TypeScript**               | `strict: true`, explicit domain types (`PlanName`, `PaymentMethodName`), zero `any`                                       |
| 🧹 **ESLint 9 (flat config)**          | `eslint.config.mjs` with `typescript-eslint` and `eslint-plugin-playwright` rules                                         |
| ✨ **Prettier**                        | Consistent formatting enforced locally and in CI via `format:check`                                                       |

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18`
- **npm** `>= 9`

### Installation

```bash
npm ci
npx playwright install --with-deps chromium
```

### Run Tests

**Headless (default / CI):**

```bash
npx playwright test
```

**Interactive UI mode:**

```bash
npx playwright test --ui
```

**Filter by tag:**

```bash
npx playwright test --grep @purchase
```

### View Report Locally

After a local run:

```bash
npx playwright show-report
```

### Code Quality

```bash
npm run lint          # ESLint
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier write
npm run format:check  # Prettier check (used in CI)
npx tsc --noEmit      # TypeScript type check (used in CI)
```

---

## Quality Gates / Definition of Done (DoD)

All quality gates must pass before the project is considered merge-ready:

| Gate       | Command                | Status        |
| ---------- | ---------------------- | ------------- |
| ESLint     | `npm run lint`         | ✅ PASS       |
| Prettier   | `npm run format:check` | ✅ PASS       |
| TypeScript | `npx tsc --noEmit`     | ✅ PASS       |
| E2E Tests  | `npx playwright test`  | ✅ PASS (4/4) |

---

## CI/CD Pipeline

Every `push` and `pull_request` to `main` triggers `.github/workflows/playwright.yml`:

```
┌─────────────────┐     ┌─────────────────┐
│  lint-and-format │     │  security-scan   │
│  ESLint + Prettier│     │  npm audit (SCA) │
│  + tsc --noEmit   │     │  TruffleHog      │
└────────┬────────┘     └────────┬─────────┘
         └──────────┬───────────┘
                    ▼
         ┌─────────────────────┐
         │   playwright-tests   │
         │   4 E2E scenarios      │
         │   + report artifact    │
         └──────────┬────────────┘
                    ▼  (main only)
         ┌─────────────────────┐
         │   deploy-reports       │
         │   → GitHub Pages 🚀    │
         └─────────────────────┘
```

---

## Project Structure

```
General-QA/
│
├── .github/
│   └── workflows/
│       └── playwright.yml      # CI/CD: lint, security, tests, Pages deploy
│
├── data/
│   └── test-data.ts            # Plans, payment methods, URL patterns (typed DDT source)
│
├── fixtures/
│   └── base.ts                 # Custom Playwright fixtures (personalVpnPage)
│
├── pages/
│   ├── base.page.ts            # Abstract base Page Object
│   └── PersonalVpnPage.ts      # Checkout flow: plan → payment → redirect
│
├── tests/
│   └── personal-vpn.spec.ts    # DDT matrix specs (@e2e @purchase)
│
├── playwright.config.ts        # Runner config (baseURL, workers, retries, trace)
├── tsconfig.json               # TypeScript strict + path aliases
└── eslint.config.mjs           # ESLint 9 flat config
```

---

## Writing Tests

Import `test` and `expect` from fixtures — **not** directly from `@playwright/test`:

```typescript
import { test, expect } from '@fixtures/base';

test('@e2e example', async ({ personalVpnPage, page }) => {
  await personalVpnPage.open();
  await expect(page).toHaveURL(/personal\.freevpnplanet\.com/);
});
```

---

## Configuration Highlights

| Setting          | Value               | Reason                                             |
| ---------------- | ------------------- | -------------------------------------------------- |
| `workers`        | `1`                 | Avoid WAF / rate-limit triggers on the target site |
| `timeout`        | `60s`               | Payment gateway redirects can be slow              |
| `expect.timeout` | `15s`               | Stable assertions without hard waits               |
| `retries`        | `2` in CI           | Flaky network recovery in pipelines                |
| `trace`          | `retain-on-failure` | Debug failed runs from the HTML report             |

---

<p align="center">
  Built with ❤️ as a QA Engineer portfolio project
</p>
