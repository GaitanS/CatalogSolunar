import ContentAd from '@/components/ContentAd';
import { getWeekSolunarData, getMoonPhaseName, formatTime, getActiveFish, getMoonage } from '@/lib/solunar';
import { getWeatherData } from '@/lib/weather';
import { calendarLocation } from '@/lib/calendarLocation';
import { middayOf, todayInRomania } from '@/lib/sunTimes';
import Image from 'next/image';
import logo from '@/assets/logo.webp';
import CityPickerPill from '@/components/CityPickerPill';
import LazyForecast from '@/components/LazyForecast';
import FAQSection from '@/components/FAQSection';
import BiteScoreChart from '@/components/BiteScoreChart';
import CatchJournal from '@/components/CatchJournal';
import MoonHero from '@/components/MoonHero';
import ActivityNowCard from '@/components/ActivityNowCard';
import PeriodsTimeline from '@/components/PeriodsTimeline';
import ConditionsCard from '@/components/ConditionsCard';
import SpeciesChips from '@/components/SpeciesChips';
import DayChips from '@/components/DayChips';
import { getAllCities } from '@/data/cities';
import { getAllArticles } from '@/data/blogArticles';
import { getAllLocations } from '@/data/fishingLocations';
import { getAnnualLandingSlug, monthlySeoLandingPages } from '@/data/seoLandingPages';
import { getMonthHighlights, homeMetaDescription } from '@/lib/monthHighlights';

const monthSlugs = [
    'ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie',
    'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie',
];

function capitalize(value: string) {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

function getMonthTarget(date: Date, offset = 0) {
    const target = new Date(date.getFullYear(), date.getMonth() + offset, 1);
    const slug = monthSlugs[target.getMonth()];
    const name = capitalize(slug);
    const year = target.getFullYear();
    const landing = monthlySeoLandingPages.find((page) => page.monthIndex === target.getMonth() && page.year === year);
    return {
        slug,
        name,
        year,
        href: landing ? `/${landing.slug}` : `/blog/solunar-${slug}-${year}-ghid`,
    };
}

function getPriorityMonth(currentMonth: ReturnType<typeof getMonthTarget>, nextMonth: ReturnType<typeof getMonthTarget>, date: Date) {
    return date.getDate() >= 24 ? nextMonth : currentMonth;
}

// Ape de pescuit din apropierea oraselor principale (nota de subsol din design)
const CITY_WATERS: Record<string, string> = {
    'București': 'Cernica, Snagov, Lacul Morii',
    'Cluj-Napoca': 'Tarnița, Gilău, Someșul Mic',
    'Timișoara': 'Bega, Surduc',
    'Iași': 'Ciric, Prut',
    'Constanța': 'Siutghiol, Tăbăcărie, Marea Neagră',
    'Brașov': 'Noua, Olt',
    'Galați': 'Dunărea, Brateș',
    'Craiova': 'Jiu, Fântânele',
    'Oradea': 'Crișul Repede',
    'Sibiu': 'Olt, Cibin',
    'Târgu Mureș': 'Mureș',
    'Bacău': 'Siret, Bistrița',
};

// Titlu de sectiune: eticheta mica + H2 editorial.
function SectionTitle({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
    return (
        <div className="mb-4 md:mb-5">
            <p className="eyebrow">{eyebrow}</p>
            <h2 className="mt-1.5 font-editorial text-2xl text-white md:text-[28px]">{children}</h2>
        </div>
    );
}

export async function generateMetadata() {
    const date = middayOf(todayInRomania());
    const currentMonth = getMonthTarget(date);
    const nextMonth = getMonthTarget(date, 1);
    const priorityMonth = getPriorityMonth(currentMonth, nextMonth, date);
    const year = priorityMonth.year;
    // The best days of the title's month, so the search result itself shows them.
    const description = homeMetaDescription(
        priorityMonth.name,
        priorityMonth.year,
        year,
        getMonthHighlights(priorityMonth.year, monthSlugs.indexOf(priorityMonth.slug)),
    );

    return {
        // Never change this title: changing it cost traffic in April 2026.
        title: `Solunar ${priorityMonth.name} ${priorityMonth.year} - Calendar Solunar ${year} Pescuit`,
        description,
        alternates: {
            canonical: 'https://calendarsolunar.ro/',
        },
        openGraph: {
            type: 'website',
            title: `Solunar ${priorityMonth.name} ${priorityMonth.year} — Calendar Solunar ${year}`,
            description,
            url: 'https://calendarsolunar.ro/',
        },
        twitter: {
            card: 'summary_large_image',
            title: `Solunar ${priorityMonth.name} ${priorityMonth.year} — Calendar Solunar ${year}`,
            description,
        },
    };
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ lat?: string; lng?: string; loc?: string; d?: string }> }) {
    const params = await searchParams;
    const now = new Date();
    const today = middayOf(todayInRomania(now));
    const { lat, lng, locationName, locationQuery } = calendarLocation(params);
    // Ziua selectata din chips-urile de zile (0 = azi, max +13)
    const dayOffset = Math.min(13, Math.max(0, parseInt(params.d ?? '0', 10) || 0));
    const isToday = dayOffset === 0;
    const currentMonth = getMonthTarget(today);
    const nextMonth = getMonthTarget(today, 1);
    const nextYearHub = getAnnualLandingSlug('solunar', today.getFullYear() + 1);
    const monthLinks = monthSlugs.map((luna, index) => {
        const isCurrent = index === today.getMonth();
        const isNext = index === today.getMonth() + 1;
        const targetYear = today.getFullYear();
        const landing = monthlySeoLandingPages.find((page) => page.monthIndex === index && page.year === targetYear);
        return {
            slug: luna,
            name: capitalize(luna),
            year: targetYear,
            href: landing ? `/${landing.slug}` : `/blog/solunar-${luna}-${targetYear}-ghid`,
            isCurrent,
            isNext,
        };
    });

    const weekData = getWeekSolunarData(today, lat, lng);
    const dayData = weekData[dayOffset];
    const selDate = dayData.date;
    const weather = await getWeatherData(lat, lng, isToday ? now : selDate);
    const weekdays = ['Dum', 'Lun', 'Mar', 'Mie', 'Joi', 'Vin', 'Sâm'];
    const dayChips = weekData.map(({ date, overallRating }, index) => ({
        dow: index === 0 ? 'Azi' : weekdays[date.getDay()],
        num: date.getDate(),
        rating: overallRating,
    }));

    const phaseNameRaw = getMoonPhaseName(dayData.moonPhase);
    const phaseName = phaseNameRaw.startsWith('În') ? `Lună ${phaseNameRaw.toLowerCase()}` : phaseNameRaw;

    // Eticheta de data din antetul aplicatiei (design Solunar Mobile)
    const DOW_FULL = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];
    const dateLabel = `${isToday ? 'Azi · ' : ''}${DOW_FULL[selDate.getDay()]}, ${selDate.getDate()} ${monthSlugs[selDate.getMonth()]}`;
    const cityWaters = CITY_WATERS[locationName];
    const homepageSchema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": "https://calendarsolunar.ro/#webpage",
                "url": "https://calendarsolunar.ro/",
                "name": `Calendar Solunar pentru pescuit în România`,
                "description": "Ore solunare pe localități, faza Lunii, prognoză meteo și planificarea partidelor pe 14 zile.",
                "inLanguage": "ro",
                "isPartOf": {
                    "@id": "https://calendarsolunar.ro/#website"
                },
                "about": [
                    `solunar ${currentMonth.slug} ${currentMonth.year}`,
                    `solunar ${nextMonth.slug} ${nextMonth.year}`,
                    "ore pescuit",
                    "faze lunare"
                ],
                "mainEntity": {
                    "@id": "https://calendarsolunar.ro/#monthly-solunar-list"
                }
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://calendarsolunar.ro/#breadcrumb",
                "itemListElement": [
                    {
                        "@type": "ListItem",
                        "position": 1,
                        "name": "Calendar Solunar",
                        "item": "https://calendarsolunar.ro/"
                    }
                ]
            },
            {
                "@type": "ItemList",
                "@id": "https://calendarsolunar.ro/#monthly-solunar-list",
                "name": `Calendar solunar ${today.getFullYear()} pe luni`,
                "itemListElement": monthLinks.map((month, index) => ({
                    "@type": "ListItem",
                    "position": index + 1,
                    "name": `Solunar ${month.name} ${month.year}`,
                    "url": `https://calendarsolunar.ro${month.href}`
                }))
            }
        ]
    };
    const homepageSchemaJson = JSON.stringify(homepageSchema);

    return (
        <div className="relative pb-12 pt-3 md:pt-4">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: homepageSchemaJson }} />

            <div className="container-custom relative z-10">

                {/* Antet de aplicatie: compact pe mobil, titlu editorial pe desktop */}
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3 md:mb-5">
                    <div className="flex items-center gap-2.5">
                        <Image src={logo} alt="Calendar Solunar" width={30} height={30} className="rounded-[9px] object-contain md:hidden" loading="eager" />
                        <div>
                                <h1 className="text-[15px] font-bold text-white md:text-lg">Calendar Solunar</h1>
                            <div className="mt-[3px] text-[10.5px] text-[#8C96AB] md:mt-1 md:font-editorial md:text-[32px] md:leading-tight md:text-white">{dateLabel}</div>
                        </div>
                    </div>
                    <CityPickerPill />
                </div>

                {/* Selector de zile */}
                <div className="mb-4 md:mb-6">
                    <DayChips days={dayChips} selected={dayOffset} locationQuery={locationQuery} />
                </div>

                {/* Dashboard: o coloana pe mobil (ordinea din prototip), doua coloane pe desktop.
                    Pe mobil wrapper-ele de coloana sunt display:contents si ordinea vine din order-*. */}
                <div className="mb-4 flex flex-col gap-4 lg:mb-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
                    <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-6">
                        <div className="order-1 lg:order-none lg:dc-card lg:py-5">
                            <MoonHero phaseName={phaseName} illumination={dayData.moonIllumination} moonAgeDays={getMoonage(dayData.date)} />
                        </div>
                        <div className="order-5 grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:order-none lg:grid-cols-2 lg:gap-3">
                            {[
                                { label: 'Răsărit soare', value: formatTime(dayData.sunrise), dot: '#F2CE72' },
                                { label: 'Apus soare', value: formatTime(dayData.sunset), dot: '#E8A15C' },
                                { label: 'Răsărit lună', value: dayData.moonrise ? formatTime(dayData.moonrise) : '—', dot: '#93B4E8' },
                                { label: 'Apus lună', value: dayData.moonset ? formatTime(dayData.moonset) : '—', dot: '#5F718F' },
                            ].map((item) => (
                                <div key={item.label} className="dc-card px-3.5 py-3 lg:px-4 lg:py-3.5">
                                    <p className="flex items-center gap-1.5 text-[10.5px] text-[#8C96AB] lg:text-[11.5px]">
                                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: item.dot, boxShadow: `0 0 8px ${item.dot}` }} />
                                        {item.label}
                                    </p>
                                    <p className="mt-1 text-[17px] font-semibold tabular-nums text-white lg:text-xl">{item.value}</p>
                                </div>
                            ))}
                        </div>
                        <div id="specii" className="order-6 scroll-mt-24 lg:order-none">
                            <ConditionsCard weather={weather} />
                        </div>
                    </div>
                    <div className="contents lg:col-span-7 lg:flex lg:flex-col lg:gap-6">
                        <div className="order-2 lg:order-none">
                            <ActivityNowCard day={dayData} isToday={isToday} />
                        </div>
                        <div className="order-3 lg:order-none">
                            <BiteScoreChart day={dayData} isToday={isToday} />
                        </div>
                        <div className="order-4 lg:order-none">
                            <PeriodsTimeline day={dayData} isToday={isToday} />
                        </div>
                        <div className="order-7 lg:order-none">
                            <SpeciesChips fish={getActiveFish(dayData.date, dayData.moonPhase)} />
                        </div>
                    </div>
                </div>

                <section id="prognoza" className="mb-8 mt-6 border-y border-white/10 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="font-editorial text-2xl text-white">Când ai timp de pescuit?</h2>
                            <p className="mt-1 text-sm text-slate-300">
                                Compară intervalele solunare din {locationName} cu orele tale libere.
                            </p>
                        </div>
                        <a className="rounded-lg bg-moon px-4 py-3 text-sm font-bold text-night-950"
                            href={locationQuery ? `/prognoza?${locationQuery}` : '/prognoza'}>
                            Planifică următoarele 14 zile
                        </a>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-moon">
                        <a href="/despre#metodologie">Cum calculăm scorul</a>
                        <a href={currentMonth.href}>Solunar {currentMonth.name} {currentMonth.year}</a>
                        <a href={nextMonth.href}>Solunar {nextMonth.name} {nextMonth.year}</a>
                    </div>
                    {cityWaters && <p className="mt-3 text-sm text-slate-400">Ape în apropiere: {cityWaters}</p>}
                </section>

                <div className="mb-8">
                    <LazyForecast weekData={weekData} />
                </div>

                <div className="mb-8 grid grid-cols-1 gap-8 lg:mb-12 lg:grid-cols-12 lg:gap-6">
                    {/* Jurnal de capturi — statistica personala a pescarului, salvata local in browser */}
                    <section id="jurnal" className="cv-auto scroll-mt-24 lg:col-span-5">
                        <SectionTitle eyebrow="Statistica ta">Jurnalul Tău de Capturi</SectionTitle>
                        <CatchJournal lat={lat} lng={lng} locationName={locationName} />
                    </section>

                    {/* Solunar pe Luni - target monthly search queries */}
                    <section className="cv-auto lg:col-span-7">
                        <SectionTitle eyebrow="Calendar lunar">Solunar {today.getFullYear()} pe Luni</SectionTitle>
                            <a className="mb-4 inline-block text-sm text-moon" href={`/solunar-${today.getFullYear()}`}>
                                Vezi calendarul anual pentru {today.getFullYear()}
                            </a>
                        <div className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3 lg:grid-cols-4">
                            {monthLinks.map((month) => (
                                <a
                                    key={month.slug}
                                    href={month.href}
                                    data-active={month.isCurrent ? 'true' : undefined}
                                    className={`glass-chip interactive-lift rounded-2xl p-2.5 text-center text-xs font-medium md:p-3 md:text-sm ${month.isCurrent
                                        ? ''
                                        : month.isNext
                                            ? 'border-amber-200/20 text-amber-100'
                                            : 'text-slate-300 hover:text-white'
                                    }`}
                                >
                                    <span className="block text-[10px] uppercase tracking-[0.12em] opacity-70 md:text-[11px]">Solunar</span>
                                    <span className="mt-0.5 block font-bold">{month.name}</span>
                                    {month.isNext && <span className="mt-0.5 block text-[9px] text-amber-100/75">următor</span>}
                                </a>
                            ))}
                        </div>
                        {nextYearHub && (
                            <a
                                href={`/${nextYearHub}`}
                                className="glass-chip mt-3 block rounded-2xl p-3.5 text-sm text-slate-300 transition-colors hover:text-white"
                            >
                                Planifici deja anul viitor? Vezi <strong className="text-amber-100">Solunar {today.getFullYear() + 1}</strong> pe luni &rarr;
                            </a>
                        )}
                    </section>
                </div>

                {/* Orașe Populare - internal links for city pages */}
                <section className="cv-auto mb-8 lg:mb-12">
                    <SectionTitle eyebrow="Ore calculate local">Calendar Solunar pe Orașe</SectionTitle>
                    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:grid-cols-6 lg:gap-3">
                        {getAllCities().slice(0, 12).map((city) => (
                            <a
                                key={city.slug}
                                href={`/${city.slug}`}
                                className="glass-tile interactive-lift group px-3.5 py-3"
                            >
                                <p className="text-sm font-bold text-white transition-colors group-hover:text-amber-100">{city.name}</p>
                                <p className="text-xs text-slate-400">{city.county}</p>
                            </a>
                        ))}
                    </div>
                </section>

                {/* Locuri de Pescuit - internal links */}
                <section className="cv-auto mb-8 lg:mb-12">
                    <SectionTitle eyebrow="Ape din România">Locuri de Pescuit Populare</SectionTitle>
                    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 lg:gap-3">
                        {getAllLocations().slice(0, 8).map((loc) => (
                            <a
                                key={loc.slug}
                                href={`/locuri-pescuit/${loc.slug}`}
                                className="glass-tile interactive-lift group px-3.5 py-3"
                            >
                                <h3 className="line-clamp-1 text-sm font-bold text-white transition-colors group-hover:text-amber-100">
                                    {loc.name}
                                </h3>
                                <p className="text-xs text-slate-400">{loc.county} &bull; {loc.fish.slice(0, 2).join(', ')}</p>
                            </a>
                        ))}
                    </div>
                    <div className="mt-4 text-center">
                        <a href="/locuri-pescuit" className="text-sm text-amber-200 hover:underline">
                            Vezi toate cele {getAllLocations().length} locuri de pescuit &rarr;
                        </a>
                    </div>
                </section>

                {/* Ghiduri practice */}
                <section className="cv-auto mb-8 lg:mb-12">
                    <SectionTitle eyebrow="Aplicații practice">Ghiduri de Pescuit</SectionTitle>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:gap-4">
                        {getAllArticles().filter(article => article.reviewedForAds).map((article) => (
                            <a
                                key={article.slug}
                                href={`/blog/${article.slug}`}
                                className="card-glass interactive-lift group flex flex-col justify-between p-5"
                            >
                                <h3 className="text-[15px] font-semibold leading-snug text-white transition-colors group-hover:text-amber-100">
                                    {article.title}
                                </h3>
                                <p className="mt-3 text-xs text-slate-400">{article.readTime} min citire &rarr;</p>
                            </a>
                        ))}
                    </div>
                    <div className="mt-4 text-center">
                        <a href="/blog" className="text-sm text-amber-200 hover:underline">
                            Vezi toate ghidurile &rarr;
                        </a>
                    </div>
                </section>

                {!params.lat && !params.lng && !params.loc && <ContentAd />}
                <div className="cv-auto mx-auto max-w-4xl"><FAQSection /></div>

            </div>
        </div>
    );
}
