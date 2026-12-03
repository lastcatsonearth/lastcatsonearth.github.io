// Builds schema.org MusicEvent JSON-LD for gigs (upcoming) and shows (past).
// Google Search Console flags missing price / priceCurrency / validFrom / organizer / endDate / description,
// so fill price, ticketsFrom, organizer and address in gigs.ts for every upcoming gig (the build warns if not).
import { SITE_NAME, SITE_URL } from "@/config/site";

export type EventDetails = {
    /** Ticket price in EUR. 0 = free entry. Leave out if unknown. */
    price?: number;
    /** YYYY-MM-DD when tickets / RSVP opened (Google "validFrom") */
    ticketsFrom?: string;
    /** Ticket status, defaults to "InStock" */
    availability?: "InStock" | "SoldOut" | "PreOrder";
    /** Who runs the event (festival, venue, club) */
    organizer?: { name: string; url?: string };
    /** End time, HH:MM. Use endDate too if the show ends after midnight. */
    endTime?: string;
    /** YYYY-MM-DD, only needed if the event ends on a later day */
    endDate?: string;
    /** Venue street address (Google recommends streetAddress + postalCode) */
    address?: { street: string; postalCode: string };
};

/** Assumed show length when endTime is unknown (Google wants an endDate after startDate). */
const DEFAULT_DURATION_H = 3;

/** "+01:00" / "+02:00" for Europe/Berlin on that day (handles summer time). */
const tzOffset = (date: string) => {
    const s = new Date(`${date}T12:00:00Z`).toLocaleString("en-US", { timeZone: "Europe/Berlin", timeZoneName: "longOffset" });
    return s.match(/GMT([+-]\d{2}:\d{2})/)?.[1] ?? "+01:00";
};

const isoDateTime = (date: string, time?: string) => (time ? `${date}T${time}:00${tzOffset(date)}` : date);

/** start + hours, as an ISO date-time in Europe/Berlin (rolls over midnight correctly). */
const addHours = (date: string, time: string, hours: number) => {
    const end = new Date(new Date(isoDateTime(date, time)).getTime() + hours * 3600_000);
    const local = end.toLocaleString("sv-SE", { timeZone: "Europe/Berlin" }); // "YYYY-MM-DD HH:MM:SS"
    const [d, t] = local.split(" ");
    return isoDateTime(d, t.slice(0, 5));
};

const endOf = (e: { date: string; time?: string; endTime?: string; endDate?: string }) => {
    if (e.endTime) return isoDateTime(e.endDate ?? e.date, e.endTime);
    if (e.time) return addHours(e.date, e.time, DEFAULT_DURATION_H);
    return e.endDate ?? e.date;
};

type EventInput = EventDetails & {
    title: string;
    description: string;
    /** YYYY-MM-DD (or YYYY-MM for old shows without a known day) */
    date: string;
    /** Start time, HH:MM */
    time?: string;
    venue: string;
    city: string;
    countryCode: string;
    image: string;
    /** Page or event link */
    url: string;
    /** Ticket link, defaults to url */
    ticketUrl?: string;
};

export const musicEventJsonLd = (e: EventInput) => {
    // Upcoming gigs should carry everything Google's Events report asks for: say so at build time.
    if (/^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.date >= new Date().toISOString().slice(0, 10)) {
        const missing = [e.price === undefined && "price", !e.ticketsFrom && "ticketsFrom", !e.organizer && "organizer", !e.address && "address"].filter(Boolean);
        if (missing.length) console.warn(`[eventSchema] ${e.date} ${e.venue}: missing ${missing.join(", ")} (Search Console will flag it)`);
    }
    return {
        "@context": "https://schema.org",
        "@type": "MusicEvent",
        name: `${SITE_NAME} – ${e.title}`,
        description: e.description,
        startDate: isoDateTime(e.date, e.time),
        endDate: endOf(e),
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: {
            "@type": "Place",
            name: e.venue,
            address: {
                "@type": "PostalAddress",
                ...(e.address && { streetAddress: e.address.street, postalCode: e.address.postalCode }),
                addressLocality: e.city,
                addressCountry: e.countryCode,
            },
        },
        image: e.image.startsWith("http") ? e.image : `${SITE_URL}${e.image}`,
        url: e.url,
        ...(e.price === 0 && { isAccessibleForFree: true }),
        offers: {
            "@type": "Offer",
            url: e.ticketUrl ?? e.url,
            availability: `https://schema.org/${e.availability ?? "InStock"}`,
            ...(e.price !== undefined && { price: e.price, priceCurrency: "EUR" }),
            ...(e.ticketsFrom && { validFrom: isoDateTime(e.ticketsFrom, "00:00") }),
        },
        ...(e.organizer && { organizer: { "@type": "Organization", name: e.organizer.name, url: e.organizer.url ?? e.url } }),
        performer: { "@type": "MusicGroup", "@id": `${SITE_URL}/#musicgroup`, name: SITE_NAME, url: `${SITE_URL}/` },
    };
};
