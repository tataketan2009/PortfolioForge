import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "PortfolioForge — Turn your résumé into a real portfolio site and clickable vector PDF";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "#0d0e12",
          color: "#f4f2ec",
          fontFamily: "Georgia, serif",
          border: "1px solid #262934",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          <div style={{ display: "flex" }}>
            <span>PortfolioForge</span>
            <span style={{ color: "#c8f53e" }}>.</span>
          </div>
          <div
            style={{
              fontSize: 18,
              fontFamily: "sans-serif",
              color: "#a7abb6",
              border: "1px solid #2b2f3c",
              padding: "8px 18px",
              borderRadius: "999px",
            }}
          >
            12 Layouts · 15 Styles · Vector PDF
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: 70,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
            }}
          >
            Your résumé, turned into a live portfolio and styled PDF.
          </div>
          <div
            style={{
              fontSize: 28,
              fontFamily: "sans-serif",
              color: "#a7abb6",
              lineHeight: 1.4,
            }}
          >
            Upload PDF/DOCX or paste text. Check ATS readiness, publish a 6-month link, and export a clickable vector PDF.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: 20,
            fontFamily: "sans-serif",
            color: "#c8f53e",
          }}
        >
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              background: "#c8f53e",
            }}
          />
          <span>Live link + clickable vector PDF from one draft</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
