"use client";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "github-markdown-css/github-markdown-dark.css"; // استايل الدارك بتاع جيت هب

export default function Desc({ project }) {
    // README is fetched on the server from the project repo (src/lib/projects.js)
    // and falls back to the short description when the repo has none.
    const content = project?.readme || project?.fullDescript || "";

    return (
        <div className="GlassBG mx-20! p-6! rounded-2xl! bg-linear-to-tl from-[#0000] to-[#0f01] max-md:mx-5!">
            <article className="markdown-body !bg-transparent !text-gray-200">
                <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
            </article>
        </div>
    );
}
