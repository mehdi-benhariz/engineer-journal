export type VideoSource =
  | { kind: "file"; src: string }
  /** `src` is the clean player address for search engines, `playSrc` starts playing at once. */
  | { kind: "embed"; src: string; playSrc: string; provider: string };

const embed = (provider: string, src: string, params: Record<string, string>): VideoSource => {
  const play = new URL(src);
  for (const [key, value] of Object.entries(params)) play.searchParams.set(key, value);
  return { kind: "embed", provider, src, playSrc: play.toString() };
};

/** Accepts ordinary YouTube, Vimeo and Bunny Stream links, any embed link, or a video file. */
export function parseVideo(url: string): VideoSource {
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { kind: "file", src: url };

  const youtube = url.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/,
  );
  if (youtube) {
    return embed("YouTube", `https://www.youtube-nocookie.com/embed/${youtube[1]}`, { autoplay: "1", rel: "0" });
  }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+)|\?(?:.*&)?h=(\w+))?/);
  if (vimeo) {
    const hash = vimeo[2] ?? vimeo[3];
    return embed("Vimeo", `https://player.vimeo.com/video/${vimeo[1]}${hash ? `?h=${hash}` : ""}`, {
      autoplay: "1",
      dnt: "1",
    });
  }

  const bunny = url.match(/((?:iframe|player)\.mediadelivery\.net)\/(?:embed|play)\/(\d+)\/([\w-]+)/);
  if (bunny) {
    return embed("Bunny Stream", `https://${bunny[1]}/embed/${bunny[2]}/${bunny[3]}`, { autoplay: "true" });
  }

  return embed("the video host", url, {});
}
