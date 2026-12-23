import { lengthOf, motion } from './motions.js';


// Where an animal is and how it stands in one frame of whatever it is doing.
















const HURT         = { off: -8, tilt: -0.07, head: -0.2, jaw: 0.35 };
const WEARY         = { dy: 3, head: 0.16, hy: 3 };
const AMOUNTS                    = ['off', 'rise', 'dy', 'tilt', 'head', 'hx', 'hy', 'jaw', 'tail', 'turn', 'glare', 'quake', 'fade'];
const LIMBS                  = ['paw', 'far', 'rear', 'rearFar'];
const ease = (t        )         => t * t * (3 - 2 * t);

const blend = (from        , to        , t        )         => {
  const mix = (a = 0, b = 0)         => a + (b - a) * t;
  return {
    ...Object.fromEntries(AMOUNTS.map((name) => [name, mix(from[name], to[name])])),
    ...Object.fromEntries(LIMBS.map((name) => [name, [0, 1, 2].map((i) => mix(from[name]?.[i], to[name]?.[i]))])),
  };
};

const keyPose = (name            , t        )         => {
  const { keys } = motion(name);
  const next = keys.findIndex(([frame]) => frame > t);
  const [[start, from], [end, to]] = [keys[next - 1] ?? [0, {}], keys[next] ?? [1, {}]];
  return next < 0 ? {} : blend(from, to, ease((t - start) / (end - start)));
};

const changeFor = (doing       )         => {
  switch (doing.kind) {
    case 'waiting': case 'fallen': return {};
    case 'threatening': return keyPose(doing.motion, 0);
    case 'acting': return doing.t < lengthOf(doing.motion) ? keyPose(doing.motion, doing.t) : {};
    case 'leaving': return { off: -14 * doing.t, dy: -2 * (doing.t % 2), turn: Number(doing.turned === true) };
    case 'hurt': return HURT;
  }
};

export const poseFor = (doing       , hp        , tick        , phase        )        => {
  const breath = Math.sin(tick * 0.42 + phase);
  const main = changeFor(doing);
  const changes = [main, hp < 0.3 ? WEARY : {}, { dy: Number(breath > 0.3), hy: Number(breath <= -0.2), tail: Math.sin(tick * 0.3 + phase) * 0.12 }];
  const sum = (key        )         => changes.reduce((total, change) => total + (change[key] ?? 0), 0);
  const reach = (limb      )        => [main[limb]?.[0] ?? 0, main[limb]?.[1] ?? 0, main[limb]?.[2] ?? 0];
  return {
    tick, off: sum('off'), rise: sum('rise'), dy: sum('dy'), tilt: sum('tilt'), head: sum('head'), hx: sum('hx'), hy: sum('hy'), jaw: sum('jaw'), tail: sum('tail'),
    paw: reach('paw'), far: reach('far'), rear: reach('rear'), rearFar: reach('rearFar'),
    turned: sum('turn') >= 0.5, glare: sum('glare') >= 0.5, quake: sum('quake'), fade: sum('fade'), blink: doing.kind === 'hurt' || (tick + phase) % 47 < 2,
  };
};
