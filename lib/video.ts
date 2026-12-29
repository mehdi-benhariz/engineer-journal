export type VideoSource =
  | { kind: "file"; src: string }
  | { kind: "embed"; src: string; provider: string };

/** Accepts ordinary YouTube and Vimeo links, embed links, or a video file. */
export function parseVideo(url: string): VideoSource {
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { kind: "file", src: url };

  const youtube = url.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/,
  );
  if (youtube) {
    return {
      kind: "embed",
      provider: "YouTube",
      src: `https://www.youtube-nocookie.com/embed/${youtube[1]}?autoplay=1&rel=0`,
    };
  }

  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  if (vimeo) {
    const hash = vimeo[2] ? `&h=${vimeo[2]}` : "";
    return {
      kind: "embed",
      provider: "Vimeo",
      src: `https://player.vimeo.com/video/${vimeo[1]}?autoplay=1&dnt=1${hash}`,
    };
  }

  return { kind: "embed", provider: "the video host", src: url };
}
