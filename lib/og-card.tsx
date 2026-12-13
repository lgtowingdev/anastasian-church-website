import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

let fonts: { display: ArrayBuffer; body: ArrayBuffer } | null = null;

async function loadFonts() {
  if (!fonts) {
    const display = await readFile(join(process.cwd(), "public/fonts/cormorant-600.woff"));
    const body = await readFile(join(process.cwd(), "public/fonts/source-serif-400.woff"));
    fonts = {
      display: display.buffer.slice(display.byteOffset, display.byteOffset + display.byteLength) as ArrayBuffer,
      body: body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as ArrayBuffer,
    };
  }
  return fonts;
}

export async function ogResponse(input: { kicker?: string; title: string; text?: string }) {
  const loaded = await loadFonts();
  let sign: string | null = null;
  try {
    const png = await readFile(join(process.cwd(), "public/images/sign-of-anastasia-gold.png"));
    sign = `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    sign = null;
  }
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#121C35",
          color: "#F4EFE4",
          padding: "56px 64px",
          border: "10px solid #121C35",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            border: "2px solid #E3B96F",
            padding: "40px 48px",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {sign ? <img src={sign} width={96} height={96} alt="" /> : null}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Cormorant",
                  fontSize: 28,
                  letterSpacing: 3,
                  color: "#E3B96F",
                }}
              >
                {input.kicker || "THE ANASTASIAN CHURCH"}
              </div>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Cormorant",
                  fontSize: input.title.length > 48 ? 48 : 64,
                  lineHeight: 1.05,
                  marginTop: 8,
                  color: "#F4EFE4",
                }}
              >
                {input.title}
              </div>
            </div>
          </div>
          {input.text ? (
            <div
              style={{
                display: "flex",
                marginTop: 28,
                fontFamily: "Source Serif",
                fontSize: 30,
                lineHeight: 1.35,
                color: "#F4EFE4",
              }}
            >
              {input.text}
            </div>
          ) : null}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Cormorant", data: loaded.display, weight: 600 },
        { name: "Source Serif", data: loaded.body, weight: 400 },
      ],
    },
  );
  image.headers.set("cache-control", "public, max-age=86400, s-maxage=86400");
  return image;
}
