import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BioLink Studio — Build Your Link-in-Bio Page in Minutes",
  description:
    "Design a beautiful link-in-bio page: profile, links, themes and a live phone preview. Export it as a standalone HTML file or share it with one link. Free, no sign-up, 100% client-side.",
  keywords: [
    "link in bio",
    "link-in-bio builder",
    "bio link page",
    "linktree alternative",
    "personal links page",
    "social links page",
    "free bio link maker",
    "link page generator",
  ],
  openGraph: {
    title: "BioLink Studio — Build Your Link-in-Bio Page in Minutes",
    description:
      "Profile, links, themes and a live phone preview — then export a standalone HTML page or share one link. Free, no sign-up, nothing uploaded.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
