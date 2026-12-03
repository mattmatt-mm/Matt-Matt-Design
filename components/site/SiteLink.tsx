"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { isV2Path, v2Href } from "@/lib/site-version";

type SiteLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function SiteLink({ href, ...props }: SiteLinkProps) {
  const pathname = usePathname();
  return <Link {...props} href={isV2Path(pathname) ? v2Href(href) : href} />;
}
