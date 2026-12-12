import { ImageResponse } from "next/og";

// The picture shown when the site is shared on WhatsApp, Facebook or X. Built at deploy time,
// so there's no image file to keep in sync. Package pages make their own from the package photo.
export const alt = "Holiday Planner — Odisha and Gangasagar tours, planned in one call";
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
          justifyContent: "space-between",
          padding: 72,
          background: "#1B1A17",
          color: "#F6F3EE",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 600 }}>
          <div style={{ width: 52, height: 52, borderRadius: 52, background: "#F6F3EE", display: "flex" }} />
          Holiday Planner
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2 }}>Your Odisha trip, planned in one call.</div>
          <div style={{ fontSize: 32, color: "#F2B872" }}>Puri · Konark · Chilika · Gangasagar</div>
        </div>
        <div style={{ fontSize: 28, color: "#CFC8BC" }}>+91 98611 51591 · Calls and WhatsApp</div>
      </div>
    ),
    size,
  );
}
