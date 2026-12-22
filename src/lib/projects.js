import projectsData from "@/data/projects.json";

/**
 * Project assets (icon + screenshots) come from each project's own repo,
 * from the `.skepr_res` folder:
 *
 *   <repo>/.skepr_res/icon.webp
 *   <repo>/.skepr_res/screenshots/1.webp, 2.webp, ...
 *
 * Everything is resolved on the server at build/revalidate time, so the
 * browser never talks to GitHub and needs no token. Change an icon in the
 * project repo and the site picks it up on the next revalidation.
 *
 * Two ways to find those files, in this order:
 *
 * 1. Repository metadata (the git trees API) when GITHUB_TOKEN is present in the
 *    build environment. That lists the folder once, so the real file set decides
 *    what a project has: no numbering gaps, no cap, no guessing.
 * 2. HEAD probes against raw.githubusercontent.com when there is no token. Raw
 *    is a CDN with no per-hour limit, so a token-less build can't be starved by
 *    the 60/hour anonymous API budget (that starvation is what once left the
 *    project pages on the bundled images while the home page had the repo ones).
 *    Probing has to bound itself, so it tolerates gaps and stops at a cap; that
 *    is a fallback limit, not a statement about how many screenshots a repo has.
 */

const REVALIDATE_SECONDS = 3600;
const RES_DIR = ".skepr_res";
const ICON_NAMES = ["icon", "logo", "app_icon", "app-icon"];
const IMAGE_EXT = ["webp", "png", "jpg", "jpeg"];
// Screenshots are numbered 1..N, the numbering the repos already use.
const MAX_SHOTS = 20;
// Tolerate a couple of gaps in the numbering before treating the list as done.
const MISS_LIMIT = 3;

/** Lower and upper case spellings, since repo files are not normalised. */
const EXTENSIONS = IMAGE_EXT.flatMap((ext) => [ext, ext.toUpperCase()]);

function rawUrl(repo, branch, path) {
    return `https://raw.githubusercontent.com/${repo}/${branch}/${path
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;
}

/**
 * Probe one URL. Returns true (there), false (definitely not there) or null
 * (couldn't tell: network error, 403, 429, 5xx). A transient failure must not
 * look like "the project has no more screenshots".
 */
async function exists(url) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
            const res = await fetch(url, {
                method: "HEAD",
                next: { revalidate: REVALIDATE_SECONDS },
            });
            if (res.ok) return true;
            if (res.status === 404) return false;
        } catch {
            // fall through and retry once
        }
    }
    return null;
}

/** First candidate that exists; `unknown` when a probe couldn't be answered. */
async function firstExisting(repo, branch, paths) {
    const urls = paths.map((path) => rawUrl(repo, branch, path));
    const results = await Promise.all(urls.map((url) => exists(url)));

    const index = results.indexOf(true);
    if (index !== -1) return { url: urls[index], unknown: false };

    // Every candidate said no, but only a definite 404 is an answer.
    return { url: null, unknown: results.includes(null) };
}

function findIcon(repo, branch) {
    const candidates = [];
    for (const name of ICON_NAMES) {
        for (const ext of EXTENSIONS) {
            candidates.push(`${RES_DIR}/${name}.${ext}`);
        }
    }
    return firstExisting(repo, branch, candidates);
}

/**
 * Screenshot files, in numeric order. Numbering gaps are tolerated up to
 * MISS_LIMIT in a row, and the scan stops at MAX_SHOTS so a repo that never
 * numbers its screenshots can't turn into an endless probe.
 *
 * Returns null when a probe couldn't be answered: a truncated list would be
 * worse than no list, so the caller falls back to the bundled screenshots.
 */
async function findShots(repo, branch) {
    const shots = [];
    let misses = 0;

    for (let n = 1; n <= MAX_SHOTS && misses < MISS_LIMIT; n += 1) {
        const candidates = EXTENSIONS.map(
            (ext) => `${RES_DIR}/screenshots/${n}.${ext}`
        );
        const found = await firstExisting(repo, branch, candidates);
        if (found.unknown) return null;
        if (found.url) {
            shots.push(found.url);
            misses = 0;
        } else {
            misses += 1;
        }
    }

    return shots;
}

function bundledShots(project) {
    const shots = [];
    for (let i = 1; i <= (project.imgs || 0); i += 1) {
        shots.push(`/imgs/${project.repoName}/${i}.webp`);
    }
    return shots;
}

/** True when the build has a GitHub token, so the API isn't rate limited. */
function hasToken() {
    return Boolean(process.env.GITHUB_TOKEN);
}

/** Every file path in the repo, or null when the listing isn't available. */
async function listRepoFiles(repo, branch) {
    try {
        const res = await fetch(
            `https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(
                branch
            )}?recursive=1`,
            {
                headers: {
                    Accept: "application/vnd.github+json",
                    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
                },
                next: { revalidate: REVALIDATE_SECONDS },
            }
        );
        if (!res.ok) return null;
        const data = await res.json();
        if (!Array.isArray(data.tree)) return null;
        return data.tree
            .filter((node) => node.type === "blob")
            .map((node) => node.path);
    } catch {
        return null;
    }
}

function isImage(path) {
    return IMAGE_EXT.includes(path.split(".").pop().toLowerCase());
}

/** The number in the file name, so 10 sorts after 9. */
function fileNumber(path) {
    const match = path.split("/").pop().match(/(\d+)/);
    return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

/**
 * Icon and every screenshot from a real file listing.
 * Nothing here caps the count or assumes the numbering is contiguous.
 */
function pickFromFiles(files, repo, branch) {
    const inRes = files.filter((path) => path.startsWith(`${RES_DIR}/`));

    const iconPath = ICON_NAMES.flatMap((name) =>
        IMAGE_EXT.map((ext) => `${RES_DIR}/${name}.${ext}`)
    ).find((candidate) =>
        inRes.some((path) => path.toLowerCase() === candidate.toLowerCase())
    );

    const actualIcon =
        inRes.find(
            (path) =>
                iconPath && path.toLowerCase() === iconPath.toLowerCase()
        ) || null;

    const shots = inRes
        .filter(
            (path) =>
                path.startsWith(`${RES_DIR}/screenshots/`) &&
                path !== actualIcon &&
                isImage(path)
        )
        .sort((a, b) => fileNumber(a) - fileNumber(b) || a.localeCompare(b))
        .map((path) => rawUrl(repo, branch, path));

    return {
        icon: actualIcon ? rawUrl(repo, branch, actualIcon) : null,
        shots,
    };
}

/** Where a project's images come from: metadata first, probing as fallback. */
async function resolveAssets(project) {
    const branch = project.branch || "main";

    if (!project.repo || project.private) {
        return { icon: null, shots: [] };
    }

    if (hasToken()) {
        const files = await listRepoFiles(project.repo, branch);
        if (files) {
            const picked = pickFromFiles(files, project.repo, branch);
            if (picked.icon || picked.shots.length) return picked;
        }
    }

    const [iconProbe, shots] = await Promise.all([
        findIcon(project.repo, branch),
        findShots(project.repo, branch),
    ]);

    // A probe that couldn't be answered leaves the bundled set in place, which
    // is complete, instead of showing a list that was cut short by a blip.
    return {
        icon: iconProbe.unknown ? null : iconProbe.url,
        shots: shots || [],
    };
}

/** Latest release of an app project: version + direct APK link. */
async function getRelease(project) {
    if (!project.download || !project.repo) return null;
    try {
        const headers = { Accept: "application/vnd.github+json" };
        if (process.env.GITHUB_TOKEN) {
            headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
        }
        const res = await fetch(
            `https://api.github.com/repos/${project.repo}/releases/latest`,
            { headers, next: { revalidate: REVALIDATE_SECONDS } }
        );
        if (!res.ok) return null;
        const rel = await res.json();
        const assets = rel.assets || [];
        const asset =
            assets.find((a) => a.name === project.download) ||
            assets.find((a) => /\.apk$/i.test(a.name));
        return {
            version: rel.tag_name || rel.name || null,
            sizeMb:
                asset && asset.size
                    ? (asset.size / 1048576).toFixed(1)
                    : null,
            downloadUrl:
                (asset && asset.browser_download_url) ||
                `https://github.com/${project.repo}/releases/latest`,
        };
    } catch {
        return null;
    }
}

/**
 * Card data: icon, screenshots and release info, no README.
 * This is the single place that decides where a project's images come from,
 * and both the cards and the project page use it.
 */
async function enrichCard(project) {
    const branch = project.branch || "main";
    const bundled = {
        icon: `/imgs/${project.repoName}/icon.webp`,
        shots: bundledShots(project),
    };

    const { icon, shots } = await resolveAssets(project);

    const release = await getRelease(project);

    return {
        ...project,
        branch,
        icon: icon || bundled.icon,
        shots: shots.length ? shots : bundled.shots,
        assetsFromRepo: Boolean(icon || shots.length),
        release,
    };
}

export async function getProjectCards() {
    return Promise.all(projectsData.map(enrichCard));
}

/** The card after this one, for the "next project" block. */
export async function getNextProjectCard(repoName) {
    const index = projectsData.findIndex((p) => p.repoName === repoName);
    if (index === -1) return null;
    const next = projectsData[(index + 1) % projectsData.length];
    return enrichCard(next);
}

/** One project with everything the project page needs, README included. */
export async function getProject(repoName) {
    const project = projectsData.find((p) => p.repoName === repoName);
    if (!project) return null;

    const enriched = await enrichCard(project);

    let readme = null;
    if (project.repo && !project.private) {
        const url = rawUrl(project.repo, enriched.branch, "README.md");
        try {
            const res = await fetch(url, {
                next: { revalidate: REVALIDATE_SECONDS },
            });
            if (res.ok) {
                const text = await res.text();
                readme = text.trim() ? text : null;
            }
        } catch {
            readme = null;
        }
    }

    return { ...enriched, readme };
}

/** Slugs only, straight from the data file: no network calls. */
export function listProjects() {
    return projectsData.map((project) => ({
        repoName: project.repoName,
        name: project.name,
    }));
}
