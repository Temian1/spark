import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StorySpark — short Nigerian serial stories",
  description:
    "Romance, campus, drama, revenge, family, gist and crime serials in short chapters. Like, comment, gift and share on WhatsApp.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
  openGraph: {
    title: "StorySpark — short Nigerian serial stories",
    description: "Short chapters, daily drops, WhatsApp sharing. Free Trial: every story unlocked.",
    type: "website",
    locale: "en_NG",
  },
  twitter: { card: "summary", title: "StorySpark", description: "Short Nigerian serial stories, chapter by chapter." },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7fc" },
    { media: "(prefers-color-scheme: dark)", color: "#171021" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Apply the saved dark-mode preference before first paint (no flash).
// Dark mode itself is toggled only in Settings → Preferences.
const themeScript = `try{var d=JSON.parse(localStorage.getItem("storyspark-v2")||"{}");if(d.dark)document.documentElement.classList.add("dark")}catch(e){}
if("serviceWorker" in navigator&&location.protocol==="https:"){window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,500;0,8..60,600;0,8..60,700;0,8..60,800;1,8..60,400;1,8..60,500;1,8..60,600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
