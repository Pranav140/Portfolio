import type { Metadata } from "next";
import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";
import { personSchema } from "./schema";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pranav140.github.io"),
  title: "Pranav Garg | Mission Control",
  description:
    "Full-Stack Developer specializing in scalable web applications, system architecture, and AI integration. B.Tech IT, IIIT Una.",
  keywords: [
    "Pranav Garg",
    "Full-Stack Developer",
    "React",
    "Node.js",
    "TypeScript",
    "System Design",
    "IIIT Una",
  ],
  authors: [{ name: "Pranav Garg", url: "https://github.com/Pranav140" }],
  creator: "Pranav Garg",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Pranav Garg | Mission Control",
    description: "Full-Stack Developer portfolio and interactive workspace",
    siteName: "Mission Control",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pranav Garg | Mission Control",
    description: "Full-Stack Developer portfolio and interactive workspace",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} ${inter.variable}`}>
      <body>
        {/* JSON-LD Person schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema()) }}
        />
        {children}
      </body>
    </html>
  );
}
