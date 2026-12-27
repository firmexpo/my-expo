import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/lib/site";

export const alt =
  "FirmExpo industrial dealers and suppliers directory — compare brands, specialties, supply regions, and contact details.";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const fontDir = join(process.cwd(), "node_modules/@fontsource/laila/files");

export default function DealershipsOpengraphImage() {
  const lailaRegular = readFileSync(join(fontDir, "laila-latin-400-normal.woff"));
  const lailaBold = readFileSync(join(fontDir, "laila-latin-700-normal.woff"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fffdf9",
          borderTop: "14px solid #ec740a",
          padding: "58px 76px 60px",
          fontFamily: "Laila",
          color: "#17222e",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 58,
              height: 58,
              borderRadius: 12,
              background: "#17222e",
            }}
          >
            <div style={{ width: 24, height: 34, background: "#ec740a" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: "0.04em",
              }}
            >
              {site.name}
            </div>
            <div
              style={{
                fontSize: 16,
                color: "#b45309",
                letterSpacing: "0.2em",
              }}
            >
              DEALERSHIP DIRECTORY
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 42,
              color: "#b45309",
              letterSpacing: "0.08em",
              marginBottom: 12,
            }}
          >
            FIND YOUR NEXT INDUSTRIAL PARTNER
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
            }}
          >
            Industrial dealers
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
              color: "#ec740a",
            }}
          >
            &amp; suppliers.
          </div>
          <div
            style={{
              marginTop: 24,
              maxWidth: 960,
              fontSize: 27,
              lineHeight: 1.4,
              color: "#3f4a56",
            }}
          >
            Compare brands, specialties, supply regions, and contact details
            from manufacturing dealers worldwide.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 110,
                height: 7,
                borderRadius: 4,
                background: "#ec740a",
              }}
            />
            <div style={{ fontSize: 22, color: "#5d6874" }}>
              Search. Compare. Connect.
            </div>
          </div>
          <div style={{ fontSize: 23, fontWeight: 700 }}>
            {site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Laila", data: lailaRegular, style: "normal", weight: 400 },
        { name: "Laila", data: lailaBold, style: "normal", weight: 700 },
      ],
    },
  );
}
