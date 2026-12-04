import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import "@/layout/layout.css";
import { I18nProvider } from "@/i18n/I18nProvider";
import { AppShell } from "@/layout/AppShell";
import { ShellProvider } from "@/layout/ShellProvider";
import { DEFAULT_FONT } from "@/layout/fonts";
import { DEFAULT_STYLE } from "@/layout/styles";
import { ThemeProvider } from "@/layout/theme/ThemeProvider";
import { project } from "@/project";

const sans = Geist({ variable: "--font-sans", subsets: ["latin", "cyrillic"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin", "cyrillic"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin", "cyrillic"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Web App Template",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  ...project.metadata,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-style={DEFAULT_STYLE} data-font={DEFAULT_FONT} className={`${sans.variable} ${mono.variable} ${serif.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <I18nProvider>
            <ShellProvider>
              <AppShell>{children}</AppShell>
            </ShellProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
