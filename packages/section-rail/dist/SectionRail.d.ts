import { type MouseEvent, type Ref } from "react";
export type SectionRailItem = {
    id: string;
    text: string;
};
export type SectionRailProps = {
    sections: readonly SectionRailItem[];
    current?: string | null;
    covered?: boolean;
    label?: string;
    className?: string;
    onNavigate?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
    ref?: Ref<HTMLElement>;
};
export declare function SectionRail({ sections, current, covered, label, className, onNavigate, ref, }: SectionRailProps): import("react").JSX.Element | null;
