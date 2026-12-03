import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useLanguage, useLocalePath } from "@/i18n/LanguageContext";
import PhotoGalleryGrid from "./PhotoGallery/PhotoGalleryGrid";
import PhotoLightbox from "./PhotoGallery/PhotoLightbox";
import { photoGalleryTranslations } from "./PhotoGallery/photoGallery.constants";
import type { PhotoSelection, ShowGallery } from "./PhotoGallery/photoGallery.types";

interface PhotoGalleryProps {
    shows: ShowGallery[];
}

const PhotoGallery = ({ shows }: PhotoGalleryProps) => {
    const { lang } = useLanguage();
    const t = photoGalleryTranslations[lang];
    const p = useLocalePath();
    const [activeSelection, setActiveSelection] = useState<PhotoSelection | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Stato per ritardare il rendering pesante della griglia ed eliminare il lag allo scroll
    const [isReadyToRender, setIsReadyToRender] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsReadyToRender(true);
        }, 300); // 300ms di margine per permettere allo snap di completarsi in modo fluido
        return () => clearTimeout(timer);
    }, []);

    const currentShow = activeSelection !== null ? shows[activeSelection.showIdx] : null;
    const lightboxShow = useMemo(
        () => (currentShow ? { ...currentShow, photos: currentShow.fullPhotos } : null),
        [currentShow]
    );

    useEffect(() => {
        if (!activeSelection || !currentShow) return;

        const list = currentShow.fullPhotos;
        const total = list.length;
        new Image().src = list[(activeSelection.photoIdx + 1) % total];
        new Image().src = list[(activeSelection.photoIdx - 1 + total) % total];
    }, [activeSelection, currentShow]);

    const moveSelection = useCallback((direction: 1 | -1) => {
        if (!activeSelection || !currentShow) return;
        setIsLoading(true);
        setActiveSelection({
            showIdx: activeSelection.showIdx,
            photoIdx: (activeSelection.photoIdx + direction + currentShow.photos.length) % currentShow.photos.length,
        });
    }, [activeSelection, currentShow]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (activeSelection === null) return;
            if (e.key === "ArrowLeft") moveSelection(-1);
            else if (e.key === "ArrowRight") moveSelection(1);
            else if (e.key === "Escape") setActiveSelection(null);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [activeSelection, currentShow, moveSelection]);

    return (
        <section className="pt-12 pb-6">
            <p className="text-cat-orange uppercase tracking-[0.25em] text-xs mb-2 text-center">
                {t.category}
            </p>
            <h3 className="text-2xl md:text-3xl font-bold text-center mb-10 tracking-wide">
                {t.headline}
            </h3>

            {isReadyToRender ? (
                <PhotoGalleryGrid
                    shows={shows}
                    translations={t}
                    onPhotoSelect={(selection) => {
                        setIsLoading(true);
                        setActiveSelection(selection);
                    }}
                />
            ) : (
                <div className="h-64 flex items-center justify-center text-white/30 text-xs uppercase tracking-widest">
                    Loading gallery...
                </div>
            )}

            <div className="mt-8 flex justify-center">
                <Link
                    to={p("/shows")}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-white/80 transition hover:border-cat-orange hover:text-cat-orange"
                >
                    {t.viewAll} <ArrowUpRight className="h-4 w-4" />
                </Link>
            </div>

            {activeSelection !== null && currentShow && (
                <PhotoLightbox
                    show={lightboxShow}
                    selection={activeSelection}
                    translations={t}
                    isLoading={isLoading}
                    onClose={() => setActiveSelection(null)}
                    onPrevious={() => moveSelection(-1)}
                    onNext={() => moveSelection(1)}
                    onImageLoad={() => setIsLoading(false)}
                />
            )}
        </section>
    );
};

export type { ShowGallery };
export default PhotoGallery;