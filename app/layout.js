import "./globals.css";
import "./dark-portfolio.css";
import "./resume-document.css";
import "./presentation.css";
import "./design-styles.css";
import "./image-motion.css";

export const metadata = {
  title: "EDITORIAL / 001 — PortfolioForge",
  description: "A student portfolio generated from structured data.",
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
