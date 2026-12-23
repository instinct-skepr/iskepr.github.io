import Image from "next/image";
import Link from "next/link";
import { tools } from "@/components/projectCard";

/**
 * Featured project row: a full-width block that shows the work itself
 * (screenshot, what it is, the stack) instead of a card in a carousel.
 * `flip` puts the image on the other side so two rows in a row do not look
 * like a list of identical blocks.
 */
export default function FeaturedProject({ project, flip = false }) {
    return (
        <Link
            href={`/Work/${project.repoName}`}
            className="group GlassBG block overflow-hidden rounded-[2rem] transition-colors hover:border-white/20"
        >
            <div className="grid items-stretch md:grid-cols-2">
                <div
                    className={`relative min-h-[220px] overflow-hidden md:min-h-[320px] ${
                        flip ? "md:order-2" : ""
                    }`}
                >
                    <Image
                        src={project.shots?.[0] || project.icon}
                        alt={`${project.name}، ${project.descript}`}
                        width={900}
                        height={600}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                </div>

                <div className="flex flex-col justify-center gap-4 p-7 max-md:p-5">
                    <div>
                        <p className="text-sm text-gray-500">
                            {project.projectType} · {project.date}
                        </p>
                        <h3 className="mt-1 text-4xl font-bold max-md:text-2xl">
                            {project.name}
                        </h3>
                    </div>

                    <p className="text-lg text-gray-300 max-md:text-base">
                        {project.descript}
                    </p>
                    {project.fullDescript ? (
                        <p className="line-clamp-3 text-base text-gray-400 max-md:hidden">
                            {project.fullDescript}
                        </p>
                    ) : null}

                    <div className="flex flex-wrap gap-2">
                        {tools(project, 6).map((tool) => (
                            <span
                                key={tool}
                                className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200"
                            >
                                {tool}
                            </span>
                        ))}
                    </div>

                    <span className="mt-1 inline-flex items-center gap-2 text-base font-bold text-(--lightgreen)">
                        شوف المشروع
                        <span aria-hidden="true">←</span>
                    </span>
                </div>
            </div>
        </Link>
    );
}
