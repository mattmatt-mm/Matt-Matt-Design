import type { Metadata } from "next";
import type { ReactNode } from "react";
import { V2Navigation } from "@/components/site/V2Navigation";
import { getPortfolioSearchEntries } from "@/lib/content";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function V2Layout({ children }: { children: ReactNode }) {
  const entries = await getPortfolioSearchEntries();
  const titles = Object.fromEntries(entries.map(({ href, title }) => [href, title]));

  return (
    <>
      <V2Navigation titles={titles} />
      <div id="v2-content" tabIndex={-1} className={styles.content}>
        {children}
      </div>
    </>
  );
}
