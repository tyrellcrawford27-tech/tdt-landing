import type { Metadata, Viewport } from "next";
import RootDocument from "@/components/RootDocument";
import "../globals.css";

export const metadata: Metadata = {
  title: "Think Different Training",
  description:
    "12 weeks of Coach Jaiden Francis breaking down your game and building personalised drills around what you need to improve.",
};

// The apply flow: cream (--surface-light in globals.css) end to end.
const CHROME_BG = "#FBF6F2";
export const viewport: Viewport = {
  themeColor: CHROME_BG,
  viewportFit: "cover",
};

export default function ApplyRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument chromeBg={CHROME_BG}>{children}</RootDocument>;
}
