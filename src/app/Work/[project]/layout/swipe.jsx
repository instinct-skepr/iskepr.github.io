"use client";

import Image from "next/image";

/**
 * Screenshot strip for a project page.
 *
 * Every screenshot the project has is rendered, in the order the repo lists
 * them, and the row scrolls sideways. The previous Swiper carousel only put a
 * window of slides in the DOM (Swiper sizes that window from slidesPerView),
 * so a repo with eight screenshots reached the page as two or three.
 */
export default function SimpleSwipe({ project, withVid }) {
    // Screenshots come from the project repo (.skepr_res/screenshots),
    // with the bundled images as the fallback — see src/lib/projects.js
    let images = project.shots || [];

    // The hero already shows the first screenshot when there is no video.
    if (!withVid && images.length) images = images.slice(1);

    if (!images.length) return null;

    return (
        <div className="w-[90%] mx-20! my-10! mb-5! max-md:mx-5!">
            <div
                className="flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory"
                style={{ scrollbarWidth: "thin" }}
            >
                {images.map((item, i) => (
                    <Image
                        key={i}
                        alt={`${project.name} skepr محمد سكيبر`}
                        src={item}
                        width={250}
                        height={250}
                        className="rounded-3xl object-cover shrink-0 w-[46%] sm:w-[30%] lg:w-[18.5%] snap-center"
                    />
                ))}
            </div>
        </div>
    );
}
