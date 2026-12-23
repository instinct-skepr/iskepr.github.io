"use client";

import Image from "next/image";

// شريط سكرينشوتس المشروع: بيعرض كل الصور بترتيب الريبو وعرض الكارت بيتبع عددهم
export default function SimpleSwipe({ project, withVid }) {
    // الصور من ريبو المشروع ولو مفيش بنرجع لصور الموقع
    let images = project.shots || [];

    // الهيرو بيعرض أول صورة لما مفيش فيديو
    if (!withVid && images.length) images = images.slice(1);

    if (!images.length) return null;

    const sizing =
        images.length === 1
            ? "w-[88%] sm:w-[68%] lg:w-[56%]"
            : images.length === 2
            ? "w-[48%] sm:w-[47%] lg:w-[46%]"
            : images.length === 3
            ? "w-[46%] sm:w-[30%] lg:w-[31%]"
            : images.length === 4
            ? "w-[46%] sm:w-[30%] lg:w-[23%]"
            : "w-[46%] sm:w-[30%] lg:w-[18.5%]";

    const alignment = images.length <= 2 ? "justify-center" : "justify-start";

    return (
        <div className="w-[90%] max-w-full mx-20! my-10! mb-5! max-md:mx-5!">
            <div
                tabIndex={0}
                role="region"
                aria-label={`سكرينشوتس ${project.name}`}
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
