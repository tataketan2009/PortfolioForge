import { Space_Grotesk, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./dark-portfolio.css";
import "./resume-document.css";
import "./presentation.css";
import "./design-styles.css";
import "./image-motion.css";
import "./site-preferences.css";
import "./templates.css";
import "./flagship-layouts.css";
import "./royal-layouts.css";
import "./executive-layouts.css";
import "./forge-loader.css";
import "./layout-animations.css";
import SiteSidebar from "../components/SiteSidebar";
import ForgeLoader from "../components/ForgeLoader";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://portfolioforge.vercel.app"),
  title: "PortfolioForge — Turn your résumé into a live portfolio",
  description: "Upload a PDF or DOCX résumé, check ATS readiness against any job description, pick from 12 layouts, and publish a live link plus clickable vector PDF.",
};

export default function RootLayout({ children }) {
  return <html lang="en" className={`${spaceGrotesk.variable} ${plusJakartaSans.variable}`} data-site-theme="dark" data-site-text="normal" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: `try{var p=JSON.parse(localStorage.getItem("portfolioforge-preferences")||"{}");document.documentElement.dataset.siteTheme=p.theme==="light"?"light":"dark";document.documentElement.dataset.siteText=["small","normal","large","larger"].includes(p.size)?p.size:"normal"}catch(e){}` }} /></head>
    <body><ForgeLoader /><SiteSidebar>{children}</SiteSidebar></body>
  </html>;
}
