"use client";
import { useState, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "github-markdown-css/github-markdown-dark.css"; // استايل الدارك بتاع جيت هب

export default function Desc({ project }) {
  const [mounted, setMounted] = useState(false);
  const [content, setContent] = useState(project?.fullDescript || "");

  useEffect(() => {
    setMounted(true);

    if (!project?.readme) return;

    let isSubscribed = true;
    const getData = async () => {
      try {
        const res = await fetch(project.readme);
        if (res.ok) {
          const text = await res.text();
          if (isSubscribed) setContent(text);
        }
      } catch (err) {
        console.error("Failed to fetch readme:", err);
      }
    };

    getData();

    return () => {
      isSubscribed = false;
    };
  }, [project?.readme]);

  if (!mounted) {
    return (
      <div className="GlassBG mx-20! p-5! rounded-2xl! bg-linear-to-tl from-[#0000] to-[#0f01] max-md:mx-5! min-h-[100px] opacity-0" />
    );
  }

  return (
    <div className="GlassBG mx-20! p-6! rounded-2xl! bg-linear-to-tl from-[#0000] to-[#0f01] max-md:mx-5!">
      <article className="markdown-body !bg-transparent !text-gray-200">
        <Markdown remarkPlugins={[remarkGfm]}>
          {content}
        </Markdown>
      </article>
    </div>
  );
}