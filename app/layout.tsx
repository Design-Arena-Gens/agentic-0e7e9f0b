import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Email & Social Agent",
  description: "Generate and send emails and social posts"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
