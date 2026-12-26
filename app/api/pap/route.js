import { readFile } from "node:fs/promises";
import path from "node:path";

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-nano-banana-2.1";
const TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-2.5-flash-lite";

// Daftar adegan tetap. Sengaja tidak menerima prompt bebas dari user.
const SCENES = {
  belajar: "studying at the desk at night with open books, wearing a hoodie and long pants",
  makan: "happily eating a bento at the desk, wearing a red and white tracksuit",
  pagi: "doing a morning stretch beside the window, wearing a red and white tracksuit",
  baca: "reading a book at sunset, wearing a cardigan and long skirt",
};

async function ref(name) {
  const data = await readFile(path.join(process.cwd(), "public", "ref", name));
  return { inlineData: { mimeType: "image/png", data: data.toString("base64") } };
}

async function gemini(model, body) {
  const res = await fetch(`${BASE}/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(90000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} (${model}): ${json.error?.message || res.statusText}`);
  return json;
}

export async function POST(request) {
  const { mode, scene } = await request.json();
  if (!process.env.GEMINI_API_KEY) {
    return Response.json({ error: "GEMINI_API_KEY belum diisi di .env.local" }, { status: 500 });
  }
  const started = Date.now();
  try {
    if (mode === "cek") {
      const out = await gemini(TEXT_MODEL, { contents: [{ parts: [{ text: "Balas satu kata: OK" }] }] });
      const text = out.candidates?.[0]?.content?.parts?.map((p) => p.text).join("");
      return Response.json({ text, model: TEXT_MODEL, ms: Date.now() - started });
    }
    if (!Object.hasOwn(SCENES, scene)) return Response.json({ error: "Adegan tidak dikenal" }, { status: 400 });

    const prompt =
      "Wholesome, family-friendly anime illustration. Use the first image for the character's face, hair, ears and art style, " +
      "and the second image for the room. Keep the character fully clothed in a modest, everyday pose. " +
      `Scene: the character is ${SCENES[scene]}.`;
    const out = await gemini(IMAGE_MODEL, {
      contents: [{ parts: [{ text: prompt }, await ref("karakter.png"), await ref("kamar.png")] }],
      generationConfig: { responseModalities: ["TEXT", "IMAGE"], imageConfig: { aspectRatio: "16:9" } },
    });
    const parts = out.candidates?.[0]?.content?.parts || [];
    const img = parts.filter((p) => p.inlineData && !p.thought).pop()?.inlineData;
    if (!img) {
      const why = out.promptFeedback?.blockReason || out.candidates?.[0]?.finishReason || "tidak diketahui";
      return Response.json({ error: `Tidak ada gambar di respons (alasan: ${why})` }, { status: 502 });
    }
    return Response.json({ image: `data:${img.mimeType};base64,${img.data}`, model: IMAGE_MODEL, ms: Date.now() - started });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502 });
  }
}
