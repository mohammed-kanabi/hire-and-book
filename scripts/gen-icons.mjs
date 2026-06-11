// Generates square PWA / home-screen icons from public/logo.png.
// The source logo is a wide lockup; home-screen shortcuts need square icons,
// so we trim the logo and center it on a square white canvas.
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = join(root, "public");
const src = join(pub, "logo.png");
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

// Pre-trim the transparent/white border once so padding is consistent.
const trimmed = await sharp(src)
  .trim({ threshold: 10 })
  .png()
  .toBuffer();

async function makeIcon(size, { padRatio, out, background = WHITE }) {
  // Inner area the logo is allowed to occupy (rest is margin / maskable safe zone).
  const inner = Math.round(size * (1 - padRatio * 2));
  const logo = await sharp(trimmed)
    .resize(inner, inner, { fit: "inside", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  const meta = await sharp(logo).metadata();
  await sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([
      {
        input: logo,
        left: Math.round((size - meta.width) / 2),
        top: Math.round((size - meta.height) / 2),
      },
    ])
    .png()
    .toFile(join(pub, out));
  console.log("wrote", out, `${size}x${size}`);
}

// Standard "any" icons — small margin so the logo nearly fills the tile.
await makeIcon(192, { padRatio: 0.08, out: "icon-192.png" });
await makeIcon(512, { padRatio: 0.08, out: "icon-512.png" });
// Maskable — extra padding keeps the logo inside Android's circular safe zone.
await makeIcon(512, { padRatio: 0.2, out: "icon-maskable-512.png" });
// Apple touch icon — iOS has no transparency, recommended 180x180.
await makeIcon(180, { padRatio: 0.1, out: "apple-touch-icon.png" });
