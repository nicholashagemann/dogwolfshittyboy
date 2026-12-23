// The drawings as they are in the game today, for the small picture beside the new one. Loaded only when an animal is opened.
import { draw, W, H, GX, GY } from '../today/beast.js';
import { hybrid, MIXED } from '../today/hybrid.js';
import { dress } from '../today/looks.js';
import { crowned } from '../today/shed.js';
import { mutate } from '../today/mutations.js';
import '../today/gore.js';
export const drawn = ({ genome: { head, body, legs, tail, special }, secret, mutations }) => {
  const plain = hybrid({ head, body, legs, tail }, secret === null ? MIXED : 0), look = secret === null ? (special === 'moose' ? crowned(plain) : plain) : dress(plain, secret);
  return { px: draw(mutations.length ? mutate(look, mutations) : look, { tick: 20 }), W, H, GX, GY };
};
