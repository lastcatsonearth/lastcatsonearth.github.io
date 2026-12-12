// UPCOMING shows. Add the next gig here – it then appears on the homepage, /shows and /links.
// Past dates hide themselves automatically (no need to delete them; move them to shows.ts with photos later).
import type { Lang } from "@/i18n/LanguageContext";
import type { EventDetails } from "@/content/eventSchema";
import maerchenbazarFlyer from "@/assets/flyers/maerchenbazar-2026-11-28.webp";
import kennedysFlyer from "@/assets/flyers/kennedys-2026-12-08.webp";
import bobsFlyer from "@/assets/flyers/bobs-2027-02-05.webp";

export type Gig = EventDetails & {
    /** YYYY-MM-DD */
    date: string;
    /** Optional start time, HH:MM */
    time?: string;
    title: string;
    venue: string;
    city: Record<Lang, string>;
    countryCode: string;
    /** Bandsintown event link (tickets / RSVP) */
    url: string;
    flyer?: string;
};

export const gigs: Gig[] = [
    {
        // We play last (around 23:00) after two other acts. Free entry (confirmed by Antonio).
        date: "2026-12-08",
        title: "Last Cats on Earth live",
        venue: "Kennedy's Bar & Restaurant",
        city: { de: "München", en: "Munich" },
        countryCode: "DE",
        time: "23:00",
        url: "https://www.bandsintown.com/e/109236957",
        flyer: kennedysFlyer,
        organizer: { name: "Kennedy's Bar & Restaurant" },
        address: { street: "Sendlinger-Tor-Platz 11", postalCode: "80336" },
        price: 0,
        // Bandsintown event / RSVP went live on this day
        ticketsFrom: "2026-12-03",
    },
    {
        date: "2027-02-05",
        title: "Last Cats on Earth live",
        venue: "BOB'S Kiezbar",
        city: { de: "Augsburg", en: "Augsburg" },
        countryCode: "DE",
        time: "20:30",
        endTime: "22:30",
        url: "https://www.bandsintown.com/e/109277079",
        flyer: bobsFlyer,
        organizer: { name: "BOB'S Augsburg", url: "https://bobs.de/" },
        address: { street: "Ulmer Str. 43", postalCode: "86154" },
        // Announced on the site and on bobs.de on this day
        ticketsFrom: "2026-12-01",
        // Free entry (confirmed by Antonio, 2026-12-03)
        price: 0,
    },
    {
        date: "2026-11-28",
        title: "Märchenbazar",
        venue: "Olympiapark Süd",
        city: { de: "München", en: "Munich" },
        countryCode: "DE",
        time: "19:30",
        url: "https://www.bandsintown.com/e/108894107",
        flyer: maerchenbazarFlyer,
        price: 0,
        endTime: "21:30",
        organizer: { name: "Märchenbazar München", url: "https://www.munich.travel/pois/maerkte-feste/maerchenbazar-muenchen" },
        ticketsFrom: "2026-10-19",
    },
];

/** Gigs from today on, soonest first. */
export const upcomingGigs = (today = new Date()) => {
    const todayStr = today.toISOString().slice(0, 10);
    return gigs.filter((g) => g.date >= todayStr).sort((a, b) => a.date.localeCompare(b.date));
};

/** "Sa., 28. Nov. 2026" / "Sat, 28 Nov 2026" */
export const formatGigDate = (date: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" }) =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB", { ...opts, timeZone: "UTC" });
