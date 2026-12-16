import "~/styles/globals.css";
import "~/styles/lab.css";
import "~/styles/landing-v2.css";
import "~/styles/ink.css";
import "~/styles/rb/tokens.css";
import "~/styles/rb/base.css";
import "~/styles/rb/motion.css";
import "~/styles/rb/shell.css";
import "~/styles/rb/home.css";
import "~/styles/rb/comics.css";
import "~/styles/rb/reader.css";
import "~/styles/rb/editorial.css";
import "~/styles/rb/transitions.css";
import Script from "next/script";

import { type Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { rbFontVariables } from "~/lib/fonts";
import { ThemeProvider } from "~/hooks/useTheme";
import { getCatalogue } from "~/lib/catalogue";
import RbShell from "~/components/rb/rb-shell";

export const metadata: Metadata = {
  title: {
    default: "Royal Bird Studios",
    template: "%s | Royal Bird Studios",
  },
  description:
    "Royal Bird Studios is a comics and animation studio in Abuja, Nigeria. Home of the comics Breach and Swapped.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

/**
 * The shell layout. The masthead needs a small serialisable snapshot of the
 * latest release (§7.1); everything else is passed straight through.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const catalogue = await getCatalogue();
  const latest = catalogue.latestIssue;
  const latestRelease = latest
    ? {
        href: `/comics/${latest.slug}`,
        label: `${latest.seriesTitle} ${latest.noLabel}`,
        seriesTitle: latest.seriesTitle,
        coverImage: latest.coverImage,
      }
    : null;

  return (
    <html lang="en" className={rbFontVariables} suppressHydrationWarning>
      <head>
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {/* The toaster renders outside `.rb`, so the tokens do not apply —
              use literal Night values (§7.20). */}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "#141210",
                color: "#ede7da",
                fontFamily: "var(--font-public-sans), system-ui, sans-serif",
                fontSize: "15px",
                borderRadius: "0",
                padding: "12px 16px",
              },
            }}
          />
          <RbShell latestRelease={latestRelease}>{children}</RbShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
