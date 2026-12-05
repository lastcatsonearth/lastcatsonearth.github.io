import { useState, useRef, TouchEvent } from "react";
import { FaSpotify, FaPlay, FaPause, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useLanguage } from "@/i18n/LanguageContext";
import { useReleaseCountdown } from "@/hooks/useReleaseCountdown";
import { Link } from "react-router-dom";
import { useLocalePath } from "@/i18n/LanguageContext";
import { formatReleaseDate, releases } from "@/content/releases";

interface Track {
    src: string;
    coverSrc: string;
    title: string;
    artist: string;
    spotifyUrl?: string;
    released?: boolean;
    releaseDate?: string;
    /** ISO date-time: before it the track shows the release date, after it it plays (no redeploy needed). */
    releaseAt?: string;
    /** Song page at /music/<slug>. */
    slug?: string;
}

// Newest first, straight from content/releases.ts. Unreleased songs unlock themselves on their release date.
const tracks: Track[] = releases.map((r) => ({
    src: r.audio,
    coverSrc: r.cover,
    title: r.title,
    artist: "Last Cats on Earth",
    releaseAt: r.releaseAt,
    slug: r.slug,
    // Any Spotify link (track or single/album page): the icon must show as soon as the song is on Spotify.
    spotifyUrl: r.links.find((l) => l.label === "Spotify")?.href,
}));

const translations = {
    en: {
        category: "Our latest releases",
        allMusic: "All our music",
        release: "Out on",
        altTemplate: "cover art",
        play: "Play",
        pause: "Pause",
        spotify: "Open in Spotify",
    },
    de: {
        category: "Unsere neuesten Veröffentlichungen",
        allMusic: "Alle unsere Songs",
        release: "Erscheint am",
        altTemplate: "Cover-Artwork",
        play: "Abspielen",
        pause: "Pausieren",
        spotify: "In Spotify öffnen",
    },
};

const SinglePlayer = ({ track }: { track: Track }) => {
    const { lang } = useLanguage();
    const p = useLocalePath();
    const t = translations[lang];

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const countdown = useReleaseCountdown(track.releaseAt ?? "2000-01-01T00:00:00Z");
    const released = track.releaseAt ? countdown.released : track.released ?? true;
    const releaseDate = track.releaseAt ? formatReleaseDate(track.releaseAt, lang) : track.releaseDate;

    const togglePlay = () => {
        if (!audioRef.current || !released) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play().catch(() => { });
        }

        setIsPlaying(!isPlaying);
    };

    const formatTime = (time: number) => {
        if (isNaN(time)) return "0:00";

        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);

        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className="text-center w-full">
            <div className="relative w-full min-w-0 mx-auto rounded-3xl border border-white/10 bg-white/[0.03] p-3 shadow-2xl backdrop-blur-md">
                <audio
                    ref={audioRef}
                    src={released ? track.src : undefined}
                    onTimeUpdate={() =>
                        audioRef.current && setCurrentTime(audioRef.current.currentTime)
                    }
                    onLoadedMetadata={() =>
                        audioRef.current && setDuration(audioRef.current.duration)
                    }
                    onEnded={() => {
                        setIsPlaying(false);
                        setCurrentTime(0);
                    }}
                />

                {/* Cover fills the card: no controls on top of the artwork. */}
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white/5">
                    <img
                        src={track.coverSrc}
                        alt={`${track.title} ${t.altTemplate}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                    />

                    {!released && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="text-xs uppercase tracking-[0.2em] text-white/80 text-center px-4">
                                {t.release} {releaseDate}
                            </span>
                        </div>
                    )}
                </div>

                {/* Song information: title + artist left, Spotify right */}
                <div className="relative z-10 flex items-center gap-3 px-1 pt-4 pb-3 short:pt-2.5 short:pb-2 text-left min-w-0">
                    <div className="min-w-0 flex-1">
                        <h3 className="text-lg sm:text-xl font-black tracking-wider uppercase truncate leading-tight">
                            {track.slug ? (
                                <Link to={p(`/music/${track.slug}`)} className="hover:text-cat-orange transition-colors">
                                    {track.title}
                                </Link>
                            ) : (
                                track.title
                            )}
                        </h3>

                        <p className="text-[11px] uppercase tracking-[0.2em] text-white/45 mt-1 truncate">
                            {track.artist}
                        </p>
                    </div>
                        {track.spotifyUrl && (
                            <a
                                href={track.spotifyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-green-500 hover:text-green-400 transition-colors flex-shrink-0"
                                aria-label={t.spotify}
                            >
                                <FaSpotify size={26} />
                            </a>
                        )}
                </div>

                {/* Fixed player area */}
                <div className="h-11 w-full relative z-10">
                    {released ? (
                        <div className="h-full rounded-full bg-black/50 border border-white/5 pl-1.5 pr-4 backdrop-blur-sm flex items-center gap-3">
                            <button
                                onClick={togglePlay}
                                className="w-8 h-8 rounded-full bg-cat-orange text-black flex items-center justify-center transition-transform active:scale-95 flex-shrink-0"
                                aria-label={isPlaying ? t.pause : t.play}
                            >
                                {isPlaying ? (
                                    <FaPause size={10} />
                                ) : (
                                    <FaPlay size={10} className="ml-0.5" />
                                )}
                            </button>

                            <span className="text-[10px] font-mono text-white/40 w-7 text-left">
                                {formatTime(currentTime)}
                            </span>

                            <input
                                type="range"
                                min="0"
                                max={duration || 100}
                                value={currentTime}
                                onChange={(e) => {
                                    if (!audioRef.current) return;

                                    const time = Number(e.target.value);
                                    audioRef.current.currentTime = time;
                                    setCurrentTime(time);
                                }}
                                className="w-full h-1 accent-cat-orange appearance-none cursor-pointer"
                                style={{
                                    background: `linear-gradient(
                                        to right,
                                        #f97316 0%,
                                        #f97316 ${progress}%,
                                        rgba(255,255,255,0.1) ${progress}%,
                                        rgba(255,255,255,0.1) 100%
                                    )`,
                                }}
                            />

                            <span className="text-[10px] font-mono text-white/40 w-7 text-right">
                                {formatTime(duration)}
                            </span>
                        </div>
                    ) : (
                        <div className="h-full rounded-full bg-black/30 border border-white/5 flex items-center justify-center">
                            <span className="text-[10px] uppercase tracking-[0.2em] text-white/35">
                                {t.release} {releaseDate}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

/** Prev / dots / next under the card, so nothing sits on top of the cover art. */
const TrackNav = ({
    tracks,
    index,
    onSelect,
    onPrev,
    onNext,
}: {
    tracks: Track[];
    index: number;
    onSelect: (i: number) => void;
    onPrev: () => void;
    onNext: () => void;
}) => (
    <div className="mt-4 short:mt-2 flex items-center justify-center gap-4">
        <button
            onClick={onPrev}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-cat-orange hover:text-cat-orange"
            aria-label="Previous Track"
        >
            <FaChevronLeft size={12} />
        </button>
        <div className="flex gap-2">
            {tracks.map((track, idx) => (
                <button
                    key={track.title}
                    onClick={() => onSelect(idx)}
                    className={`h-2 rounded-full transition-all ${idx === index ? "w-6 bg-cat-orange" : "w-2 bg-white/20"}`}
                    aria-label={`Show ${track.title}`}
                />
            ))}
        </div>
        <button
            onClick={onNext}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-cat-orange hover:text-cat-orange"
            aria-label="Next Track"
        >
            <FaChevronRight size={12} />
        </button>
    </div>
);

const AudioPlayer = ({ compact = false }: { compact?: boolean }) => {
    const { lang } = useLanguage();
    const p = useLocalePath();
    const t = translations[lang];

    const [mobileTrackIndex, setMobileTrackIndex] = useState(0);

    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    const handleNext = () => {
        setMobileTrackIndex((prev) => (prev + 1) % tracks.length);
    };

    const handlePrev = () => {
        setMobileTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    };

    const handleTouchStart = (e: TouchEvent) => {
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const handleTouchMove = (e: TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (!touchStartX.current || !touchEndX.current) return;
        const distance = touchStartX.current - touchEndX.current;
        const minSwipeDistance = 50;

        if (distance > minSwipeDistance) {
            handleNext(); // Swiped left -> Next track
        } else if (distance < -minSwipeDistance) {
            handlePrev(); // Swiped right -> Previous track
        }

        touchStartX.current = null;
        touchEndX.current = null;
    };

    return (
        <section className="w-full">
            {!compact && (
                <p className="text-cat-orange uppercase tracking-[0.3em] text-sm text-center mb-8 short:mb-4">
                    {t.category}
                </p>
            )}

            {/* Compact view keeps one release visible on every device. */}
            {compact && (
                <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="mx-auto w-full max-w-[21rem] short:max-w-[15rem] xshort:max-w-[11rem] [@media(min-width:1024px)_and_(min-height:821px)]:max-w-[25rem] touch-pan-y"
                >
                    <SinglePlayer
                        track={tracks[mobileTrackIndex]}
                    />
                    <TrackNav
                        tracks={tracks}
                        index={mobileTrackIndex}
                        onSelect={setMobileTrackIndex}
                        onPrev={handlePrev}
                        onNext={handleNext}
                    />
                </div>
            )}

            {!compact && <div className="block md:hidden w-full max-w-[21rem] short:max-w-[15rem] mx-auto px-2">
                <div
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    className="touch-pan-y"
                >
                    <SinglePlayer
                        track={tracks[mobileTrackIndex]}
                    />
                </div>

                <TrackNav
                    tracks={tracks}
                    index={mobileTrackIndex}
                    onSelect={setMobileTrackIndex}
                    onPrev={handlePrev}
                    onNext={handleNext}
                />
            </div>}

            {/* Desktop / Tablet: one row, newest first, max 3 visible; older releases scroll in from the right. */}
            {!compact && <div className="hidden md:block max-w-6xl mx-auto px-4">
                <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 [scrollbar-color:#D34303_transparent] [scrollbar-width:thin]">
                    {tracks.map((track) => (
                        <div key={track.title} className="shrink-0 snap-start basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]">
                            <SinglePlayer track={track} />
                        </div>
                    ))}
                </div>
                <div className="mt-6 short:mt-3 text-center">
                    <Link to={p("/music")} className="inline-flex items-center gap-1.5 border-b border-white/30 pb-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 transition hover:border-cat-orange hover:text-cat-orange">
                        {t.allMusic} →
                    </Link>
                </div>
            </div>}
        </section>
    );
};

export default AudioPlayer;
