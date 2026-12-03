"use client";

import { usePathname } from "next/navigation";
import { profilePath } from "@/lib/site";
import { isV2Path, v2Href } from "@/lib/site-version";

export function TestimonialLink({ slug, name }: { slug: string; name: string }) {
  const path = usePathname();
  const href = `${profilePath}#comment-${slug}`;

  // A native fragment navigation lets the profile lay out the target before
  // the browser scrolls to it, even with the animated comment track enabled.
  return <a href={isV2Path(path) ? v2Href(href) : href}>{name}</a>;
}
