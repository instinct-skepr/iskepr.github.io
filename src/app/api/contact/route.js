import { NextResponse } from "next/server";

/**
 * Contact form endpoint.
 *
 * The Telegram bot token used to sit in the client bundle (NEXT_PUBLIC_TELEGRAM),
 * which meant anyone could read it from the browser. It now stays on the server:
 * set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in the deployment environment.
 */
export async function POST(request) {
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

    const { cName, cEmail, cPhone, cProject, cMessage, message } = payload || {};

    const text = message
        ? String(message).slice(0, 3500)
        : `*طلب عمل جديد*
*الاسم:* ${cName || "-"}
*البريد:* ${cEmail || "-"}
*الهاتف:* ${cPhone || "غير محدد"}
*المشروع:* ${cProject || "-"}
*الرسالة:* ${cMessage || "بدون رسالة"}`;

    if (!message && (!cName || !cEmail || !cProject)) {
        return NextResponse.json({ ok: false }, { status: 422 });
    }

    try {
        const res = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: chatId,
                    parse_mode: "Markdown",
                    text,
                }),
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
