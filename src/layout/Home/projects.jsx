import FeaturedProject from "@/components/featuredProject";
import ProjectCard from "@/components/projectCard";

/**
 * The work section. Projects flagged with a numeric `featured` rank in
 * src/data/projects.json become full-width rows (in rank order), the rest go
 * in a grid. No carousel: nothing is hidden behind a swipe or clipped at the
 * edge, and the page shows every project the data file lists.
 */
export default function Projects({ projects = [] }) {
    const picks = projects
        .filter((project) => Number.isFinite(project.featured))
        .sort((a, b) => a.featured - b.featured)
        .slice(0, 2);

    const featured = picks.length ? picks : projects.slice(0, 2);
    const rest = projects.filter((project) => !featured.includes(project));

    return (
        <>
            <div className="mt-12 space-y-6">
                {featured.map((project, i) => (
                    <FeaturedProject
                        key={project.repoName}
                        project={project}
                        flip={i % 2 === 1}
                    />
                ))}
            </div>

            {rest.length ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((project) => (
                        <ProjectCard key={project.repoName} project={project} />
                    ))}
                </div>
            ) : null}
        </>
    );
}
