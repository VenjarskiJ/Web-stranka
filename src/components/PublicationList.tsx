import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { Reveal } from './MotionPrimitives';

type Publication = { year: string; title: string; authors: string; venue: string; summary: string; url: string };
const slovakSummaries: Record<string, string> = {
  '2026': 'Efektívne párovanie príznakov pre stereo s malou bázou. Adaptívne prahovanie gradientu a Q-NCC dosahujú 98,9 % presnosť na dátach zameraných na človeka.',
  '2025': 'Ľahká metóda na tvorbu plynulého stredového pohľadu na tvár v reálnom čase pomocou rozšírených orientačných bodov, Delaunayovej triangulácie a afinných transformácií.',
  '2024': 'Segmentácia obrazu kombinujúca kľúčové body a obrysy na presné oddelenie popredia v posunutých stereo snímkach.',
  '2023': 'Porovnanie ukazuje, ako vrstvené hĺbkové obrazy znižujú artefakty a geometrické skreslenie oproti klasickému spájaniu obrazov.',
  '2022': 'Analýza automatického spájania pomocou lokálnych príznakov a hĺbkových obmedzení tradičných 2D metód v blízkych 3D scénach.',
};
export default function PublicationList({ publications, lang }: { publications: Publication[]; lang: 'en' | 'sk' }) {
  const [year, setYear] = useState('all');
  const [copied, setCopied] = useState('');
  const [copyError, setCopyError] = useState(false);
  const sk = lang === 'sk';
  const years = [...new Set(publications.map(publication => publication.year))];
  const visible = publications.filter(publication => year === 'all' || publication.year === year);
  async function copyCitation(publication: Publication) {
    try {
      await navigator.clipboard.writeText(`${publication.authors} (${publication.year}). ${publication.title}. ${publication.venue}. ${publication.url}`);
      setCopied(publication.url); setCopyError(false);
    } catch { setCopyError(true); }
  }
  return <>
    <div className="publication-toolbar" aria-label={sk ? 'Filtrovať publikácie podľa roku' : 'Filter publications by year'}>
      <div>{['all', ...years].map(value => <button type="button" key={value} aria-pressed={year === value} onClick={() => setYear(value)}>{value === 'all' ? sk ? 'Všetky práce' : 'All papers' : value}</button>)}</div>
      <span aria-live="polite">{visible.length} / {publications.length}</span>
    </div>
    {copyError && <p role="status">{sk ? 'Kopírovanie nie je dostupné. Citáciu môžete vybrať priamo v texte.' : 'Clipboard unavailable. You can select the citation text directly.'}</p>}
    <div className="publication-list">
      {visible.map(publication => <Reveal key={publication.url} className="publication-row">
        <div className="publication-row__year"><span>{publication.year}</span><i /></div>
        <div className="publication-row__body">
          <p className="publication-row__venue">{publication.venue}</p>
          <h3><a href={publication.url} target="_blank" rel="noreferrer">{publication.title}</a></h3>
          <p className="publication-row__authors">{publication.authors}</p>
          <p className="publication-row__summary">{sk ? slovakSummaries[publication.year] ?? publication.summary : publication.summary}</p>
          <div className="publication-actions">
            <a href={publication.url} target="_blank" rel="noreferrer"><ExternalLink size={15} />{sk ? 'Otvoriť publikáciu' : 'Read paper'}</a>
            {publication.year==='2026' && <a href="https://www.researchgate.net/publication/399171851_KRAFT_Keypoint_Robust_and_Adaptive_Feature_Tracking">{sk?'Plný text':'Full text'} ↗</a>}<button type="button" onClick={() => copyCitation(publication)}>{copied === publication.url ? <Check size={15} /> : <Copy size={15} />}{copied === publication.url ? sk ? 'Skopírované' : 'Copied' : sk ? 'Kopírovať citáciu' : 'Copy citation'}</button>
          </div>
        </div>
      </Reveal>)}
    </div>
  </>;
}
