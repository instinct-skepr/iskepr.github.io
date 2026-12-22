import projectsData from "@/data/projects.json";

/**
 * Project assets (icon + screenshots) come from each project's own repo,
 * from the `.skepr_res` folder:
 *
 *   <repo>/.skepr_res/icon.webp
 *   <repo>/.skepr_res/screenshots/1.webp, 2.webp, ...
 *
 * Everything is resolved on the server at build/revalidate time, so the
 * browser never talks to the GitHub API and needs no token. Change an icon
 * in the project repo and the site picks it up on the next revalidation.
 */

const REVALIDATE_SECONDS = 3600;
const RES_DIR = ".skepr_res";
const ICON_NAMES = ["icon", "logo", "app_icon", "app-icon"];
const IMAGE_EXT = ["webp", "png", "jpg", "jpeg"];

function ghHeaders() {
    const headers = { Accept: "application/vnd.github+json" };
    // Optional: only raises the rate limit, never required for public repos.
    if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    return headers;
}

async function ghJson(url) {
    try {
        const res = await fetch(url, {
            headers: ghHeaders(),
            next: { revalidate: REVALIDATE_SECONDS },
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

async function ghText(url) {
    try {
        const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
        if (!res.ok) return null;
        return await res.text();
    } catch {
        return null;
    }
}

function rawUrl(repo, branch, path) {
    return `https://raw.githubusercontent.com/${repo}/${branch}/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
}

/** Every file path in the repo, or null when the repo can't be read. */
async function listRepoFiles(repo, branch) {
    const data = await ghJson(
        `https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(
            branch
        )}?recursive=1`
    );
    if (!data || !Array.isArray(data.tree)) return null;
    return data.tree.filter((n) => n.type === "blob").map((n) => n.path);
}

function pickFromFiles(files, repo, branch) {
    if (!files) return null;
    const inRes = files.filter((p) => p.startsWith(`${RES_DIR}/`));
    if (!inRes.length) return null;

    const iconPath =
        ICON_NAMES.map((name) =>
            IMAGE_EXT.map((ext) => `${RES_DIR}/${name}.${ext}`)
        )
            .flat()
            .find((candidate) => inRes.includes(candidate)) || null;

    const shotPaths = inRes
        .filter(
            (p) =>
                p.startsWith(`${RES_DIR}/screenshots/`) &&
                p !== iconPath &&
                IMAGE_EXT.includes(p.split(".").pop().toLowerCase())
        )
        .sort((a, b) => {
            const na = parseInt((a.match(/(\d+)\.[a-z]+$/i) || [0, 0])[1], 10);
            const nb = parseInt((b.match(/(\d+)\.[a-z]+$/i) || [0, 0])[1], 10);
            return na - nb;
        });

    return {
        icon: iconPath ? rawUrl(repo, branch, iconPath) : null,
        shots: shotPaths.map((p) => rawUrl(repo, branch, p)),
    };
}

function bundledShots(project) {
    const shots = [];
    for (let i = 1; i <= (project.imgs || 0); i += 1) {
        shots.push(`/imgs/${project.repoName}/${i}.webp`);
    }
    return shots;
}

/** Latest release of an app project: version + direct APK link. */
async function getRelease(project) {
    if (!project.download) return null;
    const rel = await ghJson(
        `https://api.github.com/repos/${project.repo}/releases/latest`
    );
    if (!rel) return null;
    const assets = rel.assets || [];
    const asset =
        assets.find((a) => a.name === project.download) ||
        assets.find((a) => /\.apk$/i.test(a.name));
    return {
        version: rel.tag_name || rel.name || null,
        sizeMb: asset && asset.size ? (asset.size / 1048576).toFixed(1) : null,
        downloadUrl:
            (asset && asset.browser_download_url) ||
            `https://github.com/${project.repo}/releases/latest`,
    };
}

/**
 * Card data only: icon, screenshots and release info, no README.
 * Used by the home page, the work grid and the "next project" suggestion.
 */
async function enrichCard(project) {
    const branch = project.branch || "main";
    const bundled = {
        icon: `/imgs/${project.repoName}/icon.webp`,
        shots: bundledShots(project),
    };

    let fromRepo = null;
    if (project.repo && !project.private) {
        const files = await listRepoFiles(project.repo, branch);
        fromRepo = pickFromFiles(files, project.repo, branch);
    }

    const release = project.repo ? await getRelease(project) : null;

    return {
        ...project,
        branch,
        icon: (fromRepo && fromRepo.icon) || bundled.icon,
        shots:
            fromRepo && fromRepo.shots.length ? fromRepo.shots : bundled.shots,
        release,
    };
}

export async function getProjectCards() {
    return Promise.all(projectsData.map(enrichCard));
}

/** One project with everything the project page needs, README included. */
export async function getProject(repoName) {
    const project = projectsData.find((p) => p.repoName === repoName);
    if (!project) return null;

    const enriched = await enrichCard(project);

    let readme = null;
    if (project.repo && !project.private) {
        readme = await ghText(rawUrl(project.repo, enriched.branch, "README.md"));
    }

    return {
        ...enriched,
        readme: readme && readme.trim() ? readme : null,
    };
}

/** Slugs only, straight from the data file: no network calls. */
export function listProjects() {
    return projectsData.map((project) => ({
        repoName: project.repoName,
        name: project.name,
    }));
}
