import { ytThumbProps } from "@/config/youtubeThumb";
import { useState, useEffect, useRef } from "react";
import React from "react";
import { useLanguage } from "@/i18n/LanguageContext";

export interface LiveVideo {
    id: string;
    title: string;
    venue: string;
    thumbnail: string;
}

// YouTube thumbnails: HD first, with fallbacks handled by ytThumbProps.
const yt = (id: string) => `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`;

// EPK spotlight: a mix of shows (not just the latest one), so bookers see the band across different stages.
// Only public videos; the full archive lives on the YouTube channel (button below).
const raw = [
    { id: "dDYpZM_cKG0", title: "FLASHBACK!", venue: "Märchenbazar, Munich · Nov 2026" },
    { id: "AM9d46YrdaM", title: "Can't Stop", venue: "Alte Utting, Munich · Jun 2026" },
    { id: "dWhzsrdGyko", title: "Full Show", venue: "Woodstock Party, Renazzo · Jul 2026" },
    { id: "wMPE1ZkbLU0", title: "Beggin", venue: "Märchenbazar, Munich · Nov 2026" },
    { id: "edZZoAsVDcA", title: "Smooth", venue: "Alte Utting, Munich · Jun 2026" },
];

// Thumbnail is derived from the id, so it can never mismatch the video
export const liveVideos: LiveVideo[] = raw.map((v) => ({ ...v, thumbnail: yt(v.id) }));

const translations = {
    en: { reel: "Live Video Reels", headline: "WATCH US PLAY", all: "Watch all our shows on YouTube" },
    de: { reel: "Live-Video-Reels", headline: "UNSERE LIVE-SHOWS", all: "Alle Shows auf YouTube" },
};

const getVisibleCount = () => {
    if (typeof window === "undefined") return 1;
    if (window.innerWidth < 640) return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
};

interface VideoCarouselProps {
    onVideoSelect: (embedUrl: string) => void;
}

const MIN_SWIPE = 50;

const VideoCarousel = ({ onVideoSelect }: VideoCarouselProps) => {
    const { lang } = useLanguage();
    const t = translations[lang];

    const [startIdx, setStartIdx] = useState(0);
    // Start at 1 (= what the static HTML renders) and measure after mount, to avoid a hydration mismatch.
    const [visibleCount, setVisibleCount] = useState(1);

    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    const prev = () => setStartIdx((i) => (i - 1 + liveVideos.length) % liveVideos.length);
    const next = () => setStartIdx((i) => (i + 1) % liveVideos.length);

    useEffect(() => {
        const handleResize = () => setVisibleCount(getVisibleCount());
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const handleTouchStart = (e: React.TouchEvent) => {
        touchEndX.current = null;
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (touchStartX.current === null || touchEndX.current === null) return;
        const distance = touchStartX.current - touchEndX.current;
        if (distance > MIN_SWIPE) next();
        else if (distance < -MIN_SWIPE) prev();
        touchStartX.current = null;
        touchEndX.current = null;
    };

    const visibleVideos = Array.from({ length: visibleCount }, (_, i) =>
        liveVideos[(startIdx + i) % liveVideos.length]
    );

    return (
        <section className="flex w-full flex-col items-center justify-center">
            <p className="mb-1 text-center text-xs uppercase tracking-[0.25em] text-cat-orange sm:mb-3 sm:text-sm">
                {t.reel}
            </p>
            <h3 className="mb-4 text-center text-2xl font-bold tracking-wide sm:mb-8 short:sm:mb-4 sm:text-3xl md:text-2xl">
                {t.headline}
            </h3>

            <div className="relative flex w-full max-w-5xl items-center justify-center px-11 sm:px-12">
                <button
                    onClick={prev}
                    className="absolute left-0 z-30 rounded-full bg-black/60 p-3 text-white backdrop-blur-sm transition hover:bg-cat-orange/80"
                    aria-label="Previous videos"
                >
                    ‹
                </button>

                <div
                    className="flex w-full items-center justify-center"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <div className="mx-auto grid w-full max-w-sm max-sm:xshort:max-w-[16rem] grid-cols-1 justify-items-center gap-4 sm:max-w-none sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                        {visibleVideos.map((video) => (
                            <div
                                key={video.id}
                                onClick={() =>
                                    onVideoSelect(`https://www.youtube.com/embed/${video.id}?autoplay=1`)
                                }
                                className="relative flex w-full flex-col rounded-2xl overflow-hidden bg-white/[0.02] border border-white/10 p-1.5 cursor-pointer group shadow-xl transition-transform duration-300 hover:scale-[1.02] select-none"
                            >
                                <div className="pointer-events-none absolute inset-0 z-20 m-1 rounded-2xl border border-dashed border-white/5 transition group-hover:border-cat-orange/30" />

                                {/* The thumbnail carries its own title text: show it whole (16:9, no crop, no overlay). */}
                                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
                                    <img
                                        {...ytThumbProps(video.id)}
                                        alt={`${video.title} – Last Cats on Earth live at ${video.venue}`}
                                        loading="lazy"
                                        decoding="async"
                                        draggable={false}
                                        className="pointer-events-none h-full w-full object-cover"
                                    />
                                </div>

                                <div className="flex items-center gap-3 px-2.5 pb-2.5 pt-3 text-left">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/60 transition group-hover:border-cat-orange group-hover:bg-cat-orange">
                                        <svg className="ml-0.5 h-4 w-4 fill-white" viewBox="0 0 24 24" aria-hidden="true">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    </span>
                                    <span className="min-w-0">
                                        <h4 className="truncate text-base font-bold uppercase tracking-wide text-white">
                                            {video.title}
                                        </h4>
                                        <p className="mt-0.5 truncate text-[10px] uppercase tracking-widest text-cat-orange">
                                            {video.venue}
                                        </p>
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <button
                    onClick={next}
                    className="absolute right-0 z-30 rounded-full bg-black/60 p-3 text-white backdrop-blur-sm transition hover:bg-cat-orange/80"
                    aria-label="Next videos"
                >
                    ›
                </button>
            </div>

            <a
                href="https://www.youtube.com/@lastcatsonearth/playlists"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 short:mt-3 xshort:mt-2 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-cat-orange px-5 sm:px-6 py-3 xshort:py-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-white hover:text-black"
            >
                <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>
                {t.all}
            </a>
        </section>
    );
};

export default VideoCarousel;