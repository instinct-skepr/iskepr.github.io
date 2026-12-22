import { notify } from "@/components/notify";

/**
 * Sends a contact request to the site's own API route, which forwards it to
 * Telegram. The bot token lives only on the server (TELEGRAM_BOT_TOKEN), never
 * in the browser bundle.
 */
export default async function sendTelegramMessage(isManewal, massege, formData) {
    const { cName, cEmail, cPhone, cProject, cMessage } = isManewal ?? formData;

    if (isManewal) {
        if (!cName || !cEmail || !cProject) {
            notify({
                type: "تحذير",
                children: "من فضلك املأ الحقول المطلوبة!",
            });
            return false;
        }
    }

    try {
        const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
                isManewal
                    ? { cName, cEmail, cPhone, cProject, cMessage }
                    : { message: massege }
            ),
        });

        const result = await res.json().catch(() => ({}));

        if (res.ok && result.ok) {
            if (isManewal) {
                notify({
                    type: "تمام",
                    children: "تم ارسال الطلب بنجاح",
                });
            }
            return true;
        }

        notify({
            type: "خطأ",
            children: "للأسف حدث خطأ في الإرسال",
        });
        return false;
    } catch (error) {
        console.error("Error:", error);
        notify({
            type: "خطأ",
            children: "حدث خطأ أثناء الإرسال.",
        });
        return false;
    }
}
