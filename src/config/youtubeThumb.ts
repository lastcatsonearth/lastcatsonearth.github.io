import type { SyntheticEvent } from "react";

// YouTube thumbnails, sharpest first. A missing maxres image comes back as a 120×90 grey
// placeholder (status 200) or a 404, so we step down the list until a real image loads.
const chain = (id: string) => [
    `https://i.ytimg.com/vi_webp/${id}/maxresdefault.webp`, // 1280×720
    `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`, // 1280×720
    `https://i.ytimg.com/vi/${id}/sddefault.jpg`, // 640×480
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, // 480×360, always there
];

export const ytThumb = (id: string) => chain(id)[0];

const step = (img: HTMLImageElement, id: string) => {
    const list = chain(id);
    const i = list.indexOf(img.src);
    if (i === -1) return;
    if (i < list.length - 1) img.src = list[i + 1];
};

/** Spread onto an <img>: src = best thumbnail, with automatic fallback to lower resolutions. */
export const ytThumbProps = (id: string) => ({
    src: ytThumb(id),
    onLoad: (e: SyntheticEvent<HTMLImageElement>) => {
        if (e.currentTarget.naturalWidth <= 120) step(e.currentTarget, id);
    },
    onError: (e: SyntheticEvent<HTMLImageElement>) => step(e.currentTarget, id),
});
