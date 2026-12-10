export const initialSignal = () => ({
  x: 0, y: 0, orbit: -.12, scroll: 0, velocity: 0, pulse: 0, age: 8,
  voice: 0, game: false, pilotX: -.32, pilotY: .06, unlocked: false,
});
export type Signal = ReturnType<typeof initialSignal>;
export const beacons = [[.62, .28], [-.57, -.33], [.32, -.54], [-.41, .5], [.65, -.19]] as const;
export const padColors = ['#dfff68', '#ff9c6a', '#b69bff', '#7fe7ff'];
