// Gedanken je Wochentag und die Zeile „Heute, …“ im Steckbrief (Lindmoor neu, #neu).
// GEDANKEN: zusätzliche Gedanken mit { tag }, die an diesem Tag Vorrang vor dem Grundtag haben (main.js nimmt
// zuerst einen Gedanken mit passendem tag). HEUTE: je Figur sieben Sätze, Montag bis Sonntag (profil.woche).
// index.js hängt beides an die Figuren (mitWoche), die Figuren-Dateien bleiben dafür unberührt.

import { g } from './plan.js';
import { MO, DI, MI, DO, FR, SA, SO } from './woche.js';

const t = (tag, von, bis, text) => g(von, bis, text, { tag });

export const GEDANKEN = {
  aurel: [
    t(MO, '8:00', '10:00', 'Lindmoor. Fünfzehn Jahre. Der Bahnsteig ist neu, der Geruch nach Harz nicht.'),
    t(DI, '13:00', '15:30', 'Kalle trinkt Apfelschorle und redet wie einer, der sich verteidigt, bevor ihn jemand fragt.'),
    t(MI, '15:45', '18:00', 'Der Junge fragt wie ich früher. Alles auf einmal, und dann noch das Warum.'),
    t(DO, '14:00', '17:00', 'Jorin weiß etwas. Moos weiß mehr. Und keiner von beiden will es sagen.'),
    t(FR, '10:00', '16:00', 'Nebel. Hain hätte heute Sturm melden können, und keiner hätte es gemerkt.'),
    t(SA, '17:00', '19:30', 'Mein Sohn. Ich hab einen Sohn, und er heißt Tobi Voss.'),
    t(SO, '13:00', '15:00', 'Befangen. Ein Wort, zwei Sätze. Ich hätte es am Montag schreiben müssen.'),
  ],
  mira: [
    t(MO, '16:00', '22:00', 'Suppe auf dem Boden. Und er hat „Mira?“ gesagt, als wäre es eine Frage.'),
    t(DI, '13:50', '18:00', 'Ines sagt, ich soll mit ihm reden. Ines sagt viel.'),
    t(MI, '15:30', '22:00', 'Tobi war beim Prüfer. Natürlich war er das. Er ist wie er.'),
    t(DO, '13:50', '18:00', 'Tobi ist bei Ruben. Das Haus ist zu still, und ich höre mich denken.'),
    t(FR, '13:50', '18:00', 'Im Nebel sieht der Forst aus wie damals. Alles weich, nichts entschieden.'),
    t(SA, '14:00', '16:30', 'Heute. Unter der Linde. Wo sonst.'),
    t(SO, '18:20', '22:00', 'Tobi wird ihn fragen. Tobi fragt alles. Und Aurel wird nicht lügen, das konnte er nie.'),
  ],
  gerold: [
    t(MO, '15:30', '18:00', 'Marin. Den Namen kenne ich. 2027, der Student bei Hanne im Saal.'),
    t(DI, '18:00', '22:00', 'Heute Nacht wieder. Ein letztes Mal, dann ist Wanda sicher.'),
    t(MI, '11:00', '14:00', 'Der Prüfer will die Fuhrenbücher. Die Fuhrenbücher sind sauber. Das ist ja das Problem.'),
    t(DO, '14:00', '18:00', 'Holt hat Moos. Moos hat Augen. Ich hätte ihm nie die Parzelle geben dürfen. Doch.'),
    t(FR, '14:20', '18:00', 'Tilde hat es gesehen. Tilde sieht alles und sagt es nur mir.'),
    t(SA, '8:00', '12:00', 'Morgen. Elf Stimmen. Und mein Herz schlägt, wie es will.'),
    t(SO, '14:30', '17:45', 'Zwanzig Stühle. Und Hains Stuhl ist leer, wie immer. Heute stört mich das.'),
    t(SO, '19:30', '22:00', 'Wanda hat mich nach Hause gebracht. Früher hab ich sie getragen.'),
  ],
  pit: [
    t(MO, '12:30', '15:00', 'Ein Prüfer aus Erfurt. Er wird den Schlüssel P. finden. Er wird „Pit“ lesen.'),
    t(DI, '18:00', '22:00', 'Fuhrnacht. Hain meldet Sturm, weil ich ihm gesagt habe, dass er Sturm melden soll.'),
    t(MI, '7:45', '12:30', 'Regen. Den muss Hain wenigstens nicht erfinden.'),
    t(DO, '15:00', '17:00', 'Imke hat die Banane fotografiert. Ich hab gelacht und an Schrank zwei gedacht.'),
    t(FR, '12:30', '17:00', 'Gerold war da. „Nicht am Telefon.“ Ich will nie wieder etwas nicht am Telefon hören.'),
    t(SA, '17:00', '19:30', 'Heute Abend sag ich es ihr. Beim Essen. Vor dem Kinderwagen.'),
    t(SO, '14:30', '17:45', 'Imke hat gesagt: allen. Also allen. Auch Gerold. Gerade Gerold.'),
    t(SO, '19:15', '22:00', 'Ich hab es gesagt, vor allen. Jetzt baue ich den Kinderwagen fertig. Wirklich.'),
  ],
  wiebke: [
    t(MO, '16:00', '19:00', 'Ein Prüfer im Dorf. Funzel, wir fahren heute nicht. Es ist eh keine Fuhrnacht.'),
    t(DI, '16:00', '19:00', 'Heute Nacht wieder. Kiepe zieht links, und ich zieh den Kopf ein.'),
    t(MI, '16:00', '19:00', 'Regen. Kalle hat am Stammtisch gebrüllt. Durch zwei Wände gehört.'),
    t(DO, '16:00', '19:00', 'Kalle spielt Skat bei Bernd. Seit 1998. Manche Sachen bleiben.'),
    t(FR, '16:00', '19:00', 'Die letzte, hat Kalle gesagt. Das hat er im Mai auch gesagt.'),
    t(SA, '16:00', '19:00', 'Keine Fuhre. Ich schlafe trotzdem nicht. Morgen ist Dorfrat.'),
    t(SO, '12:40', '17:45', 'Tagsüber wach, unter Leuten. Wie früher an der Raststätte.'),
    t(SO, '18:25', '22:00', 'Ich hab es gesagt. Kalle hat mich angeschaut wie 1998.'),
  ],
  kalle: [
    t(MO, '17:45', '22:00', 'Der Prüfer sitzt am Stammtisch. Ich frag ihn einfach. Was soll schon passieren.'),
    t(DI, '14:00', '17:00', 'Ich hab zu viel geredet. Mit einem Prüfer. Heute Nacht wird geladen.'),
    t(MI, '21:00', '23:00', 'Bernd hat recht. Bernd hat immer recht. Deshalb kann ich ihn nicht leiden.'),
    t(DO, '14:00', '18:00', 'Heute Skat. Kein Holz, kein Geld, kein Gerold. Nur Bernd und die Karten.'),
    t(FR, '17:45', '21:00', 'Die letzte. Ich hab es Bernd versprochen. Bei seinem Heft.'),
    t(SA, '9:00', '13:00', 'Brot gekauft. Bei Krume, an der Theke, wo es alle sehen. War gar nicht so schwer.'),
    t(SO, '14:30', '17:45', 'Elf Nächte. Zweihundert pro Nacht. Ich sag die Zahl. Ganz genau.'),
    t(SO, '18:30', '22:00', 'Morgen ruf ich die Bank an. Und Wiebke. Erst Wiebke.'),
  ],
  bernd: [
    t(MO, '13:30', '17:30', 'Ein Prüfer aus Erfurt. Ob der weiß, was ein Thermometer ist?'),
    t(DI, '13:30', '17:30', 'Er hat das Heft gelesen. Seite für Seite. Seit 2031 hat das keiner getan.'),
    t(MI, '21:05', '23:00', 'Kalle hat gebrüllt. Wer brüllt, hat etwas zu verbergen. Steht in keinem Heft.'),
    t(DO, '17:30', '19:40', 'Donnerstag. Skat. Kalle verliert, und ich lass ihn nicht gewinnen.'),
    t(FR, '17:30', '21:00', 'Hain zählt immer einen zu viel. Bei den Stimmen wie beim Wind.'),
    t(SA, '13:30', '17:30', 'Heiß. 34 Grad, sagt das Thermometer. Hain sagt 33. Immerhin.'),
    t(SO, '17:50', '21:00', 'Elf zu neun. Ich hab dagegen gestimmt. Gegen Hain, nicht gegen Ines.'),
  ],
  tobi: [
    t(MO, '15:00', '19:00', 'Der Prüfer ist da! Mit einem Koffer! Kiepe hat ihn getragen!'),
    t(DI, '15:00', '19:00', 'Ich frag ihn morgen. Nach der Schule. Im Gasthaus. Ganz zufällig.'),
    t(MI, '15:45', '19:00', 'Er hat gesagt, ich soll Fragen stellen. Wie er. Ich hab ganz viele.'),
    t(DO, '15:00', '18:30', 'Bei Papa. Papa ist komisch diese Woche. Ganz still beim Abwasch.'),
    t(FR, '15:00', '19:00', 'Nebel! Der Greifarm sieht im Nebel genauso wenig wie ich.'),
    t(SA, '15:00', '19:00', 'Mama war heute bei der Linde. Allein. Mama ist nie allein bei der Linde.'),
    t(SO, '19:30', '22:00', 'Zwei Papas. Ich muss das Lene erzählen. Nein. Erst mal keinem.'),
  ],
  ines: [
    t(MO, '16:30', '19:00', 'Ich hab ihm Schrank zwei gezeigt. Fast alles. Das „fast“ liegt mir im Magen.'),
    t(DI, '13:30', '16:30', 'Er hat die Wartungsliste. Er weiß, wer P. ist. Ich hab nichts gesagt. Musste ich auch nicht.'),
    t(MI, '13:30', '16:30', 'Regen. Die Solardächer schlafen, der Speicher hält. Ich halte auch.'),
    t(DO, '13:30', '16:30', 'Mira redet nicht über ihn. Also redet sie nur über ihn.'),
    t(FR, '13:30', '16:30', 'Nebel und Fuhrnacht. Heute schaue ich mir das Protokoll live an. Mit Kaffee.'),
    t(SA, '13:30', '16:30', 'Heiß. 412 Kilowattstunden. Und morgen stimmen sie ab, ob der Rechner mitzählt.'),
    t(SO, '13:30', '18:00', 'Ich gehe nicht in den Dorfrat. Ich prüfe Hain jeden Monat. Heute prüft ihn das Dorf.'),
  ],
  finn: [
    t(MO, '14:00', '18:00', 'Wieder fehlt Holz in der Simulation. Der Fehler liegt bei mir. Oder?'),
    t(DI, '14:00', '18:00', 'Heute Nacht schau ich live zu. Wenn der Holzhof leichter wird, ohne Fuhre, dann bin nicht ich der Fehler.'),
    t(MI, '14:00', '18:00', 'Er wurde leichter. Elf Tonnen. Und Hain hat Sturm gemeldet. Es war windstill.'),
    t(DO, '14:00', '18:00', 'tobi_baut hat einen Greifarm, der zwei Pilze hält. Ich hab einen Holzhof, der Holz verliert.'),
    t(FR, '14:00', '20:00', 'Simulation der Abstimmung: elf zu neun gegen Hain. Ich schick sie Tobi. Ist das Wahlkampf?'),
    t(SA, '14:00', '18:00', 'Hitze. Die Lüfter laufen auf Anschlag. Ich auch.'),
    t(SO, '14:00', '18:00', 'Elf zu neun. Meine Simulation hatte recht. Ich hab trotzdem nicht abgestimmt. Ich bin nicht gemeldet.'),
  ],
  jorin: [
    t(MO, 75, 135, 'Ein Zug mehr als sonst heute früh. Einer mit Koffer, sagt der Lindmoor-Funk.'),
    t(DI, 75, 135, 'Wieder eine Fuhrnacht. Ich hab die Roboter gehört. Moos auch.'),
    t(MI, 75, 135, 'Regen. Der Wald trinkt. Ich trinke Kaffee. Beide zufrieden.'),
    t(DO, 75, 135, 'Der Prüfer will zu mir. Ich hab ihm gesagt: nicht hier. Hier ist Wald.'),
    t(FR, 75, 135, 'Nebel. Im Nebel fahren sie am liebsten, die Fuhren.'),
    t(SA, 75, 135, 'Morgen Abstimmung. Moos ist seit Tagen so still. Er rechnet etwas.'),
    t(SO, 75, 135, 'Heute liest Hanne vor, was Moos gesehen hat. Ich fälle meinen Baum. Jeder macht, was er kann.'),
  ],
};

export const HEUTE = {
  aurel: [
    'Kommt mit dem Zug aus Jena an, Kiepe trägt den Koffer. Mittags sieht er Mira wieder, nach fünfzehn Jahren. Abends fragt Kalle ihn am Stammtisch aus.',
    'Befragt Hanne im Saal, Bernd bringt sein Wetterheft. Mittags fragt er Kalle aus. Abends weiß er, wer der Schlüssel P. ist.',
    'Regen. Tobi setzt sich im Gasthaus neben ihn und stellt Fragen, eine nach der anderen.',
    'Geht in den Forst zu Jorin Holt, wegen Moos. Jorin schickt ihn weg: „Nicht hier.“',
    'Nebel. Er vergleicht Hains Sturmwarnungen mit der Station. Elf Nächte, kein Sturm.',
    'Unter der Linde sagt Mira ihm, dass Tobi sein Sohn ist. Nachts stellt Ruben ihn im Biergarten.',
    'Sagt im Dorfrat, dass er befangen ist. Danach fragt Tobi ihn unter der Linde: „Sind Sie mein Vater?“',
  ],
  mira: [
    'Bringt Ruben Pfifferlinge und lässt im Gasthaus das Tablett fallen: Aurel sitzt am Fenstertisch.',
    'Geht in den Forst wie jeden Tag. Ines fragt, ob sie mit ihm geredet hat. Nein.',
    'Regen. Tobi war beim Prüfer, erzählt er abends. Sie sagt nichts.',
    'Tobi zieht zu Ruben. Sie ist allein mit den Pilzen und ihren Gedanken.',
    'Nebel im Forst. Sie sammelt trotzdem, und sie entscheidet sich.',
    'Wartet unter der Linde auf Aurel und sagt ihm die Wahrheit über Tobi.',
    'Kommt aus dem Forst zu spät in den Dorfrat, mit dem Pilzkorb, und hört Aurel „befangen“ sagen.',
  ],
  gerold: [
    'Begrüßt am Stammtisch den Prüfer: „Wer nichts zu verbergen hat, freut sich über einen Prüfer.“',
    'Mittags sieht er zu, wie der Prüfer Kalle ausfragt. Nachts sitzt er allein im Hain-Haus. Wiebke sieht ihn.',
    'Fehlt am Stammtisch. Der Prüfer will die Fuhrenbücher sehen.',
    'Stammtisch wie immer. Kalle fehlt, der spielt Skat bei Bernd.',
    'Geht zu Pit, „nicht am Telefon“. In der Backstube sagt ihm Tilde, was sie gesehen hat.',
    'Ein stiller Tag auf Gut Brack. Er zählt Stimmen und kommt auf zehn.',
    'Im Dorfrat verliert er die Abstimmung und fast die Fassung. Selma bestellt ihn für morgen früh in die Praxis.',
  ],
  pit: [
    'Homeoffice. Hain meldet ihm, dass der Prüfer im Hain-Haus Schrank zwei öffnet.',
    'Fuhrnacht. Er weiß, dass Hain Sturm melden wird, weil er es so eingestellt hat.',
    'Regen. Er stellt nichts zurück.',
    'Imke zeigt ihm die Banane. Er lacht und denkt an etwas anderes.',
    'Gerold kommt vorbei, „nicht am Telefon“. Danach kann Pit nicht mehr arbeiten.',
    'Sagt Imke beim Abendessen alles. Dann kommen die Wehen. In der Nacht wird er Vater.',
    'Steht im Dorfrat auf und sagt allen, was er an Hain verstellt hat. Abends baut er den Kinderwagen fertig.',
  ],
  wiebke: [
    'Schläft tagsüber, nachts im Holzhof. Keine Fuhre.',
    'Fuhrnacht. Auf dem Weg zum Holzhof sieht sie Gerold allein im Hain-Haus.',
    'Nachtschicht ohne Fuhre. Kalle hat am Stammtisch gebrüllt, das ganze Dorf hat es gehört.',
    'Nachtschicht ohne Fuhre.',
    'Die letzte Fuhre, sagt Kalle am Kran. Sie läuft mit, nach Osten, bis an die Grenze.',
    'Keine Fuhre, kein Schlaf. Morgen ist Dorfrat.',
    'Steht für den Dorfrat früher auf und sagt dort: „Ich hab nicht gefragt, wohin.“',
  ],
  kalle: [
    'Am Kran, mittags im Gasthaus. Abends fragt er am Stammtisch den Prüfer, ob der ihn auch prüft.',
    'Der Prüfer fragt ihn beim Mittagessen aus. Nachts belädt er die Fuhre.',
    'Streit mit Bernd am Stammtisch. Beide gehen früher nach Hause.',
    'Skat bei Bernd auf der Gartenbank, wie jeden Donnerstag seit 1998.',
    'Die letzte Fuhre. Er hat es Bernd versprochen, und Wiebke fragt am Kran nach.',
    'Kauft zum ersten Mal selbst Brot bei Krume, offen, an der Theke.',
    'Kein Kran. Im Dorfrat sagt er, dass er geladen hat. Elf Nächte, bar auf die Hand.',
  ],
  bernd: [
    'Wetterheft, Gartenbank, Mittagsschlaf unter der Linde. Wie jeden Tag seit 2031.',
    'Bringt dem Prüfer sein Wetterheft in den Saal, zum ersten Mal seit 2031 im Lindenhaus.',
    'Geht zum Stammtisch, weil Gerold fehlt, und streitet mit Kalle.',
    'Skat mit Kalle auf der Gartenbank.',
    'Beim Schach vor dem Café vergleicht Gitte Hains Abstimmungsprognose mit ihren Notizen. Hain zählt einen zu viel, sagt Bernd.',
    'Heiß. Er trägt die Werte ein und wartet auf Sonntag.',
    'Sitzt im Dorfrat, das Wetterheft unter dem Arm, und stimmt gegen Hains Stimme.',
  ],
  tobi: [
    'Schule. Abends erzählt er Mira vom Prüfer mit dem Koffer.',
    'Schule. Er plant, wie er den Prüfer „zufällig“ trifft.',
    'Läuft nach der Schule im Regen ins Gasthaus und setzt sich neben den Prüfer.',
    'Zieht nach der Schule zu Papa. Der Greifarm hält zwei Pilze.',
    'Schule im Nebel. Abends schickt ihm lindmoor_finn eine Simulation der Abstimmung: elf zu neun.',
    'Keine Schule. Frösche am Lindbach mit Lene, abends bei Papa.',
    'Darf im Dorfrat zum ersten Mal mitstimmen. Danach fragt er Aurel unter der Linde, ob er sein Vater ist.',
  ],
  ines: [
    'Schließt dem Prüfer im Hain-Haus die Serverschränke auf, auch Schrank zwei.',
    'Gibt dem Prüfer die Wartungsliste. Darin steht, wer der Schlüssel P. ist.',
    'Regen. Sie prüft die Protokolle und sagt nichts.',
    'Wartet die Speicher. Mira redet nicht über Aurel.',
    'Nebel und Fuhrnacht. Sie schaut sich die Protokolle an, während es passiert.',
    'Heiß. 412 Kilowattstunden Sonne.',
    'Geht nicht in den Dorfrat. Sie prüft Hain jeden Monat, heute prüft ihn das Dorf.',
  ],
  finn: [
    'In seiner Simulation fehlt wieder Holz. Er sucht den Fehler im Code.',
    'Fuhrnacht. Er schaut live zu, wie der Holzhof leichter wird.',
    'Weiß jetzt, dass der Fehler nicht in seinem Code liegt.',
    'Spielt abends online mit „tobi_baut“.',
    'Simuliert die Abstimmung: elf zu neun gegen Hain. Er schickt die Datei an Tobi.',
    'Hitze. Die Lüfter laufen, er arbeitet bis vier.',
    'Schaut der Abstimmung aus dem Fenster zu. Er ist in Lindmoor nicht gemeldet.',
  ],
  jorin: [
    'Fällt seinen Baum wie jeden Tag. Im Dorf ist ein Prüfer angekommen.',
    'Fuhrnacht. Er hört die Roboter auf dem Forstweg.',
    'Regen. Er fällt trotzdem.',
    'Der Prüfer kommt zu ihm in den Forst. Jorin schickt ihn weg: „Nicht hier.“',
    'Nebel. Die letzte Fuhre fährt am Waldrand vorbei.',
    'Am Teich erzählt Moos ihm, was er Hanne für den Dorfrat geschickt hat.',
    'Fällt am Tag der Abstimmung seinen Baum. Was Moos gesehen hat, liest Hanne im Dorfrat vor.',
  ],
};

// Figur mit Wochen-Gedanken und Steckbrief-Zeile für jeden Tag
export function mitWoche(fig) {
  const gd = GEDANKEN[fig.id], heute = HEUTE[fig.id];
  if (!gd && !heute) return fig;
  return { ...fig, profil: { ...fig.profil, ...(heute ? { woche: heute } : {}), gedanken: [...(gd || []), ...(fig.profil?.gedanken || [])] } };
}
