import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Politica de Confidențialitate | Calendar Solunar',
    description: 'Politica de confidențialitate și protecția datelor personale pentru Calendar Solunar.',
    alternates: { canonical: 'https://calendarsolunar.ro/confidentialitate' },
};

export default function ConfidentialitatePage() {
    return (
        <div className="min-h-screen pb-12 pt-4 md:pt-6">
            <div className="container-custom">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl md:text-4xl font-editorial text-white mb-8 tracking-tight">
                        Politica de Confidențialitate
                    </h1>

                    <div className="prose prose-invert prose-night max-w-none">
                        <div className="card-panel p-6 md:p-8 space-y-6 text-night-300 leading-relaxed">

                            <p className="text-night-400 text-sm">
                            Ultima actualizare: 21 decembrie 2026
                            </p>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">1. Introducere</h2>
                                <p>
                                    Calendar Solunar ("noi", "site-ul") respectă confidențialitatea vizitatorilor săi. Această politică explică modul în care colectăm, utilizăm și protejăm informațiile dumneavoastră.
                                </p>
                                <p className="mt-3">
                                    Site-ul calendarsolunar.ro este administrat de <strong className="text-white">Gaitan Silviu</strong>, persoană fizică, care este operatorul datelor descrise în această politică.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">2. Date Colectate</h2>
                                <p>Putem colecta următoarele tipuri de date:</p>
                                <ul className="list-disc list-inside space-y-2 mt-3 ml-2">
                                <li><strong className="text-white">Locație:</strong> Orașul și coordonatele selectate se transmit serverului în adresa paginii. Localizarea prin dispozitiv se face la cerere, cu permisiunea browserului. Coordonatele pot rămâne în istoric sau în adresa distribuită.</li>
                                <li><strong className="text-white">Meteo:</strong> Pentru prognoză, serverul solicită date de la MET Norway pe baza coordonatelor rotunjite la două zecimale.</li>
                                <li><strong className="text-white">Jurnal:</strong> Specia, greutatea, ora, localitatea, faza Lunii și tipul perioadei sunt păstrate local în browser. Puteți șterge capturi individual sau toate datele site-ului din browser.</li>
                                    <li><strong className="text-white">Date de contact:</strong> Nume și email, doar dacă ne scrieți pe e-mail.</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">3. Utilizarea Datelor</h2>
                                <p>Utilizăm datele colectate pentru:</p>
                                <ul className="list-disc list-inside space-y-2 mt-3 ml-2">
                                    <li>Furnizarea și îmbunătățirea serviciilor noastre</li>
                                    <li>Personalizarea experienței utilizatorului</li>
                                    <li>Răspunsuri la solicitările dumneavoastră</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">4. Cookie-uri</h2>
                                <p>
                                Pentru jurnal folosim stocarea locală a browserului. Vedeți <a className="text-moon underline" href="/cookies">politica de cookie-uri și stocare</a> pentru detalii despre publicitate și ștergerea datelor.
                            </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">5. Google AdSense</h2>
                                <p>
                                Pe anumite pagini folosim Google AdSense. Google și partenerii săi pot utiliza cookie-uri, identificatori și adresa IP pentru difuzarea și măsurarea anunțurilor. Personalizarea poate ține cont de vizite anterioare pe acest site sau pe alte site-uri, în funcție de consimțământ.
                                {' '}<a className="text-moon underline" href="https://policies.google.com/technologies/partner-sites?hl=ro">Cum utilizează Google datele pe site-urile partenere</a>.
                                </p>
                                <p className="mt-3">
                                    Puteți renunța la publicitatea personalizată vizitând <a href="https://www.google.com/settings/ads" className="text-moon hover:underline" target="_blank" rel="noopener noreferrer">Setări reclame Google</a>.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">6. Drepturile Dumneavoastră (GDPR)</h2>
                                <p>În conformitate cu GDPR, aveți dreptul să:</p>
                                <ul className="list-disc list-inside space-y-2 mt-3 ml-2">
                                    <li>Accesați datele personale pe care le deținem despre dumneavoastră</li>
                                    <li>Solicitați rectificarea datelor incorecte</li>
                                    <li>Solicitați ștergerea datelor ("dreptul de a fi uitat")</li>
                                    <li>Vă opuneți prelucrării datelor</li>
                                    <li>Solicitați portabilitatea datelor</li>
                                </ul>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">7. Securitatea Datelor</h2>
                                <p>
                                    Implementăm măsuri de securitate tehnice și organizatorice pentru a proteja datele dumneavoastră împotriva accesului neautorizat, pierderii sau distrugerii.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">8. Modificări</h2>
                                <p>
                                    Ne rezervăm dreptul de a actualiza această politică. Orice modificări vor fi publicate pe această pagină cu data ultimei actualizări.
                                </p>
                            </section>

                            <section>
                                <h2 className="text-xl font-display font-bold text-white mb-3">9. Contact</h2>
                                <p>
                                    Pentru întrebări sau solicitări referitoare la această politică, ne puteți contacta la:
                                </p>
                                <p className="mt-2">
                                    <strong className="text-white">Operator:</strong> Gaitan Silviu
                                </p>
                                <p className="mt-2">
                                    <strong className="text-white">Email:</strong>{' '}
                                    <a href="mailto:contact@calendarsolunar.ro" className="text-moon hover:underline">
                                        contact@calendarsolunar.ro
                                    </a>
                                </p>
                            </section>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
