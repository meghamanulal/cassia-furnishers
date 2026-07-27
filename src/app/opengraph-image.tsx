import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = siteConfig.name;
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
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #f5f0eb 0%, #e8dfd4 100%)",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: "0.35em",
            textTransform: "uppercase",
            color: "#8a7a6a",
            marginBottom: 24,
          }}
        >
          {siteConfig.tagline}
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 300,
            color: "#3d3429",
            letterSpacing: "0.05em",
          }}
        >
          {siteConfig.name}
        </div>
        <div
          style={{
            marginTop: 32,
            fontSize: 24,
            color: "#6b5e52",
            maxWidth: 600,
            textAlign: "center",
          }}
        >
          Premium furniture for modern living
        </div>
      </div>
    ),
    { ...size }
  );
}
