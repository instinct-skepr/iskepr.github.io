"use client";
import Image from "next/image";
import { useState } from "react";
import sendTelegramMessage from "@/utils/sendTelegram";
import Aos from "aos";
import "aos/dist/aos.css";
import { useEffect } from "react";

export default function Contact() {
    useEffect(() => {
        Aos.init({
            disable: () =>
                window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
    }, []);

    const [formData, setFormData] = useState({
        cName: "",
        cEmail: "",
        cPhone: "",
        cProject: "",
        cMessage: "",
    });

    // Labels are real <label> elements tied to the inputs, so a screen reader
    // announces the field instead of nothing.
    const filds = [
        {
            name: "cName",
            title: "اسمك",
            place: "محمد سيد",
            required: true,
        },
        {
            name: "cEmail",
            title: "بريدك",
            place: "skeprcontact@gmail.com",
            type: "email",
            required: true,
        },
        {
            name: "cPhone",
            title: "رقم هاتفك (اختياري)",
            place: "+20 115 485 5043",
            type: "tel",
        },
        {
            name: "cProject",
            title: "إيه اللي محتاجه؟",
            place: "تصميم، برمجة، تحرير فيديو...",
            required: true,
        },
        {
            name: "cMessage",
            title: "رسالتك",
            place: "السلام عليكم محمد، كنت محتاج مساعدتك في...",
            type: "long",
        },
    ];

    function handleChange(e) {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    }

    return (
        <div className="relative h-[80%]">
            <div className="light top-0 right-0"></div>
            <div
                className="GlassBG m-10! p-5! rounded-2xl flex justify-between z-10 h-full max-md:mx-5!"
                data-aos="fade-up"
            >
                <div className="w-[80%] max-md:w-full">
                    <h2 className="text-3xl font-bold">تواصل معي</h2>
                    <br />
                    <form
                        className="flex flex-col gap-5 relative"
                        onSubmit={(e) => {
                            e.preventDefault();
                            sendTelegramMessage(formData);
                        }}
                    >
                        {filds.map((fild) => (
                            <div key={fild.name} className="w-full">
                                <label
                                    htmlFor={fild.name}
                                    className="block text-2xl"
                                >
                                    {fild.title}
                                </label>
                                {fild.type === "long" ? (
                                    <textarea
                                        id={fild.name}
                                        name={fild.name}
                                        value={formData[fild.name]}
                                        onChange={handleChange}
                                        placeholder={fild.place}
                                        rows={4}
                                        className="text-[20px] w-3/4 border-b-2 outline-none max-md:w-full"
                                    />
                                ) : (
                                    <input
                                        id={fild.name}
                                        name={fild.name}
                                        type={fild.type || "text"}
                                        required={fild.required}
                                        value={formData[fild.name]}
                                        onChange={handleChange}
                                        placeholder={fild.place}
                                        className="text-[20px] w-3/4 border-b-2 outline-none max-md:w-full"
                                    />
                                )}
                            </div>
                        ))}
                        <button
                            type="submit"
                            className="lightBut cursor-pointer mt-5"
                        >
                            ارسال
                        </button>
                    </form>
                </div>
                <Image
                    src="/imgs/me/meAzhar.webp"
                    className="rounded-3xl scale-[1.1] object-cover w-1/2 max-md:hidden"
                    width={300}
                    height={300}
                    alt="محمد سيد سكيبر مبرمج mohamed sayed skepr programmer"
                />
            </div>
            <div className="light bottom-0 left-0"></div>
        </div>
    );
}
