import { test, expect } from "@playwright/test";

test.describe("HealthDastaan Platform Smoke Tests", () => {
  test("1. Home page loads with branding and public navigation", async ({ page }) => {
    await page.goto("/");

    // Verify brand presence
    await expect(page.getByText("HealthDastaan").first()).toBeVisible();

    await expect(page.getByRole("link", { name: /^Home$/i }).first()).toBeVisible();
    await expect(
      page.getByRole("link", { name: /For care teams/i }).first()
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Mobile app/i }).first()).toBeVisible();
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
    await expect(page.getByRole("link", { name: /Forgot password/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Register as a practitioner/i })
    ).toBeVisible();
  });

  test("3. account creation and password recovery pages render", async ({ page }) => {
    await page.goto("/doctor/signup");
    await expect(
      page.getByRole("heading", { name: /Join as a practitioner/i })
    ).toBeVisible();
    await expect(page.locator("#signup-fullName")).toBeVisible();

    await page.goto("/forgot-password");
    await expect(
      page.getByRole("heading", { name: /Forgot your password/i })
    ).toBeVisible();
    await expect(page.locator("#forgot-email")).toBeVisible();
  });

  test("4. /doctor route redirects to /unauthorized without a live session", async ({
    page,
    context,
  }) => {
    await context.clearCookies();

    await page.goto("/doctor");

    // Must be redirected to /unauthorized
    await expect(page).toHaveURL(/\/unauthorized/);
    await expect(page.getByText(/403 - Unauthorized Access/i)).toBeVisible();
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
    await expect(
      page.getByText("آپ کا مربوط ہیلتھ ریکارڈ، ہر وقت، ہر جگہ")
    ).toBeVisible();
  });
});
