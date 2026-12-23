import Link from "next/link";

import Header from "@/components/header";
import Footer from "@/components/footer";

/**
 * 404. Uses the site's own shell (header, footer, palette, fonts) instead of
 * the old inline styled-jsx page, which pointed at a font path that no longer
 * existed and rendered the button text with disconnected letters.
 */
export default function NotFound() {
    return (
        <div className="page flex min-h-screen flex-col">
            <Header />

            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <p className="text-7xl font-bold text-gray-600 max-md:text-5xl">
                    404
                </p>
                <h1 className="text-3xl font-bold max-md:text-2xl">
                    الصفحة غير موجودة
                </h1>
                <p className="max-w-md text-gray-400">
                    الرابط قديم أو مكتوب غلط. ابدأ من الرئيسية، أو شوف الأعمال.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                    <Link
                        href="/"
                        className="rounded-full bg-white px-6 py-3 font-bold text-[#171717] transition-colors hover:bg-white/85"
                    >
                        الرئيسية
                    </Link>
                    <Link
                        href="/Work"
                        className="GlassBG rounded-full px-6 py-3 font-bold"
                    >
                        أعمالي
                    </Link>
                </div>
            </div>

            <Footer />
        </div>
    );
}
