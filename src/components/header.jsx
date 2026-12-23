"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
    { href: "/Work", label: "أعمالي" },
    { href: "/#Contact", label: "التواصل" },
];

export default function Header() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-30 flex w-full items-center justify-between gap-4 bg-linear-to-b from-black/60 to-transparent px-6 py-5 text-base font-bold max-md:px-4">
            <Link
                href="/"
                className="font-[za3tar] text-2xl text-white transition-colors hover:text-(--lightgreen)"
            >
                سكِيبر
            </Link>

            <nav aria-label="التنقل" className="flex items-center gap-7 max-md:gap-4">
                {NAV.map((item) => {
                    const active =
                        item.href === "/Work" && pathname.startsWith("/Work");
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={`transition-colors hover:text-(--lightgreen) ${
                                active ? "text-(--lightgreen)" : "text-white/85"
                            }`}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}
