/*
* Colours taken from the welcome artwork (resources/splash.jpg): a dusty pink sky, a pale lake and layered mountains.
*/
export const Theme = {
  sky: '#f1ded5', // top of every screen, and behind the status bar.
  mist: '#faf4f0', // the rest of the screen.
  card: '#fffdfb',
  line: '#e6d5cd',

  // only inside of the landscapes.
  dusk: ['#efdad0', '#e8cabf'],
  lake: '#cdd4d4',
  horizon: '#fbf3f1',
  beam: ['#fffdfb', '#fdf3ea'],

  ink: '#413b47',
  inkSoft: '#736978',
  inkFaint: '#8d8190', // icons only: too light for a text.
  gold: '#d69b41', // something has been answered.
  goldEdge: '#f6e3c8',
  night: '#191e3c',
  danger: '#b04a52',

  font: 'Montserrat-Regular',
  fontLight: 'Montserrat-Light',
  fontMedium: 'Montserrat-Medium',
  fontBold: 'Montserrat-SemiBold',

  // All the distances are multiples of 4.
  gutter: 20, // between the content and the sides of the screen.
  gap: 12, // between two cards.
  radius: 24,
  touch: 44, // smallest side of something to tap.
};

/* The one shadow of the app: a card floating slightly over the page. */
export const softShadow = {
  shadowColor: '#7a5a50',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.08,
  shadowRadius: 16,
  elevation: 2,
};

/*
* The colours a question can have. "ramp" is the mountain gradient, from the ridge to the foot.
* "legacy" is the colour which had the same position before, so questions created earlier follow along.
*/
const MOUNTAINS = [
  { colour: '#86aede', ramp: ['#c6daf0', '#759bcf'], legacy: '#89CFF0' },
  { colour: '#86bfa0', ramp: ['#d9ecdf', '#74ad90'], legacy: '#98FF98' },
  { colour: '#b3a8d0', ramp: ['#e9deec', '#a59ac6'], legacy: '#E6E6FA' },
  { colour: '#fba24f', ramp: ['#ffd077', '#f98a45'], legacy: '#FFE5B4' },
  { colour: '#f0aea4', ramp: ['#fbe0d8', '#ec9d92'], legacy: '#FADADD' },
  { colour: '#e3b34a', ramp: ['#fbe5a8', '#dda33a'], legacy: '#FFFACD' },
  { colour: '#4f8f8d', ramp: ['#a4d0c6', '#458483'], legacy: '#C0EAD7' },
  { colour: '#f27f66', ramp: ['#ffc4a4', '#f1735a'], legacy: '#FF7F50' },
  { colour: '#3f566b', ramp: ['#5f8292', '#38445c'], legacy: '#B0E0E6' },
  { colour: '#8a6a86', ramp: ['#cdb6c3', '#7b6177'], legacy: '#F4C2C2' },
];

export const questionColours = MOUNTAINS.map((m) => m.colour);

function sameColour(a, b) {
  return a.toLowerCase() === b.toLowerCase();
}

/*
* Gives the current equivalent of a colour from the previous palette. Any other colour is returned as is.
*/
export function modernColour(colour) {
  const match = MOUNTAINS.find((m) => sameColour(m.legacy, String(colour)));
  return match ? match.colour : colour;
}

export function mixColours(from, to, ratio) {
  const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => {
    const value = Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * ratio);
    return value.toString(16).padStart(2, '0');
  }).join('');
}

/*
* Mountain gradient of a colour: [ridge, foot].
*/
export function mountainRamp(colour) {
  if (!/^#[0-9a-f]{6}$/i.test(String(colour))) {
    return MOUNTAINS[0].ramp;
  }
  const match = MOUNTAINS.find((m) => sameColour(m.colour, colour));
  return match ? match.ramp : [mixColours(colour, '#ffffff', 0.45), mixColours(colour, Theme.night, 0.12)];
}

/*
* Three shades of the same colour, for several mountains which belong to one question: [deep, medium, pale].
*/
export function mountainShades(colour) {
  const ramp = mountainRamp(colour);
  return [
    ramp,
    ramp.map((c) => mixColours(c, '#ffffff', 0.35)),
    ramp.map((c) => mixColours(c, '#ffffff', 0.62)),
  ];
}

export default Theme;
