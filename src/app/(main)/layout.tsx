import "~/styles/globals.css";
import "~/components/design-lab/lab.css";
import "~/components/design-lab/landing-v2.css";
import "~/styles/ink.css";
import Script from "next/script";

import { type Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { inkFontVariables } from "~/lib/fonts";
import { ThemeProvider } from "~/hooks/useTheme";
import InkShell from "~/components/ink/ink-shell";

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
    <html lang="en" className={inkFontVariables} suppressHydrationWarning>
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
          <InkShell>{children}</InkShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
