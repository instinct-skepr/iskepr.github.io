"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, useState } from "react";

const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * Smooth scrolling, off when the visitor asked for reduced motion. Lenis
 * hijacks the scroll, so it is the one motion feature that has to opt out
 * rather than just run slower.
 */
export default function SmoothScroll({ children }) {
    const [reduced, setReduced] = useState(false);

    useEffect(() => {
        const query = window.matchMedia(REDUCE_MOTION);
        const sync = () => setReduced(query.matches);
        sync();
        query.addEventListener("change", sync);
        return () => query.removeEventListener("change", sync);
    }, []);

    if (reduced) return children;

    return <ReactLenis root>{children}</ReactLenis>;
}
