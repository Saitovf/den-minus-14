// Генерирует модельки персонажей (Avataaars by Pablo Stanley — free for personal and commercial use)
// в папку «персонажи»: каждая эмоция × глаза открыты/закрыты × рот закрыт/открыт.
// Запуск: node gen-chars.mjs
import { createAvatar } from '@dicebear/core';
import * as avataaars from '@dicebear/avataaars';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'персонажи');
fs.mkdirSync(dir, { recursive: true });

const CHARS = {
  amir: { top: ['shortCurly'], hairColor: ['2c1b18'], clothing: ['hoodie'], clothesColor: ['66753a'], skinColor: ['edb98a'], facialHairProbability: 0, accessoriesProbability: 0 },
  tahmina: { top: ['straight01'], hairColor: ['2c1b18'], clothing: ['shirtScoopNeck'], clothesColor: ['262e33'], skinColor: ['ffdbb4'], facialHairProbability: 0, accessoriesProbability: 0 },
  palych: { top: ['shortFlat'], hairColor: ['e8e1e1'], facialHair: ['beardMajestic'], facialHairColor: ['e8e1e1'], facialHairProbability: 100, accessories: ['prescription02'], accessoriesColor: ['262e33'], accessoriesProbability: 100, clothing: ['collarAndSweater'], clothesColor: ['3c4f5c'], skinColor: ['edb98a'] },
};
// эмоции: глаза, брови, рот закрыт, рот открыт (для речи)
const FACES = {
  calm: ['default', 'defaultNatural', 'default', 'smile'],
  determined: ['squint', 'angryNatural', 'serious', 'disbelief'],
  sad: ['default', 'sadConcernedNatural', 'sad', 'concerned'],
  scared: ['surprised', 'raisedExcitedNatural', 'screamOpen', 'screamOpen'],
  gasp: ['surprised', 'upDownNatural', 'disbelief', 'disbelief'],
  smile: ['happy', 'defaultNatural', 'twinkle', 'smile'],
};
let n = 0;
for (const [name, base] of Object.entries(CHARS)) for (const [face, [eyes, brows, mc, mo]] of Object.entries(FACES)) for (const blink of [0, 1]) for (const open of [0, 1]) {
  const svg = createAvatar(avataaars, { ...base, seed: name, eyes: [blink ? 'closed' : eyes], eyebrows: [brows], mouth: [open ? mo : mc] }).toString();
  fs.writeFileSync(path.join(dir, `${name}_${face}_${blink ? 'c' : 'o'}${open ? 'o' : 'c'}.svg`), svg); n++;
}
console.log('создано моделек:', n, '→', dir);
