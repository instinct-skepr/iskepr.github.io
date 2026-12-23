"use client";
import Image from "next/image";
import links from "@/data/mylinks.json";

export default function Footer() {
    return (
        <footer className="flex items-center justify-between px-10! pb-5! max-md:flex-col-reverse max-md:gap-2">
            <h2 className="text-lg text-gray-400 max-md:text-base">
                © 2026 محمد سيد · skepr.me
            </h2>
            <div className="links flex gap-2">
                {links.map((link, i) => (
                    <a
                        href={link.link}
                        target="_blank"
                        rel="me"
                        key={i}
                        aria-label={link.name || link.img.split("/").pop().replace(".svg", "")}
                    >
                        <Image src={link.img} alt="" width={35} height={35} />
                    </a>
                ))}
            </div>
        </footer>
    );
}
