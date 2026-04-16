import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";

export async function getStaticPaths() {
    const paths = Array.from({ length: 114 }, (_, i) => ({
        params: { id: String(i + 1) },
    }));

    return {
        paths,
        fallback: "blocking",
    };
}

export async function getStaticProps({ params }) {
    const id = params.id;

    try {
        const [arabicRes, translationRes] = await Promise.all([
            fetch(`https://api.alquran.cloud/v1/surah/${id}`),
            fetch(`https://api.alquran.cloud/v1/surah/${id}/en.asad`),
        ]);

        const arabicData = await arabicRes.json();
        const translationData = await translationRes.json();

        const arabicAyahs = arabicData?.data?.ayahs || [];
        const translationAyahs = translationData?.data?.ayahs || [];

        if (!arabicAyahs.length) {
            return { notFound: true };
        }

        const ayahs = arabicAyahs.map((ayah, index) => ({
            numberInSurah: ayah.numberInSurah,
            arabic: ayah.text,
            translation: translationAyahs[index]?.text || "Translation not available.",
        }));

        return {
            props: {
                surah: {
                    number: arabicData.data.number,
                    name: arabicData.data.name,
                    englishName: arabicData.data.englishName,
                },
                ayahs,
            },
        };
    } catch (error) {
        return { notFound: true };
    }
}
export default function SurahDetails({ surah, ayahs }) {
    const [search, setSearch] = useState("");
    const [settings, setSettings] = useState({
        arabicFont: "font-serif",
        arabicSize: 32,
        translationSize: 18,
    });

    useEffect(() => {
        const saved = localStorage.getItem("quran-settings");
        if (saved) {
            setSettings(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem("quran-settings", JSON.stringify(settings));
    }, [settings]);

    const filteredAyahs = useMemo(() => {
        return ayahs.filter((ayah) =>
            ayah.translation.toLowerCase().includes(search.toLowerCase())
        );
    }, [ayahs, search]);

    return (
        <div className="min-h-screen bg-gray-100">
            <div className="mx-auto max-w-6xl p-6">
                <div className="mb-4 flex items-center justify-between">
                    <Link href="/" className="rounded bg-black px-4 py-2 !text-white">
                        Back
                    </Link>
                    <h1 className="text-center text-2xl font-bold">
                        {surah.englishName} - {surah.name}
                    </h1>
                    <div />
                </div>

                <div className="grid gap-6 lg:grid-cols-4">
                    <div className="rounded-xl bg-white p-4 shadow lg:col-span-1">
                        <h2 className="mb-4 text-xl font-semibold">Settings</h2>

                        <label className="mb-2 block text-sm font-medium">
                            Arabic Font
                        </label>
                        <select
                            className="mb-4 w-full rounded border p-2"
                            value={settings.arabicFont}
                            onChange={(e) =>
                                setSettings({ ...settings, arabicFont: e.target.value })
                            }
                        >
                            <option value="amiri">Amiri</option>
                            <option value="noto">Noto Naskh</option>
                        </select>

                        <label className="mb-2 block text-sm font-medium">
                            Arabic Font Size
                        </label>
                        <input
                            type="range"
                            min="24"
                            max="48"
                            value={settings.arabicSize}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    arabicSize: Number(e.target.value),
                                })
                            }
                            className="mb-4 w-full"
                        />

                        <label className="mb-2 block text-sm font-medium">
                            Translation Font Size
                        </label>
                        <input
                            type="range"
                            min="14"
                            max="28"
                            value={settings.translationSize}
                            onChange={(e) =>
                                setSettings({
                                    ...settings,
                                    translationSize: Number(e.target.value),
                                })
                            }
                            className="w-full"
                        />
                    </div>

                    <div className="lg:col-span-3">
                        <div className="mb-4 rounded-xl bg-white p-4 shadow">
                            <input
                                type="text"
                                placeholder="Search by translation..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded border p-3"
                            />
                        </div>

                        <div className="space-y-4">
                            {filteredAyahs.length === 0 && (
                                <div className="rounded-xl bg-white p-6 text-center shadow">
                                    No ayah found.
                                </div>
                            )}
                            {filteredAyahs.map((ayah) => (
                                <div key={ayah.numberInSurah} className="rounded-xl bg-white p-5 shadow">
                                    <p
                                        className={`mb-4 text-right leading-loose`}
                                        style={{
                                            fontSize: `${settings.arabicSize}px`,
                                            fontFamily:
                                                settings.arabicFont === "noto"
                                                    ? "'Noto Naskh Arabic', serif"
                                                    : "'Amiri', serif",
                                        }}
                                    >
                                        {ayah.arabic}
                                    </p>
                                    <p
                                        className="text-gray-700"
                                        style={{ fontSize: `${settings.translationSize}px` }}
                                    >
                                        {ayah.translation}
                                    </p>
                                    <p className="mt-3 text-sm text-gray-400">
                                        Ayah {ayah.numberInSurah}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}