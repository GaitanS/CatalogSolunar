import ContentAd from '@/components/ContentAd';
import { getSolunarData, getMoonPhaseName, formatTime, getActiveFish, getMoonage } from '@/lib/solunar';
import { getWeatherData } from '@/lib/weather';
import { getFishingAdvice } from '@/lib/advice';
import MoonHero from '@/components/MoonHero';
import ActivityNowCard from '@/components/ActivityNowCard';
import PeriodsTimeline from '@/components/PeriodsTimeline';
import BiteScoreChart from '@/components/BiteScoreChart';
import CityPickerPill from '@/components/CityPickerPill';
import { calendarLocation } from '@/lib/calendarLocation';
import { middayOf, todayInRomania } from '@/lib/sunTimes';
import ConditionsCard from '@/components/ConditionsCard';
import FAQSection from '@/components/FAQSection';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import type { Metadata } from 'next';

const RATING_WORDS = ['', 'Slabă', 'Moderată', 'Bună', 'Foarte Bună', 'Excelentă'];

export async function generateMetadata(): Promise<Metadata> {
    const today = middayOf(todayInRomania());
    const dayNum = today.getDate();
    const monthName = today.toLocaleDateString('ro-RO', { month: 'long' });
    const monthCap = monthName.charAt(0).toUpperCase() + monthName.slice(1);
    const year = today.getFullYear();

    // Compute the day's rating + first major window for a richer, higher-CTR snippet.
    const data = getSolunarData(today, 44.4268, 26.1025);
    const ratingWord = RATING_WORDS[data.overallRating] || 'Bună';
    const firstMajor = data.majorPeriods[0];
    const majorStr = firstMajor ? `${formatTime(firstMajor.start)}-${formatTime(firstMajor.end)}` : '';
    const moonName = getMoonPhaseName(data.moonPhase);

    return {
        // Absolute title bypasses the global template so it stays under ~60 chars.
        title: {
            absolute: `Solunar Azi ${dayNum} ${monthCap} ⭐ Activitate ${ratingWord} - Ore Pescuit`,
        },
        description: `Solunar azi ${dayNum} ${monthName} ${year}: activitate ${ratingWord.toLowerCase()}${majorStr ? `, perioadă majoră ${majorStr}` : ''}, ${moonName.toLowerCase()}. Ore orientative de pescuit, perioade minore, vreme și specii active.`,
        keywords: [
            'solunar azi', 'calendar solunar azi', 'activitate pesti azi',
            'cand trage pestele azi', 'pescuit azi', 'faza lunii azi',
            'perioade majore azi', 'solunar pescuit azi', 'luna azi pescuit',
            'cand musca pestele azi', 'ore pescuit azi', 'solunar pe ore',
        ],
        alternates: {
            canonical: 'https://calendarsolunar.ro/azi',
        },
        openGraph: {
            title: `Solunar Azi ${dayNum} ${monthCap} — Activitate ${ratingWord}, Ore Pescuit`,
            description: `Verifică solunar-ul pentru azi ${dayNum} ${monthName}: perioade majore${majorStr ? ` (${majorStr})` : ''}, faza lunii, vremea și specii active.`,
            url: 'https://calendarsolunar.ro/azi',
            siteName: 'Calendar Solunar',
            locale: 'ro_RO',
            type: 'website',
        },
    };
}

export default async function AziPage({ searchParams }: { searchParams: Promise<{ lat?: string; lng?: string; loc?: string }> }) {
    const params = await searchParams;
    const now = new Date();
    const today = middayOf(todayInRomania(now));
    const { lat, lng, locationName, locationQuery } = calendarLocation(params);
    const data = getSolunarData(today, lat, lng);
    const weather = await getWeatherData(lat, lng, now);
    const advice = getFishingAdvice(data);
    const activeFish = getActiveFish(today, data.moonPhase);
    const phaseNameRaw = getMoonPhaseName(data.moonPhase);
    const phaseName = phaseNameRaw.startsWith('În') ? `Lună ${phaseNameRaw.toLowerCase()}` : phaseNameRaw;

    const dateStr = today.toLocaleDateString('ro-RO', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    const capitalizedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

    const ratingLabels = ['', 'Slabă', 'Moderată', 'Bună', 'Foarte Bună', 'Excelentă'];

    const aziSchema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": "https://calendarsolunar.ro/azi#webpage",
                "url": "https://calendarsolunar.ro/azi",
                "name": `Solunar Azi ${capitalizedDate} - Ore Pescuit și Faza Lunii`,
                "description": `Solunar azi ${capitalizedDate}: activitate ${(ratingLabels[data.overallRating] || 'bună').toLowerCase()}, perioade majore și minore pe ore, faza lunii și specii active.`,
                "inLanguage": "ro",
                "isPartOf": { "@id": "https://calendarsolunar.ro/#website" },
                "dateModified": today.toISOString().slice(0, 10),
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Acasă", "item": "https://calendarsolunar.ro/" },
                    { "@type": "ListItem", "position": 2, "name": "Solunar Azi", "item": "https://calendarsolunar.ro/azi" }
                ]
            },
        ]
    };

    return (
        <div className="pb-20 pt-4 md:pt-8 relative">
            <JsonLd data={aziSchema} />
            <Breadcrumbs items={[
                { label: 'Acasă', href: '/' },
                { label: 'Solunar Azi' },
            ]} />
            <div className="container-custom relative z-10">
                {/* Hero */}
                <div className="mb-8 md:mb-10 card-panel taste-surface p-5 md:p-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h1 className="text-4xl md:text-6xl font-editorial tracking-tight leading-none text-white mb-4">
                                Solunar <span className="text-amber-400">Azi</span>
                            </h1>
                            <p className="text-slate-400 text-sm md:text-base mb-2">{capitalizedDate} &bull; {locationName}</p>
                            <p className="text-slate-300 text-sm md:text-lg max-w-2xl">
                                    Orele sunt afișate în fusul orar al României. Scorul este o estimare astronomică.
                            </p>
                        </div>
                        <div className="w-fit">
                            <CityPickerPill />
                        </div>
                    </div>
                </div>

                {/* Luna hero + activitate (design Solunar Mobile) */}
                <div className="mb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
                    <div className="lg:col-span-5">
                        <MoonHero phaseName={phaseName} illumination={data.moonIllumination} moonAgeDays={getMoonage(today)} />
                    </div>
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <ActivityNowCard day={data} isToday />
                        <BiteScoreChart day={data} isToday />
                    </div>
                </div>

                {/* Perioade solunare — axa 24h + lista (design Solunar Mobile) */}
                <div className="mb-8">
                    <h2 className="text-xl font-display font-bold text-white mb-4">Perioade solunare astăzi</h2>
                    <PeriodsTimeline day={data} isToday />
                </div>

                <div className="mb-8">
                    <ConditionsCard weather={weather} />
                </div>

                {/* Sun/Moon Times */}
                <h2 className="text-xl font-display font-bold text-white mb-2">Răsărit și Apus Soare Azi</h2>
                <p className="text-slate-400 text-sm mb-4 max-w-2xl">
                        Astăzi în {locationName} sunt {Math.floor((+data.sunset - +data.sunrise) / 3600000)} ore și {Math.floor((+data.sunset - +data.sunrise) / 60000) % 60} minute între răsărit și apus.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                    <div className="card-glass p-4 text-center">
                        <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mb-1">Răsărit Soare</p>
                        <p className="text-xl font-mono text-amber-400">{formatTime(data.sunrise)}</p>
                    </div>
                    <div className="card-glass p-4 text-center">
                        <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mb-1">Apus Soare</p>
                        <p className="text-xl font-mono text-amber-300">{formatTime(data.sunset)}</p>
                    </div>
                    <div className="card-glass p-4 text-center">
                        <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mb-1">Răsărit Lună</p>
                        <p className="text-xl font-mono text-white">{data.moonrise ? formatTime(data.moonrise) : '--:--'}</p>
                    </div>
                    <div className="card-glass p-4 text-center">
                        <p className="text-[10px] uppercase text-slate-400 font-bold tracking-wider mb-1">Apus Lună</p>
                        <p className="text-xl font-mono text-white">{data.moonset ? formatTime(data.moonset) : '--:--'}</p>
                    </div>
                </div>

                {/* Active Fish & Advice */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                    <div className="card-panel taste-surface p-6">
                        <h2 className="text-xl font-display font-bold text-amber-200 mb-4">Specii Active Azi</h2>
                        {activeFish.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {activeFish.map((fish, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-amber-300/10 border border-amber-200/20 rounded-full text-amber-100 text-sm font-medium">
                                        {fish}
                                    </span>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400">Activitate generală redusă astăzi.</p>
                        )}
                    </div>
                    <div className="card-panel taste-surface p-6">
                        <h2 className="text-xl font-display font-bold text-white mb-4">Sfatul Zilei</h2>
                        <p className="text-slate-300 text-sm leading-relaxed">{advice}</p>
                    </div>
                </div>

                <a className="mb-8 inline-block font-semibold text-moon" href={locationQuery ? `/prognoza?${locationQuery}` : '/prognoza'}>
                    Compară orele libere în următoarele 14 zile
                </a>

                {/* Specii Populare */}
                <div className="card-panel p-6 md:p-8 mb-8">
                    <h2 className="text-xl font-display font-bold text-white mb-4">Ghiduri pe Specii de Pești</h2>
                    <p className="text-slate-400 text-sm mb-4">Află când trage fiecare specie, ce momeli să folosești și care sunt perioadele solunar optime:</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {[
                            { name: 'Crap', slug: 'pescuit-crap' },
                            { name: 'Șalău', slug: 'pescuit-salau' },
                            { name: 'Somn', slug: 'pescuit-somn' },
                            { name: 'Știucă', slug: 'pescuit-stiuca' },
                            { name: 'Păstrăv', slug: 'pescuit-pastrav' },
                            { name: 'Caras', slug: 'pescuit-caras' },
                            { name: 'Biban', slug: 'pescuit-biban' },
                            { name: 'Plătică', slug: 'pescuit-platica' },
                        ].map(fish => (
                            <a key={fish.slug} href={`/${fish.slug}`} className="p-3 bg-white/[0.045] hover:bg-white/[0.075] border border-white/10 rounded-xl transition-colors text-center">
                                <p className="text-white font-bold text-sm">{fish.name}</p>
                            </a>
                        ))}
                    </div>
                </div>

                {!params.lat && !params.lng && !params.loc && <ContentAd />}
                <FAQSection />

                {/* Internal Links */}
                <div className="card-panel p-6 md:p-8">
                    <h2 className="text-xl font-display font-bold text-white mb-4">Explorează Mai Multe</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <a href="/" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-center transition-colors">
                            <p className="text-white font-bold text-sm">Calendar Complet</p>
                            <p className="text-slate-400 text-xs mt-1">Prognoză 14 zile</p>
                        </a>
                        <a href="/lunar" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-center transition-colors">
                            <p className="text-white font-bold text-sm">Faze Lunare</p>
                            <p className="text-slate-400 text-xs mt-1">Calendar lunar</p>
                        </a>
                        <a href="/blog" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-center transition-colors">
                            <p className="text-white font-bold text-sm">Ghiduri Pescuit</p>
                            <p className="text-slate-400 text-xs mt-1">Articole și sfaturi</p>
                        </a>
                        <a href="/blog/ce-este-calendarul-solunar" className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-center transition-colors">
                            <p className="text-white font-bold text-sm">Cum Funcționează?</p>
                            <p className="text-slate-400 text-xs mt-1">Teoria solunar</p>
                        </a>
                    </div>
                </div>

            </div>
        </div>
    );
}
