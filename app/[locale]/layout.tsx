import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Source_Serif_4 } from "next/font/google";
import localFont from "next/font/local";
import { ViewTransitions } from "next-view-transitions";
import { DeferredAnalytics } from "../components/deferred-analytics";
import { PerformanceMonitor } from "../components/performance-monitor";
import { WebSiteJsonLd } from "../components/json-ld";
import { i18n, isAppLocale, type AppLocale } from "../../i18n.config";
import { getDictionary } from "./dictionaries";
import Head from "../head";
import { CourseAnnouncement } from "../components/course-announcement";
import { Footer } from "../components/footer";
import { Header } from "../components/header";
import "../globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  // One variable file: every weight, and the optical sizes that give large
  // headings their finer cut
  weight: "variable",
  axes: ["opsz"],
  variable: "--font-source-serif",
  display: "swap",
  preload: true, // The headings are the largest thing on every page
  fallback: ["BAISH Serif Fallback", "Georgia", "Times New Roman", "serif"],
});

const ttHovesPro = localFont({
  src: "../../public/fonts/tt-hoves-pro/TT-Hoves-Pro-Upright.woff2",
  variable: "--font-tt-hoves",
  display: "swap",
  preload: true,
  weight: "100 900", // Variable font supports full range
  style: "normal", // Explicitly set normal style to prevent italic rendering on some devices
  fallback: ["system-ui", "-apple-system", "Arial"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const validLocale = isAppLocale(locale) ? locale : i18n.defaultLocale;

  return {
    title: "BAISH — Buenos Aires AI Safety Hub",
    description:
      "We support students and communities so that advanced artificial intelligence remains safe, transparent, and accountable.",
    metadataBase: new URL("https://baish.com.ar"),
    openGraph: {
      title: "BAISH — Buenos Aires AI Safety Hub",
      description:
        "Ensuring AI benefits humanity through research, education, and community",
      url: "https://baish.com.ar",
      siteName: "BAISH",
      locale: validLocale === "es" ? "es_ES" : "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: "BAISH — Buenos Aires AI Safety Hub",
      description:
        "Ensuring AI benefits humanity through research, education, and community",
    },
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
    },
    manifest: "/site.webmanifest",
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return i18n.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const currentLocale: AppLocale = (
    isAppLocale(locale) ? locale : i18n.defaultLocale
  ) as AppLocale;
  const dict = await getDictionary(currentLocale);

  return (
    <ViewTransitions>
      <html
        lang={currentLocale}
        className={`${ttHovesPro.variable} ${sourceSerif.variable}`}
        suppressHydrationWarning
      >
        <Head />
        <body>
          <WebSiteJsonLd />
          <CourseAnnouncement locale={currentLocale} dict={dict} />
          <Header locale={currentLocale} t={dict.header} />
          <main>{children}</main>
          <Footer locale={currentLocale} dict={dict} />
          <DeferredAnalytics />
          <PerformanceMonitor />
        </body>
      </html>
    </ViewTransitions>
  );
}
