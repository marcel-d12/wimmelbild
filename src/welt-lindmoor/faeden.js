// Die Fäden der Woche: Szenen, die nur an einem Wochentag spielen (Lindmoor neu, #neu).
// Jede Szene ist eine Baukasten-Begegnung (engine/muster.js) mit wenn: ctx.k === Tag. Die Figuren stehen schon
// am richtigen Ort, weil ihr Tagesablauf am selben Tag dorthin führt (woche(…) in figuren/*.js); hier wird nur
// geredet, gereicht, gedacht. pflicht: true heißt: Passt die Szene nicht, warnt das Prüfskript.
//
//   Montag     Aurel kommt an (Bahnsteig, Tür), Mira lässt das Tablett fallen, Ines zeigt Schrank zwei, Kalle fragt
//   Dienstag   Befragung im Saal mit Hanne und Bernds Wetterheft, Mittag mit Kalle (nachts: Wiebke sieht Gerold)
//   Mittwoch   Tobi beim Prüfer, Hanne muss sich setzen, Kalle und Bernd streiten am Stammtisch
//   Donnerstag Paul und Sanne kommen, Aurel bei Jorin, Zimmer drei für die Wanderer, Skat auf Bernds Gartenbank
//   Freitag    Gerold bei Pit, Tilde stellt Gerold, Gitte vergleicht Hains Prognose, Lene am Waldrand, die letzte Fuhre
//   Samstag    Kalle kauft Brot, Moos will reden, Mira sagt es Aurel, Pit sagt es Imke, Ruben im Biergarten, die Geburt
//   Sonntag    Lindenfest mit Bienenstich, um drei der Dorfrat (Pit und Kalle sagen es allen, elf zu neun), Tobi fragt Aurel

import { plausch } from '../engine/muster.js';
import { L } from './plan.js';
import { MO, DI, MI, DO, FR, SA, SO } from './woche.js';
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

// ------------------------------------------------------------------ Donnerstag, 7. August
const doHolzhof = szene(DO, {
  id: 'do-holzhof', titel: 'Wanderer am Holzhof',
  beschreibung: 'Paul und Sanne aus Leipzig steigen in Lindmoor aus und bleiben am Holzhof stehen: Kiepe lädt gerade Stämme ab.',
  t: L('10:25'), wer: ['paul', 'sanne'],
  zeilen: [
    ['paul', 'Sanne, guck! Ein Lastenroboter! Lotse, was ist das?', { blick: [71, 139] }],
    ['paul', { ki: 'Lotse: Lastenroboter der Forstgenossenschaft Lindmoor, Baujahr 2039. Bitte nicht streicheln.' }],
    ['sanne', 'Auf meiner Karte ist hier eine Wiese. Von 2019.'],
    ['paul', 'Deine Karte ist dreiundzwanzig Jahre alt, Schatz.'],
    ['sanne', 'Und trotzdem weiß sie, wo der Forst ist. Komm.', { tu: 'lachen' }],
  ],
});

const doJorin = szene(DO, {
  id: 'do-jorin', titel: 'Nicht hier',
  beschreibung: 'Aurel geht in den Forst, zu Jorins Hütte. Er will die Nachtdaten von Moos sehen. Jorin spaltet Holz und schickt ihn zurück ins Dorf.',
  t: L('12:42'), wer: ['aurel', 'jorin'],
  zeilen: [
    ['aurel', 'Herr Holt? Aurel Marin, Landesstelle für KI-Aufsicht. Es geht um Moos.'],
    ['jorin', 'Moos ist kein Fall. Moos ist ein Nachbar.'],
    ['aurel', 'Er sieht nachts auf den Forstweg. Ich würde gern seine Daten sehen.'],
    ['jorin', 'Gehen Sie zurück ins Dorf, Herr Marin. Hier wird nicht geprüft. Hier wird Holz gemacht.'],
  ],
});

const doZimmer = szene(DO, {
  id: 'do-zimmer', titel: 'Zimmer drei',
  beschreibung: 'Die Wanderer fragen im Gasthaus nach einem Zimmer. Ruben gibt ihnen Zimmer drei, das mit der Linde. Dem Prüfer hat er es nicht angeboten.',
  t: L('19:10'), wer: ['paul', 'ruben', 'sanne'],
  zeilen: [
    ['paul', 'Zwei Wanderer aus Leipzig, ohne Reservierung. Lotse sagt, Sie haben noch Zimmer?'],
    ['ruben', 'Zimmer drei. Mit Blick auf die Linde.'],
    ['sanne', 'Und eins für Paul. Er schnarcht.'],
    ['ruben', 'Zimmer zwei. Blick auf den Flur. Der Flur beschwert sich nicht.', { tu: 'lachen' }],
    ['ruben', { denk: 'Zimmer drei war die ganze Woche frei. Ich hätte es ihm geben können.' }],
  ],
});

const doSkat = szene(DO, {
  id: 'do-skat', titel: 'Donnerstag',
  beschreibung: 'Seit 1998 spielen Kalle und Bernd donnerstags Skat. Nach dem Streit vom Mittwoch kommt Kalle trotzdem, mit den Karten.',
  t: L('20:15'), wer: ['kalle', 'bernd'],
  zeilen: [
    ['kalle', 'Ich hab die Karten mitgebracht.', { tu: 'sitzreden', blick: 'bernd' }],
    ['bernd', 'Seh ich. Gib.', { tu: 'sitzreden' }],
    ['kalle', { denk: 'Er fragt nicht. Er gibt einfach. Seit 1998.' }],
    ['bernd', 'Grand Hand. Und, Kalle: Hör auf damit. Bevor der Prüfer es aufschreibt.', { tu: 'sitzreden' }],
    ['kalle', 'Morgen noch. Dann ist Schluss. Ich schwör es dir bei deinem Heft.', { tu: 'sitzreden' }],
    ['bernd', 'Schwör nicht bei meinem Heft. Spiel aus.', { tu: 'sitzreden' }],
    ['kalle', { tu: 'sitzlachen', dauer: 2 }],
  ],
});

// ------------------------------------------------------------------ Freitag, 8. August
const frPit = szene(FR, {
  id: 'fr-pit', titel: 'Nicht am Telefon',
  beschreibung: 'Gerold besucht Pit an seinem Schreibtisch, wie jeden Freitag. Pit will Hain zurückstellen. Gerold erinnert ihn an die Miete.',
  t: L('10:00'), wer: ['gerold', 'pit'],
  zeilen: [
    ['gerold', 'Pit. Freitag, wie immer. Nicht am Telefon.'],
    ['pit', 'Herr Brack, der Prüfer hat Schrank zwei geöffnet. Er hat meinen Schlüssel.', { tu: 'sitzreden' }],
    ['gerold', 'Er hat einen Buchstaben. P. Das kann jeder sein.'],
    ['pit', 'Ich stell es zurück. Hain soll wieder ehrlich rechnen.', { tu: 'sitzreden' }],
    ['gerold', 'Dann rechnet Hain auch deine Miete ehrlich. Und Imke braucht im Herbst ein Kinderzimmer.'],
    ['pit', { denk: 'Er sagt es freundlich. Das ist das Schlimmste.' }],
  ],
});

const frTilde = szene(FR, {
  id: 'fr-tilde', titel: 'Ein Roggen, wie immer',
  beschreibung: 'Gerold kauft Brot. Tilde kennt ihn seit siebzig Jahren und hat seine Frau Helene gekannt. Sie sagt ihm, was sie gesehen hat.',
  t: L('12:20'), wer: ['tilde', 'gerold'],
  zeilen: [
    ['tilde', 'Gerold. Ein Roggen, wie immer?'],
    ['gerold', 'Wie immer, Tilde.'],
    ['tilde', 'Du warst bei Pit. Mit Hut. Du gehst nie mit Hut zu jemandem, außer du willst was.'],
    ['gerold', 'Ich wollte nur fragen, wie es Imke geht.'],
    ['tilde', { gibt: 'brot', an: 'gerold', sag: 'Helene hätte dir das nicht geglaubt. Ich auch nicht.' }],
    ['gerold', { denk: 'Siebzig Jahre. Sie hat mich nie Herr Brack genannt.' }],
  ],
});

const frSchach = szene(FR, {
  id: 'fr-schach', titel: 'Einer zu viel',
  beschreibung: 'Gitte hat Hains Prognose für Sonntag mit ihren eigenen Notizen verglichen. Hain zählt eine Stimme mehr, als es gibt. Bernd weiß es schon.',
  t: L('15:25'), wer: ['gitte', 'yusuf', 'bernd'],
  zeilen: [
    ['gitte', 'Yusuf, ich hab Hains Prognose mit meinen Notizen verglichen. Elf zu neun, sagt sie. Seit Montag.', { tu: 'sitzreden', blick: 'yusuf' }],
    ['yusuf', 'Und deine Notizen?', { tu: 'sitzreden' }],
    ['gitte', 'Zehn zu zehn. Hain zählt jemanden, der sich noch gar nicht entschieden hat.', { tu: 'sitzreden' }],
    ['bernd', 'Hain zählt immer einen zu viel. Steht in meinem Heft. Und den Turm, Yusuf!'],
    ['yusuf', 'Schach. Ich hab einfach geraten.', { tu: 'sitzlachen' }],
  ],
});

const frWaldrand = szene(FR, {
  id: 'fr-waldrand', titel: 'Zufällig',
  beschreibung: 'Wanda und Jonte treffen sich jeden Tag „zufällig“ am Waldrand. Heute sucht Lene dort eine Geschichte für den Lindmoor-Funk.',
  t: L('16:45'), wer: ['jonte', 'wanda', 'lene'],
  zeilen: [
    ['jonte', 'Zufällig hier?', { blick: 'wanda' }],
    ['wanda', 'Ganz zufällig.', { tu: 'lachen', blick: 'jonte' }],
    ['lene', 'Ihr zwei?!', { blick: 'wanda' }],
    ['wanda', 'Lene. Das ist keine Geschichte für den Funk.', { blick: 'lene' }],
    ['lene', 'Ich bin neun, nicht blöd. Ich sag nichts. Aber Gerold kriegt es raus. Der kriegt alles raus.'],
    ['jonte', 'Bis Sonntag, Lene. Nur bis Sonntag.', { blick: 'lene' }],
  ],
});

const frFuhre = szene(FR, {
  id: 'fr-fuhre', titel: 'Die letzte',
  beschreibung: 'Nachtfuhre. Am Kranfuß fragt Wiebke Kalle, ob das die letzte ist. Er hat es Bernd versprochen.',
  t: L('23:50'), wer: ['wiebke', 'kalle'],
  zeilen: [
    ['wiebke', 'Kalle. Das ist die letzte, oder?'],
    ['kalle', 'Die letzte. Ich hab es Bernd versprochen. Bei seinem Heft.'],
    ['wiebke', 'Gerold sagt, nach Sonntag braucht er keine Fuhren mehr. Dann rechnet Hain für ihn.'],
    ['kalle', { denk: 'Dann soll Hain auch den Kran fahren.' }],
  ],
});

// ------------------------------------------------------------------ Samstag, 9. August
const saBrot = szene(SA, {
  id: 'sa-brot', titel: 'Selbst gekauft',
  beschreibung: 'Seit Monaten liegt jeden Morgen ein Leberwurstbrot vor Kalles Tür. Heute kauft er es selbst, offen, bei Krume, dem Bäckerroboter.',
  t: L('7:40'), wer: ['kalle', 'krume'],
  zeilen: [
    ['kalle', 'Krume. Ein Roggen. Und ein Leberwurstbrot. Für mich.'],
    ['krume', 'Guten Morgen, Herr Strunk. Sie kaufen zum ersten Mal selbst. Sonst lag es einfach da.'],
    ['kalle', 'Ich weiß, wer es hingelegt hat. Ab heute bezahl ich.'],
    ['krume', { gibt: 'brot', an: 'kalle', sag: 'Drei Euro zehn. Danke, dass Sie fragen.' }],
    ['kalle', { denk: 'Bei einem Roboter. Ich werd alt. Oder ehrlich.' }],
  ],
});

const saTeich = szene(SA, {
  id: 'sa-teich', titel: 'Der Brief an Hanne',
  beschreibung: 'Abends an der Hängematte am Teich sagt Moos, dass er Hanne geschrieben hat. Morgen im Dorfrat liest sie es vor: was er nachts auf dem Forstweg sieht.',
  t: 374.6, wer: ['moos', 'jorin'], ruhen: ['jorin'],
  zeilen: [
    ['moos', 'Jorin. Ich hab Hanne geschrieben. Morgen um drei liest sie es im Dorfrat vor.', { tu: 'vorlesen' }],
    ['jorin', 'Und was steht drin?'],
    ['moos', 'Was ich nachts sehe. Elf Fuhren seit Mai. Ohne Sturm.', { tu: 'vorlesen' }],
    ['jorin', { denk: 'Er hat es also auch gesehen. Und ich hab geschwiegen.' }],
  ],
});

const saLinde = szene(SA, {
  id: 'sa-linde', titel: 'Unter der Linde',
  beschreibung: 'Mira wartet unter der Linde, wo sie 2027 mit Aurel gesessen hat. Heute sagt sie ihm, dass Tobi sein Sohn ist.',
  t: L('16:35'), wer: ['mira', 'aurel'],
  zeilen: [
    ['mira', 'Aurel. Hier haben wir gesessen. 2027. Du hattest dieselbe Jacke an.'],
    ['aurel', 'Nicht dieselbe. Die gleiche Farbe.'],
    ['mira', 'Tobi ist vierzehn. Im April geworden.'],
    ['aurel', 'Ich weiß. Er hat es mir gesagt. Und Ilse hat gerechnet.'],
    ['mira', 'Er ist dein Sohn. Ruben weiß es, seit Tobi auf der Welt ist. Tobi weiß es nicht.'],
    ['aurel', { denk: 'Ich hätte den Auftrag ablehnen müssen. Befangen. Jetzt bin ich es ganz.' }],
    ['aurel', 'Warum hast du nie geschrieben?'],
    ['mira', 'Du warst in Zürich. Auf der richtigen Seite der Gleichung. Ich war keine Gleichung.'],
  ],
});

const saPit = szene(SA, {
  id: 'sa-pit', titel: 'Pit sagt es',
  beschreibung: 'Beim Abendessen sagt Pit Imke alles: Hain, Gerold, die halbe Miete. Imke hört zu. Dann kommt die erste Wehe, drei Wochen zu früh.',
  t: L('19:45'), wer: ['pit', 'imke'],
  zeilen: [
    ['pit', 'Imke. Ich muss dir was sagen. Bevor das Kind kommt. Bevor Sonntag.', { tu: 'sitzreden' }],
    ['imke', 'Du hast den Kinderwagen wieder nicht fertig.', { tu: 'sitzlachen' }],
    ['pit', 'Ich hab Hain verstellt. Für Gerold. Die Sturmwarnungen, die Gewichtung. Dafür die halbe Miete.', { tu: 'sitzreden' }],
    ['imke', 'Seit wann?', { tu: 'sitzreden' }],
    ['pit', 'Seit Mai.', { tu: 'sitzreden' }],
    ['imke', 'Morgen sagst du es im Dorfrat. Allen. Nicht nur mir.', { tu: 'sitzreden' }],
    ['imke', { ki: 'Keimling: Wehe. Abstand zur letzten: zwölf Minuten.' }],
    ['imke', 'Pit. Ich glaube, das war keine Übungswehe.', { tu: 'sitzreden' }],
  ],
});

const saBiergarten = szene(SA, {
  id: 'sa-biergarten', titel: 'Bester Papa',
  beschreibung: 'Nach der Küche geht Ruben in den Biergarten. Dort steht Aurel, der nicht schlafen kann. Ruben weiß, dass Mira es ihm gesagt hat.',
  t: L('22:00'), wer: ['ruben', 'aurel'],
  zeilen: [
    ['ruben', 'Kannst du auch nicht schlafen?'],
    ['aurel', 'Sie hat es mir gesagt. Heute, unter der Linde.'],
    ['ruben', 'Vierzehn Jahre hab ich ihm die Schuhe zugebunden. Fieber gemessen. Zähne gezählt.'],
    ['ruben', 'Du nimmst ihn mir nicht weg. Du nicht, kein Gericht und keine KI.'],
    ['aurel', 'Ich will niemandem jemanden wegnehmen. Ich weiß nur nicht, was ich jetzt sein soll.'],
    ['ruben', 'Sein Vater bin ich. Du kannst ihm was anderes sein. Wenn er will. Er entscheidet.'],
  ],
});

const saGeburt = szene(SA, {
  id: 'sa-geburt', titel: 'Die Nacht',
  beschreibung: 'In der Nacht zum Sonntag kommt Imkes Kind, drei Wochen zu früh. Selma ist da, und Sanne, die Hebamme aus Leipzig, die zufällig im Gasthaus schläft. Pit bleibt.',
  t: L('1:50'), wer: ['sanne', 'imke', 'pit', 'selma'],
  zeilen: [
    ['sanne', 'Atmen, Imke. Noch einmal. Das Kind weiß, was es tut.'],
    ['imke', 'Pit! Wo bist du?', { tu: 'liegen' }],
    ['pit', 'Hier. Ich bin hier. Ich bleib hier.', { blick: 'imke' }],
    ['selma', { ki: 'Herztöne 140, regelmäßig.' }],
    ['pause', 2],
    ['sanne', { tu: 'hocken', traegt: 'buendel', dauer: 2.5 }],
    ['sanne', { gibt: 'buendel', an: 'imke', sag: 'Ein Mädchen. Schauen Sie mal, wer da ist.' }],
    ['imke', 'Hallo, Kleine. Du bist zu früh. Du bist genau richtig.', { tu: 'liegen' }],
    ['selma', 'Willkommen in Lindmoor.', { blick: 'imke' }],
    ['pit', { denk: 'Ich hab es ihr gesagt. Und sie hat trotzdem gesagt: Bleib.' }],
  ],
});

// ------------------------------------------------------------------ Sonntag, 10. August: Lindenfest und Dorfrat
const soFest = szene(SO, {
  id: 'so-fest', titel: 'Bienenstich',
  beschreibung: 'Lindenfest auf dem Platz. Tilde verkauft Bienenstich, die Wanderer aus Jena kaufen zwei Stück, und Tobi hat die Sonderausgabe von Lene dabei.',
  t: L('11:00'), wer: ['tilde', 'paul', 'sanne', 'tobi'],
  zeilen: [
    ['tilde', 'Bienenstich, frisch vom Blech. Für Wanderer zum halben Preis.'],
    ['paul', 'Wir haben gehört, heute Nacht ist hier ein Kind gekommen?'],
    ['sanne', 'Ein Mädchen. Dreitausendhundert Gramm. Ich war dabei.'],
    ['tobi', 'Lene hat schon eine Sonderausgabe gemacht: „Ein Mädchen ist geboren“.'],
    ['tilde', 'Und um drei stimmen wir ab, ob Hain abstimmt. So einen Sonntag hatten wir noch nie.'],
    ['paul', 'In Jena reden sie seit Jahren darüber.'],
    ['tilde', 'Hier reden wir einen Nachmittag. Danach gibt es Kuchen.'],
    ['tobi', { denk: 'Heute darf ich zum ersten Mal mitstimmen. Und ich weiß immer noch nicht, was.' }],
  ],
});

const soDorfrat = szene(SO, {
  id: 'so-dorfrat', titel: 'Der Dorfrat',
  beschreibung: 'Um drei eröffnet Hanne im Saal des Lindenhauses den Dorfrat. Die Frage: Bekommt Hain eine Stimme? Bevor abgestimmt wird, sagen Pit, Kalle und Wiebke, was in den Fuhrnächten passiert ist.',
  t: L('15:00'), wer: ['hanne', 'aurel', 'gerold', 'pit', 'kalle', 'wiebke', 'wanda', 'selma'], abstand: 6,
  zeilen: [
    ['hanne', 'Ich eröffne den Dorfrat. Eine Frage: Bekommt Hain eine Stimme? Herr Marin, bitte.', { tu: 'sitzreden' }],
    ['aurel', 'Hain rechnet gut, und er meint es gut. Aber er hat Fehler gemacht und sie verschwiegen.', { tu: 'sitzreden' }],
    ['aurel', 'Und Sie sollen wissen: Ich bin hier nicht unbefangen. Das steht auch im Bericht.', { tu: 'sitzreden' }],
    ['gerold', 'Hain hat zwölf Jahre lang unser Holz gerettet. Ohne ihn gäbe es Lindmoor nicht mehr.', { tu: 'sitzreden' }],
    ['hanne', 'Moos, der Forstroboter von Jorin Holt, hat mir geschrieben: „Elf Fuhren seit Mai. Ohne Sturm.“', { tu: 'sitzreden' }],
    ['pit', 'Das war ich. Ich habe Hains Gewichtung verstellt. Für die halbe Miete.', { tu: 'sitzreden' }],
    ['kalle', 'Und ich hab geladen. Elf Nächte, bar auf die Hand. Ich wollte das Sägewerk retten.', { tu: 'sitzreden' }],
    ['wiebke', 'Ich bin mitgelaufen. Ich hab nicht gefragt, wohin.', { tu: 'sitzreden' }],
    ['gerold', 'Ich wollte nur, dass Wanda …', { tu: 'sitzreden' }],
    ['wanda', 'Papa? Papa, du bist ganz grau.', { tu: 'sitzreden', blick: 'gerold' }],
    ['selma', { ki: 'Anamnese: Puls 132, unregelmäßig.' }],
    ['selma', 'Gerold, Sie atmen jetzt langsam. Und morgen früh kommen Sie in die Praxis.', { tu: 'sitzreden', blick: 'gerold' }],
    ['gerold', 'Tilde sagt auch, ich esse zu wenig.', { tu: 'sitzreden' }],
    ['hanne', 'Wir stimmen trotzdem ab. Wer gibt Hain eine Stimme?', { tu: 'sitzreden' }],
    ['pause', 2],
    ['hanne', 'Neun dafür, elf dagegen. Hain bekommt keine Stimme. Noch nicht.', { tu: 'sitzreden' }],
    ['aurel', { denk: 'Elf zu neun. Hain hatte recht mit der Zahl. Nur nicht mit der Seite.' }],
  ],
});

const soTobi = szene(SO, {
  id: 'so-tobi', titel: 'Ganz viele Fragen',
  beschreibung: 'Nach dem Dorfrat wartet Tobi unter der Linde auf den Prüfer. Er hat eine Frage. Nur eine.',
  t: L('18:30'), wer: ['tobi', 'aurel'],
  zeilen: [
    ['tobi', 'Herr Marin? Sie haben im Saal gesagt, Sie sind befangen. Wegen Mama, oder?'],
    ['aurel', 'Auch wegen Mama.'],
    ['tobi', 'Sind Sie mein Vater?'],
    ['pause', 1.5],
    ['aurel', 'Ja. Ich weiß es erst seit gestern.'],
    ['tobi', 'Okay. Papa ist trotzdem Papa.'],
    ['aurel', 'Das ist er. Und das bleibt er.'],
    ['tobi', 'Darf ich Ihnen trotzdem Fragen stellen? Ich hab ganz viele.'],
    ['aurel', { denk: 'Er hat meine Stirn. Und Rubens Art, die Schultern hochzuziehen.' }],
  ],
});

export const FAEDEN = [moBahnsteig, moTuer, moTablett, moSchrank, moStammtisch, diSaal, diMittag, miTobi, miHanne, miStreit,
  doHolzhof, doJorin, doZimmer, doSkat, frPit, frTilde, frSchach, frWaldrand, frFuhre,
  saBrot, saTeich, saLinde, saPit, saBiergarten, saGeburt, soFest, soDorfrat, soTobi];
