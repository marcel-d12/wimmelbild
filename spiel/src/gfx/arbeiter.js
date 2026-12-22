// Hintergrundarbeiter: backt Räume, damit das Titelbild nicht stockt.
import { Raum } from './raum.js';
import { RAEUME } from '../welt/raeume.js';
self.onmessage = ({ data: id }) => {
  const R = new Raum(RAEUME[id]); R.backe();
  const { px, z, em, ids, lamp, ox, oy, w, h, lichter } = R;
  self.postMessage({ id, felder: { px, z, em, ids, lamp, ox, oy, w, h, lichter }, anim: R.anim.map(a => [a.di, a.n]) }, [px.buffer, z.buffer, em.buffer, ids.buffer, lamp.buffer]);
};
self.postMessage({ bereit: 1 });
