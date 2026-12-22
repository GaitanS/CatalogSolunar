const questions = [
    ['Ce înseamnă nota de la 1 la 5?', 'Nota este mai mare în apropierea Lunii noi și a Lunii pline. Nu reprezintă un procent de reușită. Temperatura apei, nivelul și turbiditatea pot diferi chiar între două zone ale aceluiași lac.'],
    ['De ce orașele au același scor, dar ore diferite?', 'Nota folosește faza Lunii la o oră de referință comună. Răsăritul, apusul și tranzitul lunar depind de coordonate, așa că programul se schimbă odată cu locul.'],
    ['Cum citesc o perioadă de la 23:30 la 01:30?', 'Intervalul trece peste miezul nopții. Primele 30 de minute sunt în ziua de început, iar restul de 90 în ziua următoare. Orele afișate sunt ale României.'],
    ['De ce pot vedea solunarul fără prognoza meteo?', 'Orele se calculează astronomic pentru fiecare dată. Prognoza se afișează numai atunci când există o estimare meteo apropiată de ora cerută pentru ziua respectivă.'],
];

export default function FAQSection() {
    return (
        <section className="mb-8">
            <h2 className="mb-3 font-editorial text-2xl text-white">Cum citești calendarul</h2>
            {questions.map(([question, answer]) => (
                <details className="border-t border-white/10 py-4" key={question}>
                    <summary className="cursor-pointer font-semibold text-slate-100">{question}</summary>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{answer}</p>
                </details>
            ))}
            <a className="inline-block py-2 text-sm text-moon" href="/blog/ce-este-calendarul-solunar">Exemplu de calcul pentru o dimineață liberă &rarr;</a>
        </section>
    );
}
