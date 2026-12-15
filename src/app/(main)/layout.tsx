import "~/styles/globals.css";
import "~/styles/lab.css";
import "~/styles/landing-v2.css";
import "~/styles/ink.css";
import "~/styles/rb/tokens.css";
import "~/styles/rb/base.css";
import "~/styles/rb/shell.css";
import "~/styles/rb/home.css";
import "~/styles/rb/comics.css";
import "~/styles/rb/reader.css";
import "~/styles/rb/editorial.css";
import Script from "next/script";

import { type Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { rbFontVariables } from "~/lib/fonts";
import { ThemeProvider } from "~/hooks/useTheme";
import RbShell from "~/components/rb/rb-shell";

export const metadata: Metadata = {
  title: {
    default: "Royal Bird Studios",
    template: "%s | Royal Bird Studios",
  },
  description:
    "African-inspired comics, graphic novels and stories from Royal Bird Studios.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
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
          <Toaster position="top-right" />
          <RbShell>{children}</RbShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
