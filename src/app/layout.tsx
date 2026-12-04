import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Lora } from "next/font/google";
import { SITE_NAME } from "@/lib/edition";
import { StartupLoader } from "@/components/startup-loader";
import "./globals.css";

const sans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const serif = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Kilómetro 118 | Periódico de Arque",
    template: "%s | Kilómetro 118",
  },
  description:
    "Kilómetro 118, periódico universitario de Arque, Cochabamba. Noticias, reportajes y memoria del valle.",
  applicationName: SITE_NAME,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-BO" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{const t=localStorage.getItem('km118-theme');document.documentElement.dataset.theme=t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light'}catch{}" }} />
      </head>
      <body>
        <StartupLoader />
        {children}
      </body>
    </html>
  );
}
