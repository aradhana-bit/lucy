import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lucy AI — The AI Workforce",
  description: "The AI workforce that builds your business.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
