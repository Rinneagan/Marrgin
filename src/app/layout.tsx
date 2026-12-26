import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ZenProvider } from "@/context/ZenContext";
import ParticleRing from "@/components/ParticleRing";
import InstallPromptListener from "@/components/InstallPromptListener";
import { SITE_URL } from "@/lib/site";

const cormorant = Cormorant_Garamond({ 
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"], 
  variable: "--font-cormorant" 
});

// Cormorant has no Twi letters. These four come from EB Garamond (SIL Open Font License), scaled to match.
const twiLetters = localFont({
  src: [
    { path: "./fonts/twi-letters.woff2", weight: "400 800", style: "normal" },
    { path: "./fonts/twi-letters-italic.woff2", weight: "400 800", style: "italic" },
  ],
  declarations: [
    { prop: "unicode-range", value: "U+0186, U+0190, U+0254, U+025B" },
    { prop: "size-adjust", value: "96.5%" },
  ],
  adjustFontFallback: false,
  preload: false,
  variable: "--font-twi-letters",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Marrgin",
    template: "%s | Marrgin",
  },
  description: "An independent publication observing Ghana through writing, reporting, fieldwork, and evidence.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_GH",
    url: SITE_URL,
    siteName: "Marrgin",
    title: "Marrgin",
    description: "An independent publication observing Ghana through writing, reporting, fieldwork, and evidence.",
    images: [
      {
        url: "/icon.png",
        width: 512,
        height: 512,
        alt: "Marrgin Editorial Publication",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Marrgin",
    description: "An independent publication observing Ghana through writing, reporting, fieldwork, and evidence.",
    images: ["/icon.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    title: "Marrgin",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${twiLetters.variable}`}>
      <body className="bg-background text-black antialiased font-sans selection:bg-accent/30 selection:text-accent-foreground">
        <AuthProvider>
          <ZenProvider>
            <ParticleRing />
            <InstallPromptListener />
            {children}
          </ZenProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
