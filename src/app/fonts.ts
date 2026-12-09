import localFont from "next/font/local";

/**
 * Skriftene i appen (Story 7.3, DESIGN.md): Young Serif for oppskriftsnavn og overskrifter, Inter
 * for resten. Filene ligger i `src/fonts`, så bygget trenger ikke nett. Next lager CSS-variablene
 * `--font-young-serif` og `--font-inter` på `<html>`; `tokens.css` bruker dem i `--font-serif` og
 * `--font-sans`.
 */
export const youngSerif = localFont({
  src: "../fonts/young-serif-latin-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-young-serif",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const inter = localFont({
  src: "../fonts/inter-latin-variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
});
