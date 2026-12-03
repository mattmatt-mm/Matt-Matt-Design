"use client";

import { SectionRail } from "@mattmattdesign/section-rail";
import { useState } from "react";
import styles from "./Library.module.css";

const sections = [
  { id: "overview", text: "Overview", body: "The longer marker shows which section is open." },
  { id: "approach", text: "Approach", body: "The lines spread as the pointer moves closer." },
  { id: "snap", text: "Elastic snap", body: "Past the threshold, the rows open and the headings come into focus." },
  { id: "keyboard", text: "Keyboard", body: "Tab into the rail to reveal the links. Press Enter to choose one." },
];

export function SectionRailExample() {
  const [active, setActive] = useState(sections[0].id);
  const section = sections.find(({ id }) => id === active) ?? sections[0];

  return (
    <div className={styles.railExample}>
      <SectionRail
        sections={sections}
        current={active}
        label="Example sections"
        onNavigate={(id, event) => {
          event.preventDefault();
          setActive(id);
        }}
      />
      <div className={styles.railExampleContent} aria-live="polite">
        <h2 className="text-section font-bold">{section.text}</h2>
        <p>{section.body}</p>
      </div>
    </div>
  );
}
