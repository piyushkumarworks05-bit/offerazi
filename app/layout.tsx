import type { Metadata, Viewport } from "next";
import { Anton, Sora, Unbounded, Space_Mono, JetBrains_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { headers } from "next/headers";
import { RememberGuard } from "@/components/app/RememberGuard";
import { LookSync } from "@/components/app/LookSync";
import { LOOK_HEADER, MODE_HEADER, parseLook, parseMode } from "@/lib/look";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton-face", display: "swap" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora-face", display: "swap" });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded-face", display: "swap" });
const spaceMono = Space_Mono({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-space-mono", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Offerazi · Lights. Camera. Hired.", template: "%s · Offerazi" },
  description:
    "Your interview is a premiere. Offerazi preps you for one specific job: tailored resume, company brief, likely questions and mock interviews with Naisha.",
};

export const viewport: Viewport = {
  themeColor: "#0f1210",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  return (
    <html
      lang="en"
      data-look={parseLook(h.get(LOOK_HEADER))}
      data-mode={parseMode(h.get(MODE_HEADER))}
      className={`${anton.variable} ${sora.variable} ${unbounded.variable} ${spaceMono.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased">
        <ToastProvider>
          <RememberGuard />
          <LookSync />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
