import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Calling Agent",
  description: "AI-powered voice calling agent",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
