import type { CSSProperties, ReactNode } from "react";
import { SiteSquircle } from "@/components/SiteSquircle";
import styles from "./V2Navigation.module.css";

export function TabFace({ icon, label }: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <span className={styles.tabFace} aria-hidden="true">
      <span className={styles.tabHighlight}>
        {["start", "end"].map((edge) => (
          <span className={styles.highlightEdge} key={edge}>
            <SiteSquircle asChild cornerRadius={4} width={28} height={28}>
              <span />
            </SiteSquircle>
          </span>
        ))}
      </span>
      <span className={styles.iconBox}>{icon}</span>
      <span className={styles.tabLabelSlot}>
        <span className={styles.tabLabel}>
          <span className={styles.tabText}>
            {Array.from(label, (letter, index) => (
              <span
                className={styles.tabLetter}
                key={index}
                style={{ "--letter-delay": `${36 + index * 20}ms` } as CSSProperties}
              >
                {letter}
              </span>
            ))}
          </span>
        </span>
      </span>
    </span>
  );
}
