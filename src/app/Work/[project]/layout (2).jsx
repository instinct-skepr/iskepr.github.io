import { getNextProjectCard, getProject } from "@/lib/projects";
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
    // A pre-rendered 1200x630 JPEG per project (public/imgs/og). Falls back to
    // the icon for a project that does not have one yet: social platforms do
    // not reliably render the WebP screenshots as a preview.
    const img = project.ogImage || project.icon;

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

export default async function ProjectPage({ params }) {
    const { project: projectName } = await params;
    const project = await getProject(projectName);

    // Unknown project: don't spend any lookups on the suggestion block.
    const suggestion = project ? await getNextProjectCard(projectName) : null;

    return <Project project={project} suggestion={suggestion} />;
}
