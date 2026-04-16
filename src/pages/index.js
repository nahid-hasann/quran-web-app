import Link from "next/link";

export async function getStaticProps() {
  try {
    const res = await fetch("https://api.alquran.cloud/v1/surah");
    const json = await res.json();

    const surahs = (json?.data || []).map((surah) => ({
      number: surah?.number ?? null,
      name: surah?.name ?? "",
      englishName: surah?.englishName ?? "",
      englishNameTranslation: surah?.englishNameTranslation ?? "",
      numberOfAyahs: surah?.numberOfAyahs ?? null,
    }));

    return {
      props: {
        surahs,
      },
    };
  } catch (error) {
    return {
      props: {
        surahs: [],
      },
    };
  }
}

export default function Home({ surahs }) {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-6 text-center text-3xl font-bold">Quran App</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {surahs.map((surah) => (
          <Link key={surah.number} href={`/surah/${surah.number}`}>
            <div className="cursor-pointer rounded-xl bg-white p-4 shadow transition hover:shadow-lg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{surah.englishName}</h2>
                <span className="text-sm text-gray-500">{surah.number}</span>
              </div>

              <p className="mt-2 text-right text-2xl">{surah.name}</p>

              <p className="mt-2 text-sm text-gray-500">
                {surah.englishNameTranslation}
              </p>

              <p className="mt-2 text-sm text-gray-400">
                Total Ayahs: {surah.numberOfAyahs}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}