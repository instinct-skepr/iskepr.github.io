import HomeView from "@/layout/Home/homeView";
import { getProjects } from "@/lib/projects";

export const revalidate = 3600;

export default async function Home() {
    const projects = await getProjects();
    return <HomeView projects={projects} />;
}
