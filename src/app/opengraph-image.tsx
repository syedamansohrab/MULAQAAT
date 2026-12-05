import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Mulaqaat — Fewer matches. Real coffee dates.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(135deg, #FFF7F5 0%, #FFE8EE 100%)",
          padding: "64px",
          fontFamily: "Georgia, serif",
          color: "#2B1920",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            background: "#FFFFFF",
            border: "2px solid #F3D9DF",
            borderRadius: "999px",
            padding: "10px 24px",
            fontSize: "24px",
            color: "#E65372",
            marginBottom: "28px",
            fontFamily: "sans-serif",
            fontWeight: 600,
          }}
        >
          Trust-First Dating · India
        </div>
        <div
          style={{
            fontSize: "76px",
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: "24px",
          }}
        >
          Mulaqaat
        </div>
        <div
          style={{
            fontSize: "34px",
            textAlign: "center",
            color: "#6B4E57",
            maxWidth: "900px",
            lineHeight: 1.35,
            fontFamily: "sans-serif",
          }}
        >
          Three thoughtful introductions a day. Real coffee dates, no endless swiping.
        </div>
        <div
          style={{
            marginTop: "42px",
            display: "flex",
            gap: "18px",
            fontSize: "22px",
            fontFamily: "sans-serif",
            color: "#2F7A63",
            fontWeight: 600,
          }}
        >
          <span>• Anti-Ghosting Clock</span>
          <span>• Workplace Privacy Shields</span>
          <span>• Safe Coffee Dates</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
