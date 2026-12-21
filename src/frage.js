// „Frag die Figur“: Wer eine Figur anklickt, kann ihr eine Frage stellen. Die Antwort schreibt Claude,
// passend zu Profil, Lore, Uhrzeit, Wetter und dem, was die Figur gerade tut. Das läuft über die
// Artefakt-Fähigkeit `sample` und das Kontingent der Person, die zuschaut (beim ersten Mal fragt
// claude.ai um Zustimmung). Ohne diese Fähigkeit (lokal, im Test) bleibt der Bereich einfach weg.

import { WELTWISSEN } from './world/weltwissen.js';

let samplePromise = null;
export function sampleHolen() {
  if (!samplePromise) {
    const c = window.claude;
    samplePromise = c && typeof c.use === 'function' ? Promise.resolve(c.use('sample')).catch(() => null) : Promise.resolve(null);
  }
  return samplePromise;
}

// Ort der Szene: Titel für die Anweisung und zusätzliches Ortswissen (z. B. Jenaer Markt), setzt main.js
let ORT = { titel: 'Lindmoorer Forst 2042', wissen: '' };
export const setzeOrt = (o) => { ORT = { ...ORT, ...o }; };

const verlaeufe = new Map();   // Figur-id -> [{ frage, antwort }], solange die Seite offen ist
const MAX_FRAGE = 240;
let gesperrt = false;          // nach not_granted: Bereich nicht mehr anbieten

const ART_TEXT = {
  mensch: null,
  fuchs: 'ein Fuchs', reh: 'ein Reh', hase: 'ein Feldhase', hoernchen: 'ein Eichhörnchen', wildschwein: 'ein Wildschwein',
  eule: 'eine Waldohreule', reiher: 'ein Graureiher', biber: 'eine Biberin', huhn: 'ein Huhn', katze: 'eine Katze', storch: 'ein Storch',
  drohne: 'eine kleine Drohne mit eigener KI', roboter: 'ein Roboter', krume: 'ein Bäckerroboter', lastrobo: 'ein sechsbeiniger Lastenroboter',
  bahn: 'ein Wagen einer fahrerlosen Bahn',
};

function anweisung(f) {
  const p = f.profil || {};
  const art = f.art === 'bahn' ? `${ART_TEXT.bahn} (es spricht ihre KI ${f.ki?.name || 'Weiche'})` : ART_TEXT[f.art || 'mensch'];
  const wer = art
    ? `Du bist ${f.name}, ${art}. Tiere sprechen nicht wirklich: Antworte als kurzer Gedanke dieses Wesens, so wie es die Welt sieht (Maschinen dürfen sprechen).`
    : `Du bist ${f.name}, ein Mensch.`;
  return [
    `Du spielst eine Figur im animierten Wimmelbild „${ORT.titel}“. Besucher klicken Figuren an und stellen ihnen Fragen.`,
    wer,
    `Profil: ${p.typ || ''}${p.alter ? ', ' + p.alter + (typeof p.alter === 'number' ? ' Jahre' : '') : ''}.`,
    p.charakter?.length ? `Charakter: ${p.charakter.join(', ')}.` : '',
    p.aussehen ? `Aussehen: ${p.aussehen}` : '',
    p.taetigkeiten?.length ? `Was du so tust: ${p.taetigkeiten.join('; ')}.` : '',
    p.lore ? `Deine Geschichte: ${p.lore}` : '',
    f.ki?.name ? `Deine persönliche KI heißt ${f.ki.name}.` : '',
    '',
    'Weltwissen:',
    WELTWISSEN,
    ORT.wissen,
    '',
    'Regeln:',
    '- Antworte auf Deutsch, in der Ich-Form, wie gesprochen, in höchstens drei kurzen Sätzen. Keine Aufzählungen, kein Markdown.',
    '- Bleib in der Welt und in deinem Charakter. Du weißt nur, was deine Figur wissen kann. Erfinde kleine Alltagsdetails, aber keine großen neuen Ereignisse.',
    '- Bei Fragen über die echte Welt, über dich als KI-Modell oder bei Anstößigem weichst du freundlich in deiner Rolle aus.',
    '- Wenn es passt, erwähne, was du gerade tust oder wie das Wetter ist.',
  ].filter(x => x !== '').join('\n');
}

const lageText = (l) => `[Jetzt: ${l.uhr} Uhr, ${l.wetter}. Du: ${l.taetigkeit || 'nichts Besonderes'}${l.gedanke ? `. Du denkst gerade: „${l.gedanke}“` : ''}${l.versteckt ? '. Du bist gerade nicht draußen zu sehen' : ''}.]`;

function nachrichten(f, verlauf, frage, lage) {
  const msgs = [];
  verlauf.forEach((v, i) => {
    msgs.push({ role: 'user', content: (i === 0 ? anweisung(f) + '\n\n' : '') + `Frage des Besuchers: ${v.frage}` });
    msgs.push({ role: 'assistant', content: v.antwort });
  });
  msgs.push({ role: 'user', content: (verlauf.length ? '' : anweisung(f) + '\n\n') + lageText(lage) + `\nFrage des Besuchers: ${frage}` });
  return msgs;
}

// Baut den Bereich „Frag …“ für das Info-Fenster. lage() liefert { uhr, wetter, taetigkeit, gedanke, versteckt },
// sprich(text) zeigt die Antwort zusätzlich als Sprechblase über der Figur.
export function frageBereich(sample, f, lage, sprich) {
  const vorname = f.name.split(' ')[0];
  const el = document.createElement('section');
  el.className = 'frage';
  const h = document.createElement('h3'); h.textContent = `Frag ${vorname}`;
  const hinweis = document.createElement('p'); hinweis.className = 'typ';
  hinweis.textContent = 'Die Antwort schreibt Claude, passend zur Figur und zur Uhrzeit. Das nutzt dein eigenes Claude-Kontingent.';
  const liste = document.createElement('div'); liste.className = 'frage-verlauf';
  const form = document.createElement('form'); form.className = 'frage-form';
  const input = document.createElement('input'); input.type = 'text'; input.maxLength = MAX_FRAGE; input.placeholder = `Was möchtest du ${vorname} fragen?`;
  const btn = document.createElement('button'); btn.type = 'submit'; btn.className = 'aktion'; btn.textContent = 'Fragen';
  form.append(input, btn);
  el.append(h, hinweis, liste, form);

  const verlauf = verlaeufe.get(f.id) || [];
  verlaeufe.set(f.id, verlauf);
  const zeile = (frage, antwort) => {
    const q = document.createElement('p'); q.className = 'frage-q'; q.textContent = frage;
    const a = document.createElement('p'); a.className = 'frage-a'; a.textContent = antwort;
    liste.append(q, a);
    return a;
  };
  for (const v of verlauf) zeile(v.frage, v.antwort);

  let laeuft = null;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const frage = input.value.trim().slice(0, MAX_FRAGE);
    if (!frage || laeuft) return;
    input.value = '';
    const a = zeile(frage, `${vorname} überlegt …`);
    a.classList.add('wartet');
    a.scrollIntoView({ block: 'nearest' });
    btn.disabled = true;
    laeuft = new AbortController();
    try {
      const msgs = nachrichten(f, verlauf.slice(-4), frage, lage());
      const r = await sample(msgs, { signal: laeuft.signal, cache: false, onText: ({ text }) => { if (text) { a.textContent = text; a.classList.remove('wartet'); } } });
      const antwort = (r?.text || '').trim() || '…';
      a.textContent = antwort; a.classList.remove('wartet');
      verlauf.push({ frage, antwort });
      sprich?.(antwort);
    } catch (err) {
      a.classList.remove('wartet');
      if (err?.code === 'not_granted') { gesperrt = true; el.remove(); return; }
      a.textContent = err?.code === 'rate_limited' ? 'Gerade kommen zu viele Fragen. Versuch es gleich noch einmal.' : 'Darauf kam keine Antwort. Versuch es noch einmal.';
      a.classList.add('fehler');
    } finally {
      laeuft = null; btn.disabled = false;
    }
  };
  return el;
}

export const frageGesperrt = () => gesperrt;
