"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import Image from "next/image";
import "swiper/css";

export default function SimpleSwipe({ project, withVid }) {
    // Screenshots come from the project repo (.skepr_res/screenshots),
    // with the bundled images as the fallback — see src/lib/projects.js
    let images = project.shots || [];
    if (!withVid && images.length) images = images.slice(1);

    if (!images.length) return null;

    return (
        <Swiper
            className="w-[90%] mx-20! my-10! mb-5! max-md:mx-5!"
            loop={true}
            grabCursor={true}
            spaceBetween={10}
            slidesPerView={2}
            autoplay={{
                delay: 5000,
                disableOnInteraction: false,
            }}
            breakpoints={{
                740: { slidesPerView: 3 },
                840: { slidesPerView: 4 },
                1024: {
                    spaceBetween: 20,
                    slidesPerView:
                        images.length > 5
                            ? 5
                            : images.length > 3
                            ? images.length - 1
                            : images.length,
                },
            }}
            modules={[Autoplay]}
        >
            {images.map((item, i) => (
                <SwiperSlide key={i}>
                    <Image
                        alt={`${project.name} skepr محمد سكيبر`}
                        src={item}
                        width={250}
                        height={250}
                        className="rounded-3xl object-cover w-full"
                    />
                </SwiperSlide>
            ))}
        </Swiper>
    );
}
