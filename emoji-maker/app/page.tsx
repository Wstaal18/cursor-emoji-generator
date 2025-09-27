"use client";
import { useMemo, useState } from "react";
import { Heart, Download, Sparkles } from "lucide-react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("emoji_images") || "[]");
    } catch {
      return [];
    }
  });
  const [likes, setLikes] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem("emoji_likes") || "{}");
    } catch {
      return {};
    }
  });

  const handleGenerate = async () => {
    const q = prompt.trim();
    if (!q) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      const text = await res.text();
      let data: { urls?: string[]; error?: string } = {};
      try { data = JSON.parse(text); } catch { /* leave as text */ }

      if (!res.ok) {
        console.error("/api/generate failed:", { status: res.status, body: text });
        alert(data.error || `Generation failed (${res.status}). Check console.`);
        return;
      }

      console.log("/api/generate success:", data);
      if (Array.isArray(data.urls) && data.urls.length > 0) {
        const next = [...data.urls, ...images].slice(0, 60);
        setImages(next);
        localStorage.setItem("emoji_images", JSON.stringify(next));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLike = (url: string) => {
    const updated = { ...likes, [url]: !likes[url] };
    setLikes(updated);
    localStorage.setItem("emoji_likes", JSON.stringify(updated));
  };

  const title = useMemo(() => "🫠 Emoj maker", []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-zinc-100">
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-center text-2xl font-semibold tracking-tight mb-6">{title}</h1>

        <div className="flex gap-2 justify-center mb-6">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter a prompt to generate an emoji"
            className="w-full max-w-xl rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm font-medium text-white shadow disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4" />
            {isLoading ? "Generating..." : "Generate"}
          </button>
        </div>

        {isLoading && (
          <div className="mx-auto mb-6 h-24 w-24 animate-pulse rounded-2xl bg-zinc-200" />
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {images.map((url) => (
            <div key={url} className="group relative overflow-hidden rounded-2xl border bg-white shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="emoji" className="h-32 w-32 object-cover mx-auto" />
              <div className="absolute inset-0 hidden items-center justify-center gap-3 bg-black/40 group-hover:flex">
                <button
                  onClick={() => toggleLike(url)}
                  className="rounded-full bg-white/90 p-2 hover:bg-white"
                  aria-label="Like"
                >
                  <Heart className={`h-5 w-5 ${likes[url] ? "fill-red-500 text-red-500" : "text-zinc-800"}`} />
                </button>
                <a
                  href={url}
                  download
                  className="rounded-full bg-white/90 p-2 hover:bg-white"
                  aria-label="Download"
                >
                  <Download className="h-5 w-5 text-zinc-800" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
