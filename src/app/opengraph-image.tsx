import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { site } from "@/constant/site";
import siteText from "@/messages/en/site.json";

// Share image (MASTER.md §4b). Static at build time. Colours are literal hex here
// because this renders to a PNG, not the themed DOM.
export const alt = `${site.name}: ${siteText.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#171717";
const muted = "#737373";
const line = "#e5e5e5";
const hatch = "repeating-linear-gradient(45deg, #c5c5c5 0px, #c5c5c5 1px, transparent 1px, transparent 8px)";

function Node({ label, done }: { label: string; done?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", background: "#fff", border: `1px solid ${done ? ink : line}`, borderRadius: 14, fontSize: 22, fontWeight: 500, color: ink }}>
      <div style={{ width: 22, height: 22, borderRadius: 6, background: "#eeeeee", border: `1px solid ${line}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
        {label[0]}
      </div>
      {label}
    </div>
  );
}

export default async function OpenGraphImage() {
  // Geist (OFL) bundled as TTF: the renderer can't use the woff2 from next/font.
  const fontDir = join(process.cwd(), "src/assets/fonts");
  const [bold, medium] = await Promise.all([
    readFile(join(fontDir, "Geist-Bold.ttf")),
    readFile(join(fontDir, "Geist-Medium.ttf")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f5f5f5", position: "relative", fontFamily: "Geist" }}>
        {/* hatched edges + frame */}
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 36, backgroundImage: hatch, borderRight: `1px solid ${line}` }} />
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 36, backgroundImage: hatch, borderLeft: `1px solid ${line}` }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 88px", width: "100%" }}>
          {/* logo + chip */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <svg width="48" height="48" viewBox="0 0 32 32">
                <rect width="32" height="32" rx="8" fill={ink} />
                <circle cx="16" cy="16.5" r="7" fill="none" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="1.75" />
                <circle cx="16" cy="9.5" r="2.75" fill="#ffffff" />
                <circle cx="22.06" cy="20" r="2.75" fill="#ffffff" />
                <circle cx="9.94" cy="20" r="2.75" fill="#16a36a" />
              </svg>
              <span style={{ fontSize: 34, fontWeight: 700, color: ink, letterSpacing: -1.5 }}>{site.name}</span>
            </div>
            <div style={{ display: "flex", padding: 4, border: `1px solid ${line}`, borderRadius: 16, background: "#f5f5f5" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", border: `1px solid ${line}`, borderRadius: 12, background: "#fff", fontSize: 18, fontWeight: 500, letterSpacing: 2, color: ink }}>
                <div style={{ width: 10, height: 10, background: "#1a40ff", transform: "rotate(45deg)" }} />
                AI-MATCHED EXCHANGE CHAINS
              </div>
            </div>
          </div>

          {/* headline */}
          <div style={{ display: "flex", flexDirection: "column", fontSize: 88, fontWeight: 700, letterSpacing: -4.5, lineHeight: 1 }}>
            <span style={{ color: ink }}>Trade what you have.</span>
            <span style={{ color: muted }}>Get what you need.</span>
          </div>

          {/* mini chain */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Node label="Camera" done />
            <div style={{ width: 40, height: 2, background: "#16a36a" }} />
            <Node label="Guitar" done />
            <div style={{ width: 40, height: 2, background: "#16a36a" }} />
            <Node label="Bicycle" done />
            <div style={{ display: "flex", marginLeft: 18, padding: "10px 18px", borderRadius: 999, background: "#16a36a", color: "#fff", fontSize: 20, fontWeight: 700 }}>
              No money involved
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: bold, weight: 700, style: "normal" },
        { name: "Geist", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
