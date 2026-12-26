"use client";
import { useState } from "react";

const BUTTONS = [["belajar", "Lagi belajar"], ["makan", "Lagi makan"], ["pagi", "Peregangan pagi"], ["baca", "Lagi baca"]];
const btn = { padding: "10px 14px", cursor: "pointer" };

export default function Page() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function run(body) {
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/pap", { method: "POST", body: JSON.stringify(body) });
      setResult(await res.json());
    } catch (err) {
      setResult({ error: err.message });
    }
    setBusy(false);
  }

  return (
    <main>
      <h1>Tes PAP Gemini</h1>
      <p>Cek key dulu, baru coba gambar. Generate gambar butuh billing aktif.</p>
      <button style={btn} disabled={busy} onClick={() => run({ mode: "cek" })}>Cek API key</button>
      <h2>Generate PAP</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {BUTTONS.map(([id, label]) => (
          <button key={id} style={btn} disabled={busy} onClick={() => run({ scene: id })}>{label}</button>
        ))}
      </div>
      {busy && <p>Menunggu Gemini…</p>}
      {result?.error && <p style={{ color: "crimson", overflowWrap: "anywhere" }}>{result.error}</p>}
      {result?.text && <p>Key jalan. Balasan: {result.text}</p>}
      {result?.image && <img src={result.image} alt="Hasil PAP" style={{ width: "100%", marginTop: 16 }} />}
      {result?.ms && <p>{result.model}, {(result.ms / 1000).toFixed(1)} detik</p>}
    </main>
  );
}
