import AudioPlayer from "./AudioPlayer";
import BookingForm from "./BookingForm";
import PhotoGallery from "./PhotoGallery";
import VideoCarousel from "./VideoCarousel";
import VideoMarquee from "./VideoMarquee";
import Footer from "@/components/Footer";
import starsBg from "@/assets/stars_background.webp";
import { galleryShows } from "./bookingData";

// EPK shows only the last 2 shows with photos (latest one bigger); the rest lives in /shows.
const epkGalleryShows = galleryShows.filter((s) => s.photos.length > 0).slice(0, 2);
import BookingHeader from "./BookingHeader";
import { PressDownloads } from "./PressKit";
import { useLanguage } from "@/i18n/LanguageContext";

const SNAP_SECTION = "flex h-dvh w-full snap-start snap-always flex-col items-center [justify-content:safe_center] overflow-hidden px-4 sm:px-8 pt-[calc(3.5rem+clamp(0.75rem,4dvh,3rem))] pb-[clamp(1rem,4dvh,3rem)] touch-pan-y phone-landscape:h-auto phone-landscape:overflow-visible phone-landscape:pt-16 phone-landscape:pb-6";

const BookingSections = ({ onVideoSelect }: { onVideoSelect: (url: string | null) => void }) => {
    const { lang } = useLanguage();
    return (
    <div className="relative z-10 h-full w-full text-white">
        <BookingHeader />
        <div className="relative h-full bg-repeat" style={{ backgroundImage: `url(${starsBg})` }}>
            <main className="w-full h-full overflow-y-scroll snap-y snap-mandatory phone-landscape:snap-none scroll-smooth overscroll-y-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">                <h1 className="sr-only">{lang === "de" ? "Last Cats on Earth – Pressekit (EPK) der Rockband aus München" : "Last Cats on Earth – electronic press kit of the Munich rock band"}</h1>

                <section id="bio" className={SNAP_SECTION}>
                    <div className="mx-auto w-full max-w-5xl">
                        <VideoMarquee />
                    </div>
                </section>

                <section id="videos" className={SNAP_SECTION}>
                    <div className="mx-auto w-full max-w-6xl 2xl:max-w-7xl">
                        <VideoCarousel onVideoSelect={onVideoSelect} />
                    </div>
                </section>

                <section id="releases" className={SNAP_SECTION}>
                    <div className="mx-auto w-full max-w-4xl">
                        <AudioPlayer />
                    </div>
                </section>

                <section id="photos" className={SNAP_SECTION}>
                    <div className="w-full max-w-6xl mx-auto">
                    <PhotoGallery shows={epkGalleryShows} />
                </div>
                </section>

                <section id="contact" className={SNAP_SECTION}>
                    <div className="w-full max-w-xl mx-auto">
                        <BookingForm />
                    </div>
                </section>

                <section id="links" className={`${SNAP_SECTION} [justify-content:space-between]`}>
                    <div className="w-full max-w-4xl mx-auto my-auto text-center">
                        {/* Optional quick wrap or summary if needed, or leave space */}
                        <PressDownloads />
                    </div>
                    <div className="w-full max-w-4xl mx-auto pb-4">
                        <Footer compact />
                    </div>
                </section>
            </main>
        </div>
    </div>
    );
};

export default BookingSections;
