import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Telo", description: "Send money home in naira." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
