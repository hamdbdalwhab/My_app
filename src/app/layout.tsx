import type { Metadata, Viewport } from "next";
import { Amiri, IBM_Plex_Sans_Arabic, Inter, Tajawal } from "next/font/google";

import "./globals.css";

/** النصوص الأساسية: IBM Plex Sans Arabic (400 / 500) */
const sansArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-sans-arabic",
  display: "swap",
});

/** العناوين: Tajawal (600 / 700) */
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["500", "700", "800"],
  variable: "--font-tajawal",
  display: "swap",
});

/** الأرقام: Inter — لمحاذاة الأرقام في الإحصائيات */
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** خط نسخي للآية القرآنية فقط */
const quranArabic = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-quran-arabic",
  display: "swap",
});

const appUrl = process.env.APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "حياة — منظومة الإنسان والحياة",
    template: "%s | حياة",
  },
  description:
    "مساحة شخصية عربية تجمع أهدافك ومهامك وذاكرتك الحياتية في منظومة واحدة متصلة، تحفظ استمراريتك وتصون خصوصيتك.",
  applicationName: "حياة",
  authors: [{ name: "Human Life OS" }],
  keywords: [
    "إدارة الحياة",
    "أهداف",
    "مهام",
    "ذاكرة حياتية",
    "تنظيم",
    "منظومة شخصية",
  ],
  openGraph: {
    type: "website",
    locale: "ar_SA",
    siteName: "حياة",
    title: "حياة — منظومة الإنسان والحياة",
    description:
      "حياة واحدة. منظومة واحدة. ورحلة متصلة. ابدأ بمساحة شخصية تجمع أدوارك ومجالات حياتك وأهدافك وذاكرتك.",
  },
  twitter: {
    card: "summary_large_image",
    title: "حياة — منظومة الإنسان والحياة",
    description:
      "مساحة شخصية عربية تجمع أهدافك ومهامك وذاكرتك الحياتية في منظومة واحدة متصلة.",
  },
};

export const viewport: Viewport = {
  themeColor: "#070B14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      data-scroll-behavior="smooth"
      className={`${sansArabic.variable} ${tajawal.variable} ${inter.variable} ${quranArabic.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
