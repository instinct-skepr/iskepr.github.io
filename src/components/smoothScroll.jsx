"use client";

import { ReactLenis } from "lenis/react";
import { useEffect, useState } from "react";

const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

// سكرول ناعم، بيتقفل لما الزائر يطلب تقليل الحركة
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
