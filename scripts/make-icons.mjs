import sharp from "sharp";

// Brand blue from the logo background
const BG = { r: 11, g: 90, b: 203, alpha: 1 };

async function make(size, file, logoRatio = 0.62) {
  const logo = await sharp("public/logo.webp")
    .resize(Math.round(size * logoRatio), null, { fit: "inside" })
    .png()
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toFile(`public/${file}`);

  console.log("created", file);
}

await make(192, "icon-192.png");
await make(512, "icon-512.png");
await make(180, "apple-touch-icon.png");
// Maskable: Android crops this into circles or squares, so the logo stays smaller
await make(512, "icon-maskable-512.png", 0.5);

// Share preview for WhatsApp, Instagram, and link previews (1200x630)
const og = await sharp({
  create: { width: 1200, height: 630, channels: 4, background: BG },
})
  .composite([
    {
      input: await sharp("public/logo.webp").resize(320).png().toBuffer(),
      gravity: "center",
    },
  ])
  .png()
  .toFile("public/og.png");
console.log("created og.png");
