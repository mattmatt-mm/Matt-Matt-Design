"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentProps, useContext } from "react";
import { OpenDetail } from "@/components/effects/DetailTransition";
import { isV2Path, v2Href } from "@/lib/site-version";

type SiteLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function SiteLink({ href, onNavigate, ...props }: SiteLinkProps) {
  const pathname = usePathname();
  const openDetail = useContext(OpenDetail);
  const target = isV2Path(pathname) ? v2Href(href) : href;

  return (
    <Link
      {...props}
      href={target}
      onNavigate={onNavigate ?? ((event) => {
        if (props.scroll !== false && !props.as && openDetail?.(target, props.replace)) event.preventDefault();
      })}
    />
  );
}
