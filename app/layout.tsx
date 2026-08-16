import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { site } from "@/lib/site";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ToTop } from "@/components/ToTop";
import { CallBar } from "@/components/CallBar";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import "./globals.css";

// Fraunces is een variable font; de mockup stuurt 'opsz' aan via
// font-variation-settings, dus de optische-grootte-as moet meekomen.
// Geen vaste gewichten opgeven: zodra je een as als 'opsz' meegeeft, moet het
// gewicht variabel blijven. De variabele versie dekt 400-600 uit de mockup.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: "Madena — Haar en hoofdhuid, in vertrouwde handen",
    template: "%s | Madena",
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "nl_BE",
    siteName: site.name,
    url: site.domain,
    title: "Madena — Haar en hoofdhuid, in vertrouwde handen",
    description: site.description,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${fraunces.variable} ${inter.variable}`}>
      <body>
        <a className="skip-link" href="#main" style={{ position: "absolute", left: "-9999px" }}>
          Naar inhoud
        </a>
        <Header />
        <div id="main">{children}</div>
        <Footer />
        <ToTop />
        <CallBar />
        <RevealOnScroll />
      </body>
    </html>
  );
}
