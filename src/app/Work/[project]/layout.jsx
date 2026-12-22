import { getProject, getProjectCards } from "@/lib/projects";
import Project from "./page";

export const revalidate = 3600;

export async function generateMetadata({ params }) {
    const { project: projectName } = await params;
    const project = await getProject(projectName);

    if (!project) {
        return { title: "مشروع غير موجود" };
    }

    const title = project.name;
    const description = project.descript + " " + project.fullDescript;
    const img = project.shots?.[0] || project.icon;

    return {
        title,
        icons: {
            icon: project.icon,
        },
        description,
        keywords:
            project.name + " " + project.tools + " " + project.fullDescript,
        openGraph: {
            title,
            description,
            type: "website",
            locale: "ar",
            images: [
                {
                    url: img,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            title,
            description,
            card: "summary_large_image",
            images: [img],
        },
    };
}

/** The suggestion block only needs card fields, not READMEs or releases. */
function toCard(project) {
    return {
        repoName: project.repoName,
        name: project.name,
        descript: project.descript,
        icon: project.icon,
        shots: project.shots?.slice(0, 1) || [],
    };
}

export default async function ProjectPage({ params }) {
    const { project: projectName } = await params;
    const project = await getProject(projectName);

    // Unknown project: don't spend a GitHub round trip on the suggestion list.
    const cards = project ? await getProjectCards() : [];

    return <Project project={project} projects={cards.map(toCard)} />;
}
