import { ImageResponse } from "next/og";
import { socialImages, socialImageSize } from "@/lib/seo/social-images";
import { siteName } from "@/lib/seo/urls";
import { manrope650, manrope750 } from "./manrope";

export const dynamic = "force-static";
export const dynamicParams = false;

const cards = Object.values(socialImages);

export function generateStaticParams() {
  return cards.map(({ file }) => ({ image: file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ image: string }> }) {
  const { image } = await params;
  const card = cards.find(({ file }) => file === image);
  if (!card) return new Response(null, { status: 404 });

  const headlineTop = card.lines.length === 3 ? 142 : 191;

  return new ImageResponse(
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      position: "relative",
      backgroundColor: "#f1f1ef",
    }}>
      <div style={{
        position: "absolute",
        left: 88,
        top: 80,
        color: "#4d4d4d",
        fontSize: 36,
        fontFamily: "Manrope Label",
      }}>
        {siteName}
      </div>
      <div style={{
        position: "absolute",
        left: 88,
        top: headlineTop,
        display: "flex",
        flexDirection: "column",
        color: "#202020",
        fontSize: 82,
        fontFamily: "Manrope Headline",
      }}>
        {card.lines.map((line) => <div key={line} style={{ height: 98 }}>{line}</div>)}
      </div>
    </div>,
    {
      ...socialImageSize,
      fonts: [
        { name: "Manrope Label", data: Buffer.from(manrope650, "base64") },
        { name: "Manrope Headline", data: Buffer.from(manrope750, "base64") },
      ],
    },
  );
}
