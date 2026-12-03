"use client";

import { useContext } from "react";
import { GUIDED_WALKTHROUGH_LABEL, PortfolioActions } from "@/components/ai/PortfolioActions";

export function HomeWalkthrough() {
  const openAction = useContext(PortfolioActions);

  return (
    <button
      type="button"
      disabled={!openAction}
      onClick={(event) => openAction?.("walkthrough", event.currentTarget)}
    >
      {GUIDED_WALKTHROUGH_LABEL}
    </button>
  );
}
