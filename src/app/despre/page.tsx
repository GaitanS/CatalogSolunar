import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Despre Noi - Calendar Solunar Pescuit România',
    description: 'Află cum sunt calculate datele Calendar Solunar: perioade majore și minore, faze lunare, limitele prognozei și modul de folosire în pescuit.',
    alternates: { canonical: 'https://calendarsolunar.ro/despre' },
    openGraph: {
        type: 'website',
        title: 'Despre Calendar Solunar - Metodologie și Date Solunare',
        description: 'Cum sunt calculate perioadele solunare, fazele lunii și recomandările de pescuit pentru România.',
        url: 'https://calendarsolunar.ro/despre',
    },
};

export default function DesprePage() {
    return (
        <div className="min-h-screen pb-12 pt-4 md:pt-6">
            <div className="container-custom max-w-3xl">
                {/* Hero */}
                <div className="text-center mb-12 md:mb-16">
                    <h1 className="text-3xl md:text-5xl font-editorial text-white mb-4 tracking-tight">
                        Despre <span className="text-moon">Calendar Solunar</span>
                    </h1>
                    <p className="text-night-300 text-lg max-w-2xl mx-auto">
                        Date solunare, faze lunare și explicații practice pentru pescuit planificat în România.
                    </p>
                </div>

                <section id="metodologie" className="mb-10 scroll-mt-28 space-y-4 text-slate-300 leading-relaxed">
                    <h2 className="font-editorial text-3xl text-white">Cum calculăm orele de pescuit</h2>
                    <p>
                        În calendarul zilnic folosim coordonatele locului selectat. Pentru un oraș, punctul de referință
                        este cel din lista de localități. Din altă zonă a județului poți avea ore diferite. Toate orele
                        sunt afișate în fusul Europe/Bucharest, inclusiv la trecerea la ora de vară.
                    </p>
                    <h3 className="font-bold text-white">Perioadele majore și minore</h3>
                    <p>
                        O perioadă majoră este centrată pe trecerea Lunii la meridianul locului, deasupra sau pe sub orizont.
                        Calculăm cele două treceri separat, din poziția Lunii după formulele astronomului Jean Meeus.
                        Între ele sunt în medie 12 ore și 25 de minute, așa că unele zile au o singură perioadă majoră.
                        Rotunjim ora la cinci minute și alocăm o oră înainte și o oră după.
                    </p>
                    <p>
                        Perioadele minore pornesc de la răsăritul și apusul Lunii, calculate din aceeași poziție,
                        cu câte 30 de minute în fiecare direcție. Orizontul este considerat plat: dacă locul tău
                        are dealuri sau pădure la est ori la vest, Luna apare mai târziu și dispare mai devreme.
                    </p>
                    <p>
                        De exemplu, pentru un tranzit estimat la 07:10 rezultă o perioadă majoră între 06:10 și 08:10.
                        Dacă ajungi pe mal la 07:30, mai ai 40 de minute în această fereastră.
                        În <a className="text-moon underline" href="/prognoza">planificator</a> comparăm durata care încape în programul tău.
                    </p>
                    <h3 className="font-bold text-white">Cum se formează nota zilei</h3>
                    <p>
                        Măsurăm distanța de la ora 10:00 UTC a zilei alese până la momentul cel mai apropiat de Lună nouă sau plină.
                        Acesta poate fi înainte sau după ziua respectivă.
                    </p>
                    <dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
                        {['Sub 1,5 zile', 'De la 1,5 până la 3,5 zile', 'De la 3,5 până la 5 zile', 'De la 5 până la 6,5 zile', 'Cel puțin 6,5 zile'].map((label, index) => (
                            <div key={label} className="flex justify-between gap-4 py-2">
                                <dt>{label}</dt>
                                <dd className="font-bold text-moon">{5 - index}/5</dd>
                            </div>
                        ))}
                    </dl>
                    <h3 className="font-bold text-white">De ce graficul orar diferă de nota zilei</h3>
                    <p>
                        La fiecare 15 minute pornim de la 16 puncte și adăugăm câte 4 pentru fiecare treaptă peste 3/5 sau scădem
                        câte 4 pentru fiecare treaptă sub 3/5. Un centru major contribuie cu până la 46 de puncte, unul minor
                        cu până la 24, iar răsăritul și apusul Soarelui cu până la 14 fiecare. Contribuția scade treptat
                        odată cu depărtarea de reper. Limităm graficul la 100 de puncte.
                    </p>
                    <p>
                        Aceste ponderi sunt ale proiectului. Nu sunt calibrate pe capturi și nu indică un procent de succes.
                        Jurnalul tău personal nu modifică scorurile publice. Terenul, nivelul apei, norii și tehnica folosită
                        pot schimba mult rezultatul, chiar pe aceeași apă.
                    </p>
                    <h3 className="font-bold text-white">Meteo și surse</h3>
                    <p>
                        Separat de scor, afișăm prognoza <a className="text-moon underline" href="https://api.met.no/weatherapi/locationforecast/2.0/documentation">MET Norway</a>
                        {' '}(<a className="text-moon underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).
                        Folosim estimarea disponibilă cea mai apropiată de ora curentă sau, pentru o zi viitoare, de ora de referință de la prânz.
                        Rotunjim valorile, convertim vântul în km/h și calculăm diferența de presiune la nivelul mării pe următoarele șase ore.
                        Temperatura afișată este cea a aerului. Nu dispunem de măsurători ale temperaturii apei.
                    </p>
                </section>

                <div className="card-panel p-6 md:p-8 mb-16">
                    <h2 className="text-xl font-display font-bold text-white mb-4">Cine face Calendar Solunar</h2>
                    <div className="space-y-4 text-night-300 leading-relaxed">
                        <p>
                            Calendar Solunar este un proiect independent, făcut și întreținut de <strong className="text-white">Gaitan Silviu</strong>. El se ocupă de calcule, de textele de pe site și de corecturi.
                        </p>
                        <p>
                            În ghiduri separăm exemplele de calcul de observațiile din teren. Unele articole conțin linkuri de afiliere,
                            marcate lângă recomandări. Un comision dintr-o achiziție nu schimbă orele și scorurile calculate.
                        </p>
                        <p>
                            Pentru o corectură, indică pagina, localitatea, data și valoarea care ți se pare greșită.
                            Dacă ai o sursă de comparație, trimite și linkul ei.
                        </p>
                        <p>
                            Pentru întrebări, erori sau colaborări îi poți scrie direct la{' '}
                            <a href="mailto:contact@calendarsolunar.ro" className="text-moon hover:underline">contact@calendarsolunar.ro</a>.
                        </p>
                    </div>
                </div>

                {/* CTA */}
                <div className="text-center">
                    <a
                        href="/"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-moon text-night-950 font-bold rounded-xl hover:bg-moon/90 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Vezi Calendarul de Azi
                    </a>
                </div>
            </div>
        </div>
    );
}
