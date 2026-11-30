import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "bdnews.pro | বাংলাদেশ নিউজ পোর্টাল",
  description: "বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ",
  applicationName: "bdnews.pro",
  openGraph: { title: "bdnews.pro | বাংলাদেশ নিউজ পোর্টাল", description: "বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ", url: "/", siteName: "bdnews.pro", locale: "bn_BD", type: "website" },
  twitter: { card: "summary_large_image", title: "bdnews.pro | বাংলাদেশ নিউজ পোর্টাল", description: "বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ" },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};
export default function RootLayout({children}:{children:React.ReactNode}) {
 return <html lang="bn"><body>{children}</body></html>;
}
