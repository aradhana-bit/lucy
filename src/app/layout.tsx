import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Lucy AI — Your AI Workforce",
    template: "%s | Lucy AI",
  },
  description: "A thoughtful workspace for projects, tasks, and a team of specialist AI agents.",
  applicationName: "Lucy AI",
  themeColor: "#0d080b",
  metadataBase: new URL("https://lucy-ai-lovat.vercel.app"),
  openGraph: {
    title: "Lucy AI — Your AI Workforce",
    description: "One workspace for ideas, projects, and specialist AI teammates.",
    siteName: "Lucy AI",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Lucy AI — Your AI Workforce",
    description: "One workspace for ideas, projects, and specialist AI teammates.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
