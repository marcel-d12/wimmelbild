// Alle Figuren am Jenaer Markt (ohne die Saalbahn, die steht in ../bahn.js)
import ilse from './ilse.js';
import felix from './felix.js';
import juri from './juri.js';
import gerda from './gerda.js';
import tomasz from './tomasz.js';
import aylin from './aylin.js';
import malu from './malu.js';
import levin from './levin.js';
import nesrin from './nesrin.js';
import { fegewerk, sonde, kistentraeger } from './technik.js';
import { katrin, ida, rolf, uta, PENDLER } from './passanten.js';

export const FIGUREN = [
  ilse, felix, juri, gerda, tomasz, aylin, malu, levin, nesrin,
  fegewerk, sonde, kistentraeger,
  katrin, ida, rolf, uta, ...PENDLER,
];
