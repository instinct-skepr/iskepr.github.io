import { getProjects } from "@/lib/projects";

export const revalidate = 3600;

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://skepr.me";

export default async function sitemap() {
    const projects = await getProjects();
    const now = new Date();

    return [
        {
            url: `${base}/`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${base}/Work/`,
            lastModified: now,
            changeFrequency: "weekly",
            priority: 0.8,
        },
        ...projects.map((project) => ({
            url: `${base}/Work/${project.repoName}/`,
            lastModified: now,
            changeFrequency: "monthly",
            priority: 0.64,
        })),
    ];
}
