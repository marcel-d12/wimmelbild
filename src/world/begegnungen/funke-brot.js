// Begegnung: Funke kommt zur Mittagspause und bekommt Brot.
// Bei Regen sitzt Jorin auf der Bank unter dem Vordach, und Funke drückt sich daneben ins Trockene.
export default {
  id: 'funke-brot',
  titel: 'Funke holt sich Brot',
  beschreibung: 'Jeden Mittag erscheint Funke „zufällig“ am Feuerplatz (bei Regen unter dem Vordach). Jorin teilt sein Brot. Beide tun so, als wäre das nichts Besonderes.',
  zeit: ['5:03', '5:50'],
  ablauf: (ctx) => {
    const regen = ctx.wetter.id === 'regen';
    const platz = regen ? [40, 41] : [35, 46];
    return {
      funke: [
        { t: '5:03', versteckt: false, geh: platz, taetigkeit: regen ? 'Kommt „zufällig“ unters Vordach' : 'Kommt „zufällig“ vorbei' },
        { t: regen ? '5:15' : '5:12', blick: regen ? 'S' : 'O', tu: 'sitzen' },
        { t: '5:21', tu: 'schnueffeln', dauer: 4 },
        { t: '5:25', blick: 'O', tu: 'sitzen', denk: regen ? 'Nasses Fell, trockenes Brot. Ein fairer Tausch.' : 'Brot ist kein Huhn. Aber Brot ist Brot.', blase: 4 },
        { t: '5:40', geh: [25, 60], taetigkeit: 'Zurück in den Bau' },
        { t: '5:49', versteckt: true, taetigkeit: 'Döst im Bau' },
      ],
      jorin: [
        { t: '5:13', sag: regen ? 'Na, Funke. Auch keine Lust auf nasse Ohren?' : 'Na, Funke. Wieder rein zufällig hier?', blase: 4 },
        { t: '5:19', tu: 'reichen', dauer: 2, blick: platz },
        { t: '5:21', blick: regen ? 'S' : [36, 47], tu: 'essen' },
        { t: '5:30', denk: regen ? 'Linde sagt: Schauer bis 16:22. Funke sagt: Brot bis zum Schluss.' : 'Der Bengel wird jedes Jahr dreister. Gut so.', blase: 4 },
      ],
    };
  },
};
