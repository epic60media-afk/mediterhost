import localFont from "next/font/local";

// Self-hosted fonts (SIL Open Font License), loaded from the installed
// font packages and served by the app itself. No remote font services.
export const display = localFont({
  src: [
    { path: "../../node_modules/@fontsource/montserrat/files/montserrat-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--rdc-font-display",
  display: "swap",
});

export const body = localFont({
  src: [
    { path: "../../node_modules/@fontsource/nunito/files/nunito-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/nunito/files/nunito-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../node_modules/@fontsource/nunito/files/nunito-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../node_modules/@fontsource/nunito/files/nunito-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--rdc-font-body",
  display: "swap",
});
