import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED = /(^|\.)tiktok\.com$/i;

function videoIdFrom(u: string) {
  return u.match(/\/video\/(\d{8,})/)?.[1] ?? u.match(/[?&]item_id=(\d{8,})/)?.[1] ?? null;
}

// Resolves any TikTok link (including vm.tiktok.com short links) to a video id + thumbnail.
export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const input = req.nextUrl.searchParams.get("url")?.trim() ?? "";
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return NextResponse.json({ error: "That doesn't look like a link" }, { status: 400 });
  }
  if (url.protocol !== "https:" || !ALLOWED.test(url.hostname)) {
    return NextResponse.json({ error: "Please paste a tiktok.com link" }, { status: 400 });
  }

  let finalUrl = url.toString();
  let id = videoIdFrom(finalUrl);
  const ua = { "User-Agent": "Mozilla/5.0 (compatible; Driftbook/1.0)" };

  if (!id) {
    // Short link: follow the redirect, but only accept TikTok destinations.
    const r = await fetch(finalUrl, { redirect: "manual", headers: ua });
    const loc = r.headers.get("location");
    if (loc) {
      const next = new URL(loc, finalUrl);
      if (ALLOWED.test(next.hostname)) {
        finalUrl = next.toString();
        id = videoIdFrom(finalUrl);
      }
    }
  }

  let title: string | undefined;
  let thumbnail: string | undefined;
  let author: string | undefined;
  try {
    const o = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(finalUrl)}`, { headers: ua });
    if (o.ok) {
      const j = (await o.json()) as { title?: string; thumbnail_url?: string; author_name?: string; html?: string };
      title = j.title;
      thumbnail = j.thumbnail_url;
      author = j.author_name;
      id ??= j.html?.match(/data-video-id="(\d+)"/)?.[1] ?? null;
    }
  } catch {
    /* oEmbed is optional */
  }

  if (!id) return NextResponse.json({ error: "Couldn't find a video in that link" }, { status: 422 });
  return NextResponse.json({ videoId: id, url: finalUrl, title, thumbnail, author });
}
