import Image from "next/image";
import Link from "next/link";

import Header from "@/components/header";
import Footer from "@/components/footer";
import ProjectCard from "@/components/projectCard";
import { getProjectCards } from "@/lib/projects";

export const revalidate = 3600;

export const metadata = {
    title: "أعمالي",
    description:
        "مشاريع محمد سيد: تطبيقات Flutter، ومواقع Next.js، وأدوات مفتوحة المصدر.",
    alternates: {
        canonical: "/Work",
    },
    openGraph: {
        title: "أعمالي | محمد سيد",
        description:
            "مشاريع محمد سيد: تطبيقات Flutter، ومواقع Next.js، وأدوات مفتوحة المصدر.",
        url: "/Work",
    },
};

export default async function Work() {
    const projects = await getProjectCards();

    return (
        <div className="page flex flex-col">
            <Header />

            <div className="flex flex-col items-center px-5 pt-8 pb-14 text-center">
                <h1 className="text-7xl font-bold max-md:text-5xl">أعمالي</h1>
                <p className="mt-4 max-w-xl text-lg text-gray-400">
                    كل مشروع بنيته، من أول تطبيق Flutter إلى آخر أداة.
                </p>
            </div>

            <div className="grid gap-5 px-5 sm:grid-cols-2 lg:grid-cols-3 max-md:px-4">
                {projects.map((project) => (
                    <ProjectCard key={project.repoName} project={project} />
                ))}
            </div>

            <section className="mt-28 flex flex-col justify-between max-md:min-h-fit">
                <div className="mx-auto w-full max-w-4xl px-5 max-md:px-4">
                    <div className="flex items-center gap-5">
                        <h2 className="text-7xl font-bold max-md:text-4xl">
                            لنعمل معاً
                        </h2>
                        <span className="text-7xl font-bold text-gray-500 max-md:text-4xl">
                            الآن
                        </span>
                        <Image
                            src="/imgs/me/mecofee.webp"
                            width={80}
                            height={80}
                            alt="محمد سيد"
                            className="rounded-full"
                        />
                    </div>
                    <hr className="my-6" />
                    <Link
                        href="/#Contact"
                        className="GlassBG inline-block rounded-full px-8 py-4 text-lg font-bold"
                    >
                        تواصل معي
                    </Link>
                </div>
                <Footer />
            </section>
        </div>
    );
}
