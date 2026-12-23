// Health in whole points, counted the same way wherever it is written, so what a blow says it took is what the bar lost.
export const points = (hp: number): number => Math.ceil(hp * 100 - 1e-6);
// A blow bigger than the health that is left still shows its full size.
export const pointsLost = (hp: number, damage: number): number => (damage >= hp ? points(damage) : points(hp) - points(hp - damage));
// One life, two lives.
export const counted = (many: number, one: string, more = `${one}s`): string => `${many} ${many === 1 ? one : more}`;
