import Header from "@/components/header";
import Image from "next/image";
import Link from "next/link";

/**
 * Hero. The name sits in the flow above the portrait instead of being an SVG
 * laid across the photo, so it never covers his face and never runs off the
 * edge on a phone. Positioning line and the two calls to action live here
 * because this is the only screen a visitor is guaranteed to see.
 */
export default function First() {
    return (
        <section id="first" className="relative">
            <Header />

            <div className="hero-copy">
                <Image
                    src="/imgs/myname.svg"
                    alt="محمد سيد سكيبر"
                    width={1052}
                    height={214}
                    className="hero-name"
                />

                <p className="max-w-xl text-lg text-gray-200 max-md:max-w-[90%] max-md:text-base">
                    مطوّر Flutter و Next.js، وبنيت «حُضور»: تطبيق الحضور
                    والاختبارات في كلية جامعية.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Link
                        href="/Work"
                        className="rounded-full bg-white px-7 py-3 text-base font-bold text-[#171717] transition-colors hover:bg-white/85"
                    >
                        شوف أعمالي
                    </Link>
                    <Link
                        href="/#Contact"
                        className="GlassBG rounded-full px-7 py-3 text-base font-bold transition-colors hover:border-white/30"
                    >
                        تواصل معي
                    </Link>
                </div>
            </div>

            <div className="me">
                <Image
                    src="/imgs/me.webp"
                    width={913}
                    height={1450}
                    sizes="(max-width: 768px) 90vw, 520px"
                    alt="محمد سيد، مطور ويب وتطبيقات Flutter"
                    priority
                />
            </div>
        </section>
    );
}
