/**
 * HeroUI v3 + Fumadocs Theme Generator
 *
 * Usage: node scripts/generate-theme.js > src/app/global.css
 *
 * Edit the palette objects below to customize colors.
 * The hue value (__HUE__) is substituted automatically.
 * References starting with "--" are resolved to var() lookups.
 */

const HUE = 230; // blue hue

const light = {
  "--background":          "oklch(0.985 0.002 __HUE__)",
  "--foreground":          "oklch(0.25 0.04 __HUE__)",
  "--surface":             "oklch(0.99 0.002 __HUE__)",
  "--surface-secondary":   "oklch(0.97 0.005 __HUE__)",
  "--surface-tertiary":    "oklch(0.95 0.008 __HUE__)",
  "--overlay":             "oklch(0.99 0.002 __HUE__)",
  "--default":             "oklch(0.96 0.005 __HUE__)",
  "--default-foreground":  "oklch(0.25 0.04 __HUE__)",
  "--accent":              "oklch(0.6 0.2 __HUE__)",
  "--accent-foreground":   "oklch(0.998 0.003 __HUE__)",
  "--success":             "oklch(0.7329 0.1935 150.81)",
  "--success-foreground":  "--foreground",
  "--warning":             "oklch(0.7819 0.1585 72.33)",
  "--warning-foreground":  "--foreground",
  "--danger":              "oklch(0.6532 0.2328 25.74)",
  "--danger-foreground":   "oklch(0.998 0.003 __HUE__)",
  "--info":                "oklch(0.65 0.18 240)",
  "--info-foreground":     "--foreground",
  "--muted":               "oklch(0.55 0.02 __HUE__)",
  "--border":              "oklch(0.92 0.008 __HUE__)",
  "--separator":           "oklch(0.93 0.006 __HUE__)",
  "--focus":               "--accent",
  "--link":                "--foreground",
  "--backdrop":            "rgba(0, 0, 0, 0.5)",
  "--field-background":    "oklch(0.99 0.002 __HUE__)",
  "--field-foreground":    "oklch(0.21 0.006 __HUE__)",
  "--field-placeholder":   "--muted",
  "--field-border":        "transparent",
  "--segment":             "oklch(0.99 0.002 __HUE__)",
  "--segment-foreground":  "oklch(0.25 0.04 __HUE__)",
  "--surface-shadow":      "0 2px 4px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06), 0 0 1px 0 rgba(0,0,0,0.06)",
  "--overlay-shadow":      "0 2px 8px 0 rgba(0,0,0,0.06), 0 -6px 12px 0 rgba(0,0,0,0.03), 0 14px 28px 0 rgba(0,0,0,0.08)",
  "--field-shadow":        "0 2px 4px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06), 0 0 1px 0 rgba(0,0,0,0.06)",
};

const dark = {
  "--background":          "oklch(0.13 0.02 __HUE__)",
  "--foreground":          "oklch(0.98 0.003 __HUE__)",
  "--surface":             "oklch(0.18 0.028 __HUE__)",
  "--surface-secondary":   "oklch(0.17 0.025 __HUE__)",
  "--surface-tertiary":    "oklch(0.22 0.028 __HUE__)",
  "--overlay":             "oklch(0.18 0.028 __HUE__)",
  "--default":             "oklch(0.22 0.028 __HUE__)",
  "--default-foreground":  "oklch(0.98 0.003 __HUE__)",
  "--accent":              "oklch(0.72 0.21 __HUE__)",
  "--accent-foreground":   "oklch(0.13 0.02 __HUE__)",
  "--success":             "oklch(0.7329 0.1935 150.81)",
  "--success-foreground":  "oklch(0.98 0.003 __HUE__)",
  "--warning":             "oklch(0.8203 0.1388 76.34)",
  "--warning-foreground":  "oklch(0.21 0.006 __HUE__)",
  "--danger":              "oklch(0.594 0.1967 24.63)",
  "--danger-foreground":   "oklch(0.98 0.003 __HUE__)",
  "--info":                "oklch(0.7 0.16 245)",
  "--info-foreground":     "oklch(0.98 0.003 __HUE__)",
  "--muted":               "oklch(0.55 0.03 __HUE__)",
  "--border":              "oklch(0.25 0.028 __HUE__)",
  "--separator":           "oklch(0.23 0.026 __HUE__)",
  "--focus":               "--accent",
  "--link":                "--foreground",
  "--backdrop":            "rgba(0, 0, 0, 0.6)",
  "--field-background":    "--surface",
  "--field-foreground":    "--foreground",
  "--field-placeholder":   "--muted",
  "--field-border":        "transparent",
  "--segment":             "oklch(0.28 0.03 __HUE__)",
  "--segment-foreground":  "--foreground",
  "--surface-shadow":      "0 0 0 0 transparent inset",
  "--overlay-shadow":      "0 0 1px 0 rgba(255,255,255,0.3) inset",
  "--field-shadow":        "0 0 0 0 transparent inset",
};

function resolve(vars) {
  const out = {};
  for (const [k, raw] of Object.entries(vars)) {
    let v = typeof raw === "string" ? raw.replace(/__HUE__/g, HUE) : raw;
    if (typeof v === "string" && v.startsWith("--") && !out[k.replace("--", "")]) {
      v = `var(${v})`;
    }
    out[k.replace("--", "")] = v;
  }
  return out;
}

function block(selectors, colorScheme, vars) {
  const entries = Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`).join("\n");
  return `${selectors} {\n  color-scheme: ${colorScheme};\n\n${entries}\n}`;
}

const lightResolved = resolve(light);
const darkResolved = resolve(dark);

const fdMappings = [
  ["fd-background", "background"],
  ["fd-foreground", "foreground"],
  ["fd-primary", "accent"],
  ["fd-primary-foreground", "accent-foreground"],
  ["fd-accent", "surface-secondary"],
  ["fd-accent-foreground", "surface-secondary-foreground"],
  ["fd-muted", "surface-tertiary"],
  ["fd-muted-foreground", "surface-tertiary-foreground"],
  ["fd-card", "surface"],
  ["fd-card-foreground", "surface-foreground"],
  ["fd-border", "separator"],
  ["fd-secondary", "surface-secondary"],
  ["fd-secondary-foreground", "surface-secondary-foreground"],
  ["fd-popover", "overlay"],
  ["fd-popover-foreground", "overlay-foreground"],
  ["fd-ring", "focus"],
  ["fd-success", "success"],
  ["fd-warning", "warning"],
  ["fd-error", "danger"],
  ["fd-info", "info"],
];

const fdLines = fdMappings.map(([f, s]) => `  --${f}: var(--${s});`).join("\n");

const tailwindColors = [
  "info", "info-foreground",
  ...fdMappings.map(([f]) => f),
];
const twLines = tailwindColors.map(n => `  --color-${n}: var(--${n});`).join("\n");

console.log(`@import "tailwindcss";
@import "@heroui/styles";
@import 'fumadocs-ui/css/neutral.css';
@import 'fumadocs-ui/css/preset.css';

/* ── HeroUI v3 Custom Theme Overrides ──────────────────── */
/* Generated by scripts/generate-theme.js */

/* ── Light Mode ── */
${block(":root,\n.light,\n.default,\n[data-theme=\"light\"],\n[data-theme=\"default\"]", "light", lightResolved)}

/* ── Dark Mode ── */
${block(".dark,\n[data-theme=\"dark\"]", "dark", darkResolved)}

/* ── Fumadocs Aliases ── */
:root, .light, .dark {
${fdLines}
}

/* ── Tailwind v4 @theme Registration ── */
@theme {
${twLines}
}

html {
  scrollbar-gutter: stable;
}

html > body[data-scroll-locked] {
  margin-right: 0px !important;
  --removed-body-scroll-bar-size: 0px !important;
}
`);
