// Die Fäden der Woche: Szenen, die nur an einem Wochentag spielen (Lindmoor neu, #neu).
// Jede Szene ist eine Baukasten-Begegnung (engine/muster.js) mit wenn: ctx.k === Tag. Die Figuren stehen schon
// am richtigen Ort, weil ihr Tagesablauf am selben Tag dorthin führt (woche(…) in figuren/*.js); hier wird nur
// geredet, gereicht, gedacht. pflicht: true heißt: Passt die Szene nicht, warnt das Prüfskript.
//
//   Montag     Aurel kommt an (Bahnsteig, Tür), Mira lässt das Tablett fallen, Ines zeigt Schrank zwei, Kalle fragt
//   Dienstag   Befragung im Saal mit Hanne und Bernds Wetterheft, Mittag mit Kalle (nachts: Wiebke sieht Gerold)
//   Mittwoch   Tobi beim Prüfer, Hanne muss sich setzen, Kalle und Bernd streiten am Stammtisch

import { plausch } from '../engine/muster.js';
import { L } from './plan.js';
import { MO, DI, MI } from './woche.js';
import { AUREL_ANKUNFT } from './figuren/unterdorf.js';

const am = (k) => (ctx) => ctx.k === k;
export const ROH = [];   // die Szenen als Beschreibung, für Werkzeuge (Gesprächsdauer nachrechnen)
const szene = (k, def) => { const d = { pflicht: true, ...def, k, wenn: am(k), t: typeof def.t === 'string' ? L(def.t) : def.t }; ROH.push(d); return plausch(d); };

// ------------------------------------------------------------------ Montag, 4. August
const moBahnsteig = szene(MO, {
  id: 'mo-bahnsteig', titel: 'Der Prüfer kommt an',
  beschreibung: 'Aurel Marin steigt mit einem schweren Koffer aus der Holzlandbahn. Kiepe, der Lastenroboter der Forstgenossenschaft, wartet schon.',
  t: AUREL_ANKUNFT + 3.5, wer: ['kiepe', 'aurel'],
  zeilen: [
    ['kiepe', 'Herr Marin? Kiepe, Lastenroboter der Forstgenossenschaft. Ich trage Ihr Gepäck.'],
    ['aurel', 'Ein Roboter als Gepäckträger. Lindmoor hat sich verändert.'],
    ['aurel', { gibt: 'koffer', an: 'kiepe' }],
    ['kiepe', 'Fünfzehn Kilo. Papier. Sie drucken noch aus?'],
    ['aurel', 'Was man ausdruckt, kann man nicht heimlich löschen.'],
    ['aurel', { ki: 'Ilse: Willkommen in Lindmoor. 214 Einwohner, eine Dorf-KI, keine Funklöcher. Zimmer 1 im Gasthaus.' }],
  ],
});

const moTuer = szene(MO, {
  id: 'mo-tuer', titel: 'Zimmer eins',
  beschreibung: 'Ruben empfängt den Gast an der Tür des Gasthauses. Er gibt ihm das Zimmer mit dem Blick auf die Mülltonnen.',
  t: L('10:09'), wer: ['ruben', 'aurel', 'kiepe'],
  zeilen: [
    ['ruben', 'Herr Marin. Ruben Voss. Willkommen im „Lindbach“.'],
    ['aurel', 'Danke. Ich hatte um ein Zimmer zur Linde gebeten.'],
    ['ruben', 'Zimmer eins. Auf den Hof. Die Linde ist belegt.'],
    ['aurel', { ki: 'Ilse: Zimmer drei ist laut Buchungsplan frei.' }],
    ['aurel', 'Zimmer eins ist gut.', { tu: 'nicken' }],
    ['kiepe', { gibt: 'koffer', an: 'aurel' }],
    ['ruben', { denk: 'Er hat Tobis Stirn. Nein. Tobi hat seine.' }],
  ],
});

const moTablett = szene(MO, {
  id: 'mo-tablett', titel: 'Das Tablett',
  beschreibung: 'Mira bringt Ruben Pfifferlinge für die Küche. Am Fenstertisch sitzt Aurel Marin, ihre erste Liebe aus dem Sommer 2027. Fünfzehn Jahre hat sie ihn nicht gesehen.',
  t: L('13:36'), wer: ['mira', 'ruben', 'aurel', 'ines'], abstand: 5, mit: { mira: 'pilzkorb' },
  zeilen: [
    ['mira', 'Ruben, Pfifferlinge vom Nordhang. Zwei Kilo, für die Pfanne.'],
    ['mira', { gibt: 'pilzkorb', an: 'ruben' }],
    ['ruben', 'Du bist ein Engel. Nimmst du Ines ihre Suppe mit? Fenstertisch.'],
    ['ruben', { gibt: 'tablett', an: 'mira' }],
    ['mira', { tu: 'stehen', blick: 'aurel', dauer: 1.6 }],
    ['pause', .6],
    ['mira', { tu: 'stehen', blick: 'aurel', traegt: null, dauer: 1.2 }],
    ['aurel', 'Mira?', { tu: 'sitzreden', blick: 'mira' }],
    ['mira', 'Aurel.', { blick: 'aurel' }],
    ['aurel', { ki: 'Ilse: Puls 112. Soll ich die Termine für heute Nachmittag verschieben?' }],
    ['aurel', 'Nein.', { tu: 'sitzreden', blick: false }],
    ['ines', 'Lass, Mira. Ich hatte eh keinen Hunger auf Suppe.', { tu: 'sitzreden', blick: 'mira' }],
    ['mira', { tu: 'hocken', dauer: 2.5, denk: 'Fünfzehn Jahre. Und dann Suppe auf dem Boden.' }],
    ['ruben', 'Ich mach das schon.', { tu: 'fegen', dauer: 3 }],
    ['mira', 'Ich muss los. Tobi. Also, nein. Ich muss einfach los.', { blick: 'ruben' }],
    ['ruben', { denk: 'Sie hat ihn erkannt. Natürlich hat sie ihn erkannt.' }],
    ['aurel', { denk: 'Sie hat es nicht vergessen. Ich auch nicht.' }],
  ],
});

const moSchrank = szene(MO, {
  id: 'mo-schrank', titel: 'Schrank zwei',
  beschreibung: 'Ines schließt dem Prüfer im Hain-Haus die Serverschränke auf. Er fragt nach dem Tablett. Sie zeigt ihm das Protokoll, fast alles.',
  t: L('16:50'), wer: ['aurel', 'ines'],
  zeilen: [
    ['aurel', 'Frau Okafor. Das vorhin mit dem Tablett …'],
    ['ines', 'Mira ist meine beste Freundin. Sie lässt nie was fallen. Nie.'],
    ['aurel', 'Schrank zwei, bitte.'],
    ['ines', 'Schrank zwei. Das Protokoll ist hier. Alles da.'],
    ['ines', { denk: 'Fast alles.' }],
    ['aurel', { ki: 'Ilse: Zugriffe mit Wartungsschlüssel P., jeweils nach 23 Uhr. In elf Nächten seit Mai.' }],
    ['aurel', 'Wer hat den Schlüssel P.?'],
    ['ines', 'Das steht in der Wartungsliste. Die bring ich Ihnen.', { tu: 'nicken' }],
  ],
});

const moStammtisch = szene(MO, {
  id: 'mo-stammtisch', titel: 'Kalle fragt den Prüfer',
  beschreibung: 'Am Stammtisch dreht sich Kalle zum Fenstertisch um. Er hat keine KI, aber eine Meinung. Gerold hört zu und lächelt.',
  t: L('20:08'), wer: ['kalle', 'aurel', 'gerold'], abstand: 7,
  zeilen: [
    ['gerold', 'Der Prüfer ist da. Gut so. Wer nichts zu verbergen hat, freut sich über einen Prüfer.', { tu: 'sitzreden' }],
    ['kalle', 'Sie sind der Prüfer? Ich hab keine KI. Prüfen Sie mich auch?', { tu: 'sitzreden', blick: 'aurel' }],
    ['aurel', 'Nur die, die abstimmen will.', { tu: 'sitzreden' }],
    ['kalle', 'Hain will gar nichts. Hain macht, was man ihr einstellt. Fragen Sie mal, wer.', { tu: 'sitzreden' }],
    ['gerold', 'Kalle. Lass den Mann essen.', { tu: 'sitzreden', blick: 'kalle' }],
    ['aurel', { denk: '„Wer.“ Notiert.' }],
  ],
});

// ------------------------------------------------------------------ Dienstag, 5. August
const diSaal = szene(DI, {
  id: 'di-saal', titel: 'Befragung im Saal',
  beschreibung: 'Aurel befragt Hanne im Saal des Lindenhauses. Da kommt Bernd herein, zum ersten Mal seit 2031, mit seinem Wetterheft unter dem Arm.',
  t: L('10:55'), wer: ['aurel', 'hanne', 'bernd'],
  zeilen: [
    ['aurel', 'Frau Voss, wie hat Hain in den letzten Jahren beraten?', { tu: 'sitzreden', blick: 'hanne' }],
    ['hanne', 'Gut. Meistens. Hain rechnet, wir reden, am Ende stimmen wir ab. So war es gedacht.', { tu: 'sitzreden' }],
    ['aurel', 'Und ab Sonntag?', { tu: 'sitzreden' }],
    ['hanne', 'Ab Sonntag rechnet sie und stimmt mit. Den Antrag hab ich geschrieben. Fragen Sie nicht, ob ich ihn noch mag.', { tu: 'sitzreden' }],
    ['bernd', 'Herr Prüfer. Mein Heft. Seit 1989. Links, was Hain sagt. Rechts, was ich sehe.', { tu: 'sitzreden', blick: 'aurel' }],
    ['bernd', { gibt: 'heft', an: 'aurel' }],
    ['aurel', { ki: 'Ilse: Elf Abweichungen seit Mai. Alle in Nächten mit Sturmwarnung. Alle dienstags oder freitags.' }],
    ['bernd', 'Löschen kann man Bleistift nicht. Nur ausradieren. Und das sieht man.', { tu: 'sitzreden' }],
    ['hanne', 'Bernd. Du warst seit 2031 nicht mehr im Lindenhaus.', { tu: 'sitzreden', blick: 'bernd' }],
    ['bernd', 'Ich bin ja auch nicht wegen euch hier.', { tu: 'sitzreden' }],
    ['aurel', { gibt: 'heft', an: 'bernd', sag: 'Ilse hat die Seiten fotografiert. Danke, Herr Kowalczyk.' }],
  ],
});

const diMittag = szene(DI, {
  id: 'di-mittag', titel: 'Der Mann ohne KI',
  beschreibung: 'Mittagstisch im Gasthaus. Aurel setzt sich so, dass er Kalle sehen kann, und fragt ihn, warum er keine KI hat. Gerold isst weiter.',
  t: L('13:20'), wer: ['aurel', 'kalle', 'gerold'], abstand: 7, ruhen: ['gerold'],
  zeilen: [
    ['aurel', 'Herr Strunk, Sie haben keine KI. Darf ich fragen, warum?', { tu: 'sitzreden', blick: 'kalle' }],
    ['kalle', 'Weil ich mir meine Fehler selbst aussuche.', { tu: 'sitzlachen' }],
    ['aurel', 'Und Hain? Hat Hain Fehler?', { tu: 'sitzreden' }],
    ['kalle', 'Hain hat einen Chef. Fragen Sie den.', { tu: 'sitzreden', blick: 'gerold' }],
    ['gerold', 'Kalle. Iss.', { tu: 'sitzreden', blick: 'kalle' }],
    ['kalle', { denk: 'Zweihundert bar. Heute Nacht wieder. Halt den Mund, Kalle.' }],
  ],
});

// ------------------------------------------------------------------ Mittwoch, 6. August
const miTobi = szene(MI, {
  id: 'mi-tobi', titel: 'Tobi fragt den Prüfer',
  beschreibung: 'Nach der Schule rennt Tobi im Regen ins Gasthaus und setzt sich neben Aurel. Er will alles über KI-Prüfung wissen. Keiner von beiden weiß, wer der andere ist.',
  t: L('13:33'), wer: ['tobi', 'aurel'],
  zeilen: [
    ['tobi', 'Sind Sie der Prüfer? Ich bin Tobi. Ich bau einen Greifarm. Darf ich was fragen?', { tu: 'sitzreden' }],
    ['aurel', 'Wenn ich auch was fragen darf.', { tu: 'sitzreden' }],
    ['tobi', 'Woran merkt man, ob eine KI lügt?', { tu: 'sitzreden' }],
    ['aurel', 'Man vergleicht, was sie sagt, mit dem, was draußen passiert. Und man fragt Leute mit Heften.', { tu: 'sitzreden' }],
    ['tobi', 'Wie Bernd! Der schreibt alles auf. Mit Bleistift.', { tu: 'sitzlachen' }],
    ['aurel', 'Wie alt bist du, Tobi?', { tu: 'sitzreden' }],
    ['tobi', 'Vierzehn. Im April geworden.', { tu: 'sitzreden' }],
    ['aurel', { ki: 'Ilse: April 2028. Neun Monate nach Juli 2027.' }],
    ['aurel', { denk: 'Hör auf zu rechnen. Du bist hier, um Hain zu prüfen.' }],
  ],
});

const miHanne = szene(MI, {
  id: 'mi-hanne', titel: 'Nur der Regen',
  beschreibung: 'Hanne kommt zum Mittagessen ins Gasthaus und sieht Tobi neben dem Prüfer sitzen, den Kopf schief, wie er. Sie muss sich setzen. Ruben merkt es.',
  t: L('14:36'), wer: ['hanne', 'ruben'],
  zeilen: [
    ['ruben', 'Mama? Alles in Ordnung? Du bist ganz weiß.'],
    ['hanne', 'Nur der Regen. Der geht mir in die Knie.', { tu: 'sitzreden' }],
    ['ruben', 'Ich bring dir einen Tee.'],
    ['hanne', { denk: 'Ruben. Mein Junge. Weißt du es?' }],
    ['ruben', { denk: 'Sie hat es gesehen. Jetzt weiß es noch eine.' }],
  ],
});

const miStreit = szene(MI, {
  id: 'mi-streit', titel: 'Bernd und Kalle',
  beschreibung: 'Gerold hustet zu Hause, also sitzt Bernd am Stammtisch. Er hat in der Nacht zum Mittwoch aus dem Fenster geschaut. Seit 1998 spielen die beiden Skat. Heute nicht.',
  t: L('19:52'), wer: ['bernd', 'kalle'],
  zeilen: [
    ['bernd', 'Kalle. Mein Heft sagt: Dienstagnacht kein Wind. Hain sagt: Sturm.', { tu: 'sitzreden', blick: 'kalle' }],
    ['kalle', 'Dann geh doch zum Prüfer mit deinem Heft. Ach so, warst du ja schon.', { tu: 'sitzreden' }],
    ['bernd', 'Und du lädst nachts Holz für die Roboter. Für die Roboter, gegen die du bist.', { tu: 'sitzreden' }],
    ['kalle', 'Sag das noch mal laut, Bernd.', { tu: 'sitzreden' }],
    ['bernd', 'Ich hab Augen. Und ein Fenster nach Osten.', { tu: 'sitzreden' }],
    ['kalle', { denk: 'Vierundvierzig Jahre Skat. Und jetzt das.' }],
    ['bernd', 'Morgen ist Donnerstag. Bring die Karten mit. Oder lass es.', { tu: 'sitzreden' }],
  ],
});

export const FAEDEN = [moBahnsteig, moTuer, moTablett, moSchrank, moStammtisch, diSaal, diMittag, miTobi, miHanne, miStreit];
