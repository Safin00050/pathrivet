import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JoinWithUs } from "@/components/JoinWithUs";
import { SignalField } from "@/components/SignalField";
import { publicSiteUrl } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

const dm = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm",
});

const plex = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
});

const siteUrl = publicSiteUrl();

export const metadata: Metadata = {
  title: "Pathrivet — route inspection and RPKI receipts",
  description:
    "Prove who owns an internet route. Pathrivet checks live BGP and RPKI records, then issues a receipt anyone can verify.",
  icons: {
    icon: "/logo.svg",
  },
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta property="og:title" content="Pathrivet" />
        <meta property="og:image" content="/og.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </head>
      <body className={`${bricolage.variable} ${dm.variable} ${plex.variable} antialiased`}>
        <SignalField />
        <div className="site-shell">
          <Header />
          <main className="site-main">{children}</main>
          <JoinWithUs />
          <Footer />
        </div>
      </body>
    </html>
  );
}
