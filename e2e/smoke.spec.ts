import { test, expect } from "@playwright/test";

test.describe("HealthDastaan Platform Smoke Tests", () => {
  test("1. Home page loads with branding, hero, and login CTA", async ({ page }) => {
    await page.goto("/");

    // Verify brand presence
    await expect(page.getByText("HealthDastaan").first()).toBeVisible();

    // Verify Login Button on landing page
    const loginButton = page.locator("#landing-login-button");
    await expect(loginButton).toBeVisible();

    // Verify status link
    const statusLink = page.getByRole("link", { name: /System Status/i }).first();
    await expect(statusLink).toBeVisible();
  });

  test("2. /login route renders form shell with email, password, and submit button", async ({
    page,
  }) => {
    await page.goto("/login");

    // Verify form fields
    const emailInput = page.locator("#email");
    const passwordInput = page.locator("#password");
    const submitButton = page.locator("#login-submit-button");

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(submitButton).toBeVisible();
  });

  test("3. /doctor route redirects to /unauthorized when accessed without mock role", async ({
    page,
    context,
  }) => {
    // Ensure no mock_role cookie exists
    await context.clearCookies();

    await page.goto("/doctor");

    // Must be redirected to /unauthorized
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByText(/403 - Unauthorized Access/i)).toBeVisible();
  });

  test("4. /doctor renders portal layout when valid mock_role cookie is present", async ({
    page,
    context,
  }) => {
    // Set dev mock role cookie
    await context.addCookies([
      {
        name: "mock_role",
        value: "doctor",
        url: "http://127.0.0.1:3001",
      },
    ]);

    await page.goto("/doctor");

    // Must stay on /doctor and display clinical dashboard
    await expect(page).toHaveURL(/\/doctor/);
    await expect(page.getByText(/Doctor & Specialist Portal/i).first()).toBeVisible();
    await expect(page.getByText(/Clinician Dashboard/i).first()).toBeVisible();
  });

  test("5. Switching locale to Urdu flips the document direction to RTL", async ({
    page,
    context,
  }) => {
    // Set Urdu locale cookie
    await context.addCookies([
      {
        name: "NEXT_LOCALE",
        value: "ur",
        url: "http://127.0.0.1:3001",
      },
    ]);

    await page.goto("/");

    // Verify HTML dir attribute is rtl
    const html = page.locator("html");
    await expect(html).toHaveAttribute("dir", "rtl");

    // Verify Urdu text
    await expect(page.getByText("صحت داستان")).toBeVisible();
  });
});
