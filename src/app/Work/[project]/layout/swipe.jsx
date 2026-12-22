"use client";

import Image from "next/image";

/**
 * Screenshot strip for a project page.
 *
 * Every screenshot the project has is rendered, in the order the repo lists
 * them, and the row scrolls sideways. The card width follows the number of
 * screenshots: one or two grow to fill the row instead of leaving a hole, and
 * a single screenshot is never stretched across the whole page.
 */
export default function SimpleSwipe({ project, withVid }) {
    // Screenshots come from the project repo (.skepr_res/screenshots),
    // with the bundled images as the fallback — see src/lib/projects.js
    let images = project.shots || [];

    // The hero already shows the first screenshot when there is no video.
    if (!withVid && images.length) images = images.slice(1);

    if (!images.length) return null;

    const sizing =
        images.length === 1
            ? "w-[88%] sm:w-[68%] lg:w-[56%]"
            : images.length === 2
            ? "w-[48%] sm:w-[47%] lg:w-[46%]"
            : "w-[46%] sm:w-[30%] lg:w-[18.5%]";

    const alignment = images.length <= 2 ? "justify-center" : "justify-start";

    return (
        <div className="w-[90%] max-w-full mx-20! my-10! mb-5! max-md:mx-5!">
            <div
                className={`flex gap-3 overflow-x-auto pb-3 snap-x snap-mandatory ${alignment}`}
                style={{ scrollbarWidth: "thin" }}
            >
                {images.map((item, i) => (
                    <Image
                        key={i}
                        alt={`${project.name} skepr محمد سكيبر`}
                        src={item}
                        width={250}
                        height={250}
                        className={`rounded-3xl object-cover shrink-0 snap-center ${sizing}`}
                    />
                ))}
            </div>
        </div>
    );
}
