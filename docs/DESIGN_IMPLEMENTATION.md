> Status: Current | Last updated: 2026-12-06

# Web design implementation

Clinical Vitality uses cool blue surfaces, navy primary actions, teal and aqua accents, and emerald clinical emphasis. [Global CSS](../src/app/globals.css) defines the full palette and component utilities.

| Token            | Light                  | Dark override |
| ---------------- | ---------------------- | ------------- |
| Surface          | `#f7f9ff`              | `#0b131e`     |
| Lowest container | `#ffffff`              | `#0e1724`     |
| Container        | `#e4effd`              | `#162436`     |
| Card             | `#ffffff`              | `#111c2a`     |
| Card border      | `rgba(11,60,120,0.08)` | `#1e3046`     |
| Text             | `#121d27`              | `#f1f5f9`     |
| Secondary text   | `#434750`              | `#cbd5e1`     |

Brand values include primary `#002654`, primary alternate `#0b3c78`, teal `#006b5f`, cyan `#00a896`, aqua `#00b4d8`, glow `#0ed2b0`, tertiary `#002e1c`, emerald `#00875a`, leaf `#10b981`, and error `#ba1a1a`. Gradients combine blue, cyan and emerald. The three shadow levels, focus ring and reduced-motion styles live in global CSS.

Plus Jakarta Sans loads at weights 400–800 with `next/font`, with system fallback. CSS sets 48/56 px display, 32/40 and 22/30 px headlines, and 12/16 and 11/14 px labels. Tailwind utilities set responsive spacing at the component level. Portal dashboards use `gap-4` for grids and `space-y-7` between sections. Shared UI includes buttons, status badges, cards and alerts, with Lucide React icons. Before S2-4, buttons defaulted to a 40 px height, 16 px horizontal padding and a rounded-xl shape. The 32 px and 48 px variants use rounded-lg and rounded-2xl. S2-4 maps button variants to semantic colors in each mode. Tracking, cleared and urgent badges use teal, emerald and red colors with dark-mode overrides, full rounding, and px-3 / py-0.5 padding. [ThemeToggle](../src/components/layout/ThemeToggle.tsx) switches the root `.dark` class and stores the preference under `healthdastaan-theme`, defaulting to light. The [original theme notes](archive/theme.md) retain the historical design specification.

## S2-4 token and component changes

The shared design-token inputs live in src/styles/tokens.css. globals.css maps semantic colors, field radii, touch targets and type sizes through Tailwind 4. Shared onboarding components include a password visibility toggle, numeric OTP autofill, upload controls, domain-based status chips and confirm dialogs. The shared alert provider continues to announce notifications. English and Urdu API messages are keyed by backend error code.
