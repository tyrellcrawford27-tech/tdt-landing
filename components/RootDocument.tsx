import type { CSSProperties } from "react";
import { Analytics } from "@vercel/analytics/next";

/**
 * The <html>/<body> both root layouts render (app/(site) and app/(apply)).
 *
 * iOS 26 Safari ignores theme-color and tints its status bar and floating
 * bottom bar from the html/body background, and it can keep an old colour
 * across a client-side route change. So each page family has ONE fixed
 * --chrome-bg, set here on <html> in the server HTML (before first paint) and
 * never changed on scroll or after load. The two families are separate root
 * layouts, so moving between home and /apply is always a full page load.
 * See CONTRIBUTING-SAFARI.md.
 */
export default function RootDocument({ chromeBg, children }: { chromeBg: string; children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" style={{ "--chrome-bg": chromeBg, backgroundColor: chromeBg } as CSSProperties}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" rel="stylesheet" />
        {/* No image preloads here. This wraps every route, so anything
            preloaded from it downloads on /apply, /privacy and /terms as
            well — pages that render no images at all. The landing page's own
            preloads live in app/(site)/page.tsx instead. */}
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
