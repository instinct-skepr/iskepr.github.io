"use client";
import Image from "next/image";
import Footer from "@/components/footer";
import Contact from "@/layout/Home/contact";
import links from "@/data/mylinks.json";
import First from "@/layout/Home/first";

import { useEffect, useRef, useState } from "react";
import Aos from "aos";
import "aos/dist/aos.css";
import AboutS from "@/layout/Home/about";
import Projects from "@/layout/Home/projects";
import Link from "next/link";

const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

export default function HomeView({ projects }) {
    useEffect(() => {
        Aos.init({
            disable: () => window.matchMedia(REDUCE_MOTION).matches,
        });
    }, []);

    const prograss = useRef(null);
    const linksdiv = useRef(null);
    const contactSection = useRef(null);

    const [scrollProgress, setScrollProgress] = useState(0);

    useEffect(() => {
        if (!contactSection.current) return;
        const handleScroll = () => {
            const contactTop =
                contactSection.current.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if (contactTop < windowHeight) {
                prograss.current.style.opacity = 0;
                linksdiv.current.style.opacity = 0;
            } else {
                prograss.current.style.opacity = 1;
                linksdiv.current.style.opacity = 1;
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.body.scrollHeight - window.innerHeight;
            const scrolled = (scrollTop / docHeight) * 100;
            setScrollProgress(scrolled);
        };

        window.addEventListener("scroll", updateProgress);
        return () => window.removeEventListener("scroll", updateProgress);
    }, []);

    return (
        <div className="Home page">
            <div
                ref={prograss}
                className="prograsbar GlassBG flex items-center gap-3 rounded-4xl w-3/4 p-3! fixed bottom-10 right-1/2 translate-x-1/2 z-10"
                style={{
                    animation: "flyb 3s ease-in infinite alternate-reverse",
                }}
            >
                <Link href={"/#Contact"}>التواصل</Link>
                <div className="brog-container flex-1 h-0.5 bg-gray-500 rounded overflow-hidden">
                    <div
                        className="brog bg-green-800 h-full rounded"
                        style={{
                            width: `${scrollProgress}%`,
                            transition: "width 0.1s linear",
                        }}
                    ></div>
                </div>
            </div>

            <div
                ref={linksdiv}
                className="links flex flex-col-reverse gap-2 fixed z-20 right-7 top-[30%] transform translate-y-1/2 max-md:hidden"
            >
                {links.map((link, i) => (
                    <a
                        href={link.link}
                        target="_blank"
                        key={i}
                        aria-label={link.name || link.img.split("/").pop().replace(".svg", "")}
                    >
                        <Image src={link.img} alt="" width={30} height={30} />
                    </a>
                ))}
            </div>

            <First />
            <AboutS />

            <section id="projects" className="px-5 pt-20 pb-32 max-md:px-4">
                <h2 className="text-center text-6xl font-bold max-md:text-4xl">
                    آخر أعمالي
                </h2>
                <p className="mx-auto mt-4 max-w-2xl text-center text-lg text-gray-400">
                    مشاريع بنيتها من الصفر: تطبيقات Flutter، ومواقع Next.js،
                    وأدوات مفتوحة المصدر.
                </p>

                <Projects projects={projects} />

                <div
                    ref={contactSection}
                    className="mt-12 flex justify-center"
                >
                    <Link
                        href="/Work"
                        className="GlassBG rounded-full px-10 py-4 text-base font-bold"
                    >
                        كل الأعمال
                    </Link>
                </div>
            </section>

            <section id="Contact" className="flex flex-col justify-between">
                <Contact />
                <Footer />
            </section>
        </div>
    );
}
