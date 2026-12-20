import type {Metadata} from "next";
import Link from "next/link";
import Header from "./components/header";
import BrandMark from "./components/brand-mark";
import OfflineReady from "./components/offline-ready";
import "./globals.css";
const site = process.env.NEXT_PUBLIC_SITE_URL || "https://auntyalice.school";
export const metadata:Metadata={
  metadataBase:new URL(site),
  applicationName:"Alice Academy",
  title:{default:"Aunty Alice Schools",template:"%s | Aunty Alice"},
  description:"Primary, secondary and open learning in Mararaba, Nasarawa, Nigeria.",
  icons:{icon:[{url:"/media/branding/favicon.svg",type:"image/svg+xml"}]},
  manifest:"/manifest.webmanifest",
  themeColor:"#F26B0F",
  openGraph:{
    type:"website",siteName:"Aunty Alice Schools",locale:"en_NG",
    title:"Aunty Alice Schools",description:"Primary, secondary and open learning in Mararaba, Nasarawa, Nigeria.",
    images:[{url:"/media/branding/og-default.jpg",width:1200,height:630,alt:"Aunty Alice Schools, Mararaba"}],
  },
  twitter:{card:"summary_large_image",images:["/media/branding/og-default.jpg"]},
  // Optional Google Search Console HTML-tag verification. Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  // in the Worker environment; when unset nothing is emitted (DNS TXT verification needs no tag).
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification:{google:process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION} } : {}),
};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><a className="skip" href="#main">Skip to content</a><Header/><OfflineReady/>{children}<footer className="site-footer"><div className="footer-inner"><div><Link className="brand" href="/" prefetch={false}><BrandMark className="brand-mark"/>Aunty Alice</Link><p>Mararaba, Nasarawa State, Nigeria.</p></div><nav aria-label="Footer"><Link href="/primary" prefetch={false}>Primary</Link><Link href="/secondary" prefetch={false}>Secondary</Link><Link href="/learn" prefetch={false}>Academy</Link><Link href="/admissions" prefetch={false}>Admissions</Link><Link href="/school-life" prefetch={false}>School life</Link></nav><p className="muted">Primary, secondary and the free Alice Academy. Enquiries go to the school office.</p></div></footer></body></html>}
