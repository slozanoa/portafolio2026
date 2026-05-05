import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#22c55e",
          color: "#0f172a",
          borderRadius: 8,
        }}
      >
        SL
      </div>
    ),
    size,
  );
}
