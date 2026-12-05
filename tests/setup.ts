import "./preload-zstd.cjs";
import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
  }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  redirect: (url: string) => {
    const error = new Error(`NEXT_REDIRECT;replace;${url};307;`);
    (error as { digest?: string }).digest = `NEXT_REDIRECT;replace;${url};307;`;
    throw error;
  },
  notFound: () => {
    const error = new Error("NEXT_NOT_FOUND");
    (error as { digest?: string }).digest = "NEXT_NOT_FOUND";
    throw error;
  },
}));

// Mock next-intl
vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      title: "Portal Sign In",
      subtitle: "Access your role-based HealthDastaan workspace",
      emailLabel: "Email Address",
      emailPlaceholder: "name@healthdastaan.com",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      submitButton: "Sign In",
      signingIn: "Verifying...",
      notice: "Initial setup shell.",
      devMockTitle: "Developer Fast-Track Roles",
      devMockSubtitle: "Select a role to store in mock_role cookie",
      devMockClear: "Clear Role Cookie",
    };
    return translations[key] || key;
  },
  NextIntlClientProvider: ({ children }: { children: React.ReactNode }) => children,
}));
