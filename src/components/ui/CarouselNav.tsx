import { ChevronLeft, ChevronRight } from "lucide-react";

/** Round arrow button used by every carousel and lightbox on the site. */
export const NAV_BTN =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/60 text-white/80 backdrop-blur-sm transition hover:border-cat-orange hover:text-cat-orange";

export const NavArrow = ({
    dir,
    onClick,
    label,
    className = "",
}: {
    dir: "prev" | "next";
    onClick: (e: React.MouseEvent) => void;
    label: string;
    className?: string;
}) => (
    <button type="button" onClick={onClick} className={`${NAV_BTN} ${className}`} aria-label={label}>
        {dir === "prev" ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
    </button>
);

/** Prev / dots / next row under a carousel, so nothing sits on top of covers or thumbnails. */
const CarouselNav = ({
    count,
    index,
    onSelect,
    onPrev,
    onNext,
    labels,
    className = "mt-4 short:mt-2",
}: {
    count: number;
    index: number;
    onSelect: (i: number) => void;
    onPrev: () => void;
    onNext: () => void;
    labels?: string[];
    className?: string;
}) => (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
        <NavArrow dir="prev" onClick={onPrev} label="Previous" />
        <div className="flex gap-2">
            {Array.from({ length: count }, (_, idx) => (
                <button
                    key={idx}
                    type="button"
                    onClick={() => onSelect(idx)}
                    className={`h-2 rounded-full transition-all ${idx === index ? "w-6 bg-cat-orange" : "w-2 bg-white/20 hover:bg-white/40"}`}
                    aria-label={labels?.[idx] ? `Show ${labels[idx]}` : `Go to ${idx + 1}`}
                />
            ))}
        </div>
        <NavArrow dir="next" onClick={onNext} label="Next" />
    </div>
);

export default CarouselNav;
