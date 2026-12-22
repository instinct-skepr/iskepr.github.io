import { NextResponse } from "next/server";

/**
 * Contact form endpoint.
 *
 * The Telegram bot token used to sit in the client bundle (NEXT_PUBLIC_TELEGRAM),
 * which meant anyone could read it from the browser. It now stays on the server:
 * set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the deployment environment.
 */

const MAX_PER_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 5000;
const SWEEP_MS = 60 * 1000;
const hits = new Map();
let lastSweep = 0;

function clientIp(request) {
    const forwarded = request.headers.get("x-forwarded-for") || "";
    const ip = forwarded.split(",")[0].trim();
    return ip || request.headers.get("x-real-ip") || "unknown";
}

/** Drop entries whose window has passed, at most once a minute. */
function sweep(now) {
    if (now - lastSweep < SWEEP_MS) return;
    lastSweep = now;
    for (const [key, value] of hits) {
        if (now > value.reset) hits.delete(key);
    }
}

/** Keep the map bounded: drop the oldest entries, never refuse service. */
function makeRoom() {
    if (hits.size < MAX_ENTRIES) return;
    let excess = hits.size - MAX_ENTRIES + 1;
    for (const key of hits.keys()) {
        hits.delete(key);
        if (--excess <= 0) break;
    }
}

function overLimit(ip) {
    const now = Date.now();
    sweep(now);

    const entry = hits.get(ip);

    if (!entry || now > entry.reset) {
        makeRoom();
        hits.delete(ip);
        hits.set(ip, { count: 1, reset: now + WINDOW_MS });
        return false;
    }

    entry.count += 1;
    return entry.count > MAX_PER_WINDOW;
}

function clean(value, max) {
    if (typeof value !== "string") return "";
    return value.trim().slice(0, max);
}

export async function POST(request) {
    // Same-origin only: browsers send Origin on cross-site posts, so this
    // stops other sites from using the endpoint as a free relay.
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
        let originHost = null;
        try {
            originHost = new URL(origin).host;
        } catch {
            return NextResponse.json({ ok: false }, { status: 403 });
        }
        if (originHost !== host) {
            return NextResponse.json({ ok: false }, { status: 403 });
        }
    }

    const ip = clientIp(request);
    if (overLimit(ip)) {
        return NextResponse.json(
            { ok: false, error: "too many requests" },
            { status: 429 }
        );
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
        return NextResponse.json(
            { ok: false, error: "contact endpoint is not configured" },
            { status: 503 }
        );
    }

    let payload;
    try {
        payload = await request.json();
    } catch {
        return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (!payload || typeof payload !== "object") {
        return NextResponse.json({ ok: false }, { status: 400 });
    }

    const cName = clean(payload.cName, 100);
    const cEmail = clean(payload.cEmail, 200);
    const cPhone = clean(payload.cPhone, 40);
    const cProject = clean(payload.cProject, 200);
    const cMessage = clean(payload.cMessage, 1500);

    if (!cName || !cEmail || !cProject) {
        return NextResponse.json({ ok: false }, { status: 422 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cEmail)) {
        return NextResponse.json({ ok: false }, { status: 422 });
    }

    const text = `طلب عمل جديد
الاسم: ${cName}
البريد: ${cEmail}
الهاتف: ${cPhone || "غير محدد"}
المشروع: ${cProject}
الرسالة: ${cMessage || "بدون رسالة"}`;

    try {
        const res = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ chat_id: chatId, text }),
            }
        );

        if (!res.ok) {
            return NextResponse.json({ ok: false }, { status: 502 });
        }

        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ ok: false }, { status: 502 });
    }
}
