import { ogImage, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = site.seo.title;
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kicker: `ISSUE NO. ${site.edition}`,
    title: site.hero.headline.join(" "),
    footer: new URL(site.author.website).host,
  });
}
