import { listProjects } from "@/lib/projects";

export const revalidate = 3600;

// Normalised so a trailing slash in the env var can't produce "//" in URLs.
const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://skepr.me").replace(
    /\/+$/,
    ""
);

export default function sitemap() {
    const projects = listProjects();

    return [
        {
            url: `${base}/`,
            changeFrequency: "weekly",
            priority: 1,
        },
        {
            url: `${base}/Work/`,
            changeFrequency: "weekly",
            priority: 0.8,
        },
        ...projects.map((project) => ({
            url: `${base}/Work/${project.repoName}/`,
            changeFrequency: "monthly",
            priority: 0.64,
        })),
    ];
}
