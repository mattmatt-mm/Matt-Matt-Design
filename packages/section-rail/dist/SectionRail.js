"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import { useRef, useState } from "react";
/** The inner 32px of the default 160px rail opens the headings. */
const SNAP_ZONE_FRACTION = 0.2;
const VERTICAL_APPROACH_FRACTION = 0.25;
const PREVIEW_SPREAD = 0.5;
export function SectionRail({ sections, current, covered = false, label = "Sections", className, onNavigate, ref, }) {
    const [showLabels, setShowLabels] = useState(false);
    const touchTap = useRef(false);
    if (sections.length < 2)
        return null;
    function trackPointer(event) {
        if (event.pointerType !== "mouse" || showLabels || covered)
            return;
        const rail = event.currentTarget;
        const { top, right, bottom, width, height } = rail.getBoundingClientRect();
        const horizontalDepth = (right - event.clientX) / (width * (1 - SNAP_ZONE_FRACTION));
        const verticalDistance = Math.min(event.clientY - top, bottom - event.clientY);
        const verticalDepth = verticalDistance / (height * VERTICAL_APPROACH_FRACTION);
        const approach = Math.max(0, Math.min(1, horizontalDepth, verticalDepth));
        // Keep the preview close to linear, with a little resistance near the snap.
        const spread = PREVIEW_SPREAD * (approach + 0.24 * approach * (1 - approach));
        rail.toggleAttribute("data-approaching", true);
        rail.style.setProperty("--section-rail-pointer-progress", String(spread));
        rail.style.setProperty("--section-rail-pointer-track", `${spread}fr`);
        if (approach === 1)
            setShowLabels(true);
    }
    function resetPointer(event) {
        const rail = event.currentTarget;
        rail.removeAttribute("data-approaching");
        rail.style.removeProperty("--section-rail-pointer-progress");
        rail.style.removeProperty("--section-rail-pointer-track");
        setShowLabels(false);
    }
    return (_jsx("nav", { ref: ref, "aria-label": label, className: className ? `section-rail ${className}` : "section-rail", "data-covered": covered ? "" : undefined, "data-labels": showLabels ? "" : undefined, style: { "--section-rail-count": sections.length }, tabIndex: -1, onPointerEnter: trackPointer, onPointerMove: trackPointer, onPointerLeave: resetPointer, onPointerDown: (event) => {
            touchTap.current = event.pointerType === "touch";
        }, onPointerCancel: () => { touchTap.current = false; }, onClick: (event) => {
            if (!touchTap.current)
                return;
            touchTap.current = false;
            // Open after the tap so it cannot activate a newly revealed link.
            if (!event.currentTarget.matches(":focus-within")) {
                event.currentTarget.focus({ preventScroll: true });
            }
        }, children: _jsx("ul", { children: sections.map(({ id, text }) => (_jsx("li", { children: _jsx("a", { href: `#${id}`, "aria-current": id === current ? "location" : undefined, onClick: onNavigate ? (event) => onNavigate(id, event) : undefined, children: _jsx("span", { className: "section-rail-label", children: text }) }) }, id))) }) }));
}
