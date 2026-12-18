import type { Metadata, Viewport } from "next";
import RootDocument from "@/components/RootDocument";
import "../globals.css";

export const metadata: Metadata = {
  title: "Think Different Training",
  description:
    "12 weeks of Coach Jaiden Francis breaking down your game and building personalised drills around what you need to improve.",
};

// Home, privacy and terms: black. viewport-fit=cover renders edge to edge;
// fixed elements pad by env(safe-area-inset-*) where they touch the edges.
const CHROME_BG = "#000000";
export const viewport: Viewport = {
  themeColor: CHROME_BG,
  viewportFit: "cover",
};

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument chromeBg={CHROME_BG}>{children}</RootDocument>;
}
