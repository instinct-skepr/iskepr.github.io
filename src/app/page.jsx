import HomeView from "@/layout/Home/homeView";
import { getProjectCards } from "@/lib/projects";

export const revalidate = 3600;

export default async function Home() {
    const projects = await getProjectCards();
    return <HomeView projects={projects} />;
}
