// Bedürfnisse: Wo die Menschen aufs Klo gehen.
// Jede Nasszelle (src/world/dorf.js) hat einen Stehplatz vor der Tür. Ein Toilettengang im Tagesablauf:
//   { t: '0:36', ...klo('lindenhaus') }               hingehen, 3 s (gut 7 Minuten) drin, Lampe rot
//   { t: '0:36', ...klo('lindenhaus', 4, 'Text') }    4 s, danach steht 'Text' als Tätigkeit
// 1 Sekunde Loop sind 2,4 Minuten am Tag. Realistisch sind 4 bis 7 Gänge am Tag, morgens immer.
export const BAD = {
  backstube: { id: 'bad-backstube', stand: [46, 98] },
  cafe: { id: 'bad-cafe', stand: [53, 97] },
  lindenhaus: { id: 'bad-lindenhaus', stand: [29, 106] },
  mira: { id: 'bad-mira', stand: [27, 96] },
  okafor: { id: 'bad-okafor', stand: [28, 116] },
  bernd: { id: 'bad-bernd', stand: [62, 98] },
  platz: { id: 'klo-platz', stand: [54, 103] },
  holzhof: { id: 'bad-holzhof', stand: [76, 99] },
};
export const klo = (ort, dauer = 3, danach) => ({ geh: BAD[ort].stand, klo: BAD[ort].id, dauer, taetigkeit: danach });
