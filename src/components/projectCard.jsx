import Image from "next/image";
import Link from "next/link";

/** Stack pills, capped so a card never turns into a wall of words. */
export function tools(project, max = 5) {
    return (project.tools || "")
        .split(" ")
        .filter(Boolean)
        .slice(0, max);
}

/** Grid card: one project, used on the home page and on /Work. */
export default function ProjectCard({ project }) {
    return (
        <Link
            href={`/Work/${project.repoName}`}
            className="group GlassBG relative block overflow-hidden rounded-3xl transition-transform duration-300 hover:-translate-y-1"
        >
            <div className="relative h-52 w-full overflow-hidden">
                <Image
                    src={project.shots?.[0] || project.icon}
                    alt={`${project.name}، ${project.descript}`}
                    width={640}
                    height={360}
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#171717] via-[#171717]/20 to-transparent" />
            </div>

            <div className="p-5">
                <h3 className="text-2xl font-bold">{project.name}</h3>
                <p className="mt-1 text-base text-gray-300">{project.descript}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                    {tools(project).map((tool) => (
                        <span
                            key={tool}
                            className="rounded-full bg-white/10 px-3 py-1 text-xs text-gray-200"
                        >
                            {tool}
                        </span>
                    ))}
                </div>

                <p className="mt-3 text-sm text-gray-500">{project.date}</p>
            </div>
        </Link>
    );
}
