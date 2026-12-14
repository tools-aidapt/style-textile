import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

/**
 * Kenafric design system, expressed as Tailwind utilities.
 *
 * The palette below carries literal hexes rather than var() so the
 * opacity modifiers (`bg-navy-500/10`) keep working — Tailwind can
 * only compute an alpha channel from a value it can parse. The same
 * values live as CSS custom properties in src/brand/tokens.css, which
 * remains the source of truth; these are the mirrors.
 */
export default {
  darkMode: ["class"],
  // Gate hover: behind @media (hover: hover) so a tap on a touch device does
  // not leave the hover wash stuck on the section it opened. This is the
  // default in Tailwind v4.
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },

        /* ---- Kenafric: navy leads, red is the accent ---- */
        navy: {
          50: "#EEF0F9",
          100: "#DDE1F2",
          200: "#BAC1E4",
          300: "#8F98CF",
          400: "#5A66B0",
          500: "#2B388A", // Kenafric navy
          600: "#25307A",
          700: "#1D2766",
          800: "#161E52",
          900: "#0F153B",
        },
        red: {
          50: "#FDECEC",
          100: "#FBD5D6",
          200: "#F6AAAC",
          300: "#F07C7F",
          400: "#EC5155",
          500: "#E9262A", // Kenafric red (logo)
          600: "#C81E22", // small red text, pressed buttons
          700: "#A1181B",
          800: "#7A1215",
          900: "#520C0E",
        },
        neutral: {
          0: "#FFFFFF",
          50: "#F0F2F5",
          100: "#E2E5E8",
          200: "#C9CED4",
          300: "#8A9099", // input borders and icons, 3.2:1
          500: "#6B717B", // lightest grey for text, 4.9:1
          600: "#595E66",
          700: "#36373B",
          800: "#141B24",
          900: "#0C121A", // body ink
        },

        /* ---- Status ---- */
        success: { DEFAULT: "#008558", surface: "#D8FFEF", text: "#006940" },
        warning: { DEFAULT: "#D98A1E", surface: "#FFF1D6", text: "#823C00" },
        error: { DEFAULT: "#B3261E", surface: "#FFE8DE", text: "#9C0800" },
        info: { DEFAULT: "#2B388A", surface: "#EEF0F9", text: "#1D2766" },
      },

      fontFamily: {
        /* Montserrat 700/800 for headings and big numbers, Inter for the
           rest. No serif and no monospace: codes, phones, money and dates
           are Inter with tabular figures. */
        display: ["var(--font-display)"],
        sans: ["var(--font-sans)"],
      },

      fontSize: {
        /* Kenafric scale. The legacy step names are kept and mapped onto
           it, in the same order, so a heading still outranks its section. */
        overline: ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.08em" }], // label 11
        caption: ["0.8125rem", { lineHeight: "1.125rem" }], // small 13
        "body-sm": ["0.875rem", { lineHeight: "1.375rem" }], // body 14
        body: ["1rem", { lineHeight: "1.5rem" }], // body-lg 16
        "body-lg": ["1.125rem", { lineHeight: "1.75rem" }],
        h6: ["1.0625rem", { lineHeight: "1.375rem", letterSpacing: "-0.006em" }], // h3 17
        h5: ["1.375rem", { lineHeight: "1.75rem", letterSpacing: "-0.01em" }], // h2 22
        h4: ["1.5rem", { lineHeight: "1.875rem", letterSpacing: "-0.01em" }], // stat 24
        h3: ["1.75rem", { lineHeight: "2.125rem", letterSpacing: "-0.012em" }], // h1 28
        h2: ["2.25rem", { lineHeight: "2.625rem", letterSpacing: "-0.014em" }],
        h1: ["2.75rem", { lineHeight: "3rem", letterSpacing: "-0.016em" }], // display 44
        display: ["2.75rem", { lineHeight: "3rem", letterSpacing: "-0.016em" }],
      },

      letterSpacing: {
        tighter: "-0.022em",
        tight: "-0.014em",
        snug: "-0.006em",
        plus: "0.008em",
        wide: "0.02em",
        wider: "0.14em",
      },

      borderRadius: {
        lg: "var(--radius)", // 12px — cards
        md: "calc(var(--radius) - 4px)", // 8px — buttons, inputs
        sm: "calc(var(--radius) - 8px)", // 4px
        xl: "16px", // modals, large surfaces
        "2xl": "24px", // hero panels
        pill: "999px", // chips, toggles, meters
        circle: "50%", // avatars, status dots
      },

      borderWidth: {
        hairline: "1px",
        thin: "1.5px",
        keyline: "3px", // reserved for the chevron mark
      },

      boxShadow: {
        /* Soft, tinted with ink — never black. */
        xs: "0 1px 2px rgba(12,18,26,0.06)",
        sm: "0 1px 2px rgba(12,18,26,0.06), 0 2px 6px rgba(12,18,26,0.06)",
        md: "0 2px 4px rgba(12,18,26,0.05), 0 6px 16px rgba(12,18,26,0.09)",
        lg: "0 4px 8px rgba(12,18,26,0.06), 0 16px 32px rgba(12,18,26,0.12)",
        xl: "0 8px 16px rgba(12,18,26,0.08), 0 28px 56px rgba(12,18,26,0.16)",
        brand: "0 8px 28px rgba(43,56,138,0.28)",
        cta: "0 6px 18px rgba(233,38,42,0.28)",
        inset: "inset 0 1px 2px rgba(12,18,26,0.08)",
      },

      transitionTimingFunction: {
        forward: "cubic-bezier(0.16, 0.8, 0.32, 1)",
        entrance: "cubic-bezier(0.22, 1, 0.36, 1)",
        exit: "cubic-bezier(0.4, 0, 1, 1)",
        chevron: "cubic-bezier(0.34, 1.2, 0.64, 1)",
        press: "cubic-bezier(0.33, 0, 0.67, 1)",
      },

      transitionDuration: {
        instant: "80ms",
        press: "90ms",
        fast: "140ms",
        base: "220ms",
        slow: "340ms",
        spring: "500ms",
      },

      spacing: {
        12: "3rem", // 48px — the Kenafric lg control height
        13: "3.25rem",
      },

      /* The design system's layer scale, from tokens/elevation.css. Sticky
         chrome sat at z-[100] while the shadcn overlays kept their stock
         z-50, so a dialog opened *underneath* the page header and its scrim
         stopped short of it. Named layers make that ordering impossible to
         get wrong again. */
      zIndex: {
        base: "0",
        raised: "10",
        sticky: "100",
        dropdown: "300",
        overlay: "400",
        modal: "500",
        popover: "600",
        toast: "700",
        max: "9999",
      },

      maxWidth: {
        measure: "66ch",
        "measure-wide": "78ch",
        /* The requisition column. Three fields across need more than the
           reading measure and less than the full 1200 container, which is
           what leaves it visibly centred inside the page. */
        form: "1088px",
        container: "1200px",
        "container-wide": "1400px",
      },

      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        /* Motion carries the eye forward — left to right, the
           reading and chevron direction. No infinite loops. */
        "rise-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-forward": {
          from: { opacity: "0", transform: "translateX(-10px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },

      animation: {
        "accordion-down": "accordion-down var(--dur-slow) var(--ease-spring)",
        "accordion-up": "accordion-up var(--dur-base) var(--ease-standard)",
        "rise-in": "rise-in 340ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-forward": "slide-forward 340ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
