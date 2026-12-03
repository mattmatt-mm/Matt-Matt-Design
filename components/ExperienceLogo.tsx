import Image from "next/image";
import { SiteSquircle } from "@/components/SiteSquircle";
import styles from "./ExperienceLogo.module.css";

const companyLogos: Record<string, string | undefined> = {
  "hkust-ais": "/images/experience/hkust-ais/logo.png",
  "bowtie-jp-health": "/images/experience/bowtie-jp-health/logo.png",
  kedonia: "/images/comments/kedonia.svg",
  "project-melo": "/images/experience/project-melo/logo.png",
  "incipe-workspace": "/images/experience/incipe-workspace/logo.png",
};

export function ExperienceLogo({ slug, title, size = 24 }: {
  slug: string;
  title: string;
  size?: 16 | 24;
}) {
  const logo = companyLogos[slug];

  return (
    <SiteSquircle asChild cornerRadius={2}>
      <span className={styles.logo} data-company={slug} data-size={size} aria-hidden="true">
        {logo ? (
          <Image src={logo} alt="" width={size} height={size} />
        ) : (
          title.split(/\s+/).slice(0, 2).map((word) => word[0]).join("")
        )}
      </span>
    </SiteSquircle>
  );
}
