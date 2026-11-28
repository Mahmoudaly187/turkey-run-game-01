// The three places the turkey runs through: the farmyard, the barn run, then the kitchen.
// Each one carries its own sky, ground and highlight colours.
export const GROUND_Y = 640;
export const HORIZON_Y = 588;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'THE FARMYARD',
    at: 0,
    skyTop: '#f7c59f',
    skyLow: '#f4a259',
    sun: '#fff1c9',
    far: '#c97b52',
    near: '#8c5a3c',
    ground: '#7a4a31',
    groundTop: '#b9773f',
    accent: '#e8b04b',
    leaf: '#d1603d',
    hazardTint: '#cfd8e3',
  },
  {
    id: 'barn',
    name: 'THE BARN RUN',
    at: 260,
    skyTop: '#e9a06b',
    skyLow: '#c8663f',
    sun: '#ffe3b0',
    far: '#9c4f37',
    near: '#6d3a2a',
    ground: '#5c3324',
    groundTop: '#8d5233',
    accent: '#f0b357',
    leaf: '#b8503a',
    hazardTint: '#d7c7b6',
  },
  {
    id: 'kitchen',
    name: 'THE KITCHEN',
    at: 640,
    skyTop: '#b9634f',
    skyLow: '#7a3a34',
    sun: '#ffd08a',
    far: '#6b3a35',
    near: '#4a2724',
    ground: '#3a1f1d',
    groundTop: '#68392f',
    accent: '#e7a94f',
    leaf: '#a8422f',
    hazardTint: '#e6e0d6',
  },
];

export function stageFor(meters) {
  let chosen = STAGES[0];
  for (const stage of STAGES) if (meters >= stage.at) chosen = stage;
  return chosen;
}

export function stageProgress(meters) {
  const stage = stageFor(meters);
  const next = STAGES[STAGES.indexOf(stage) + 1];
  if (!next) return 1;
  return Math.min(1, (meters - stage.at) / (next.at - stage.at));
}
