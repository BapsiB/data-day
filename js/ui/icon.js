import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import Theme from '../theme';

/*
* All the icons of the app, drawn on a 24 x 24 grid with the same round line.
*/
const PATHS = {
  // navigation
  left: 'M14.5 5.5L8 12l6.500 6.500',
  right: 'M9.500 5.500L16 12l-6.500 6.500',
  down: 'M6 9.500l6 6 6-6',
  upDown: 'M8 9.500L12 5.500l4 4M8 14.500l4 4 4-4',
  close: 'M6.500 6.500l11 11M17.500 6.500l-11 11',
  check: 'M5 12.500l4.700 4.700L19 7.500',
  plus: 'M12 5v14M5 12h14',
  play: 'M9.500 7v10l7.500-5z',

  // tabs
  mountain: 'M2.500 19L9 7l4 6.700L15.500 10l6 9z',
  journal: 'M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17zM8.300 12.300l2.500 2.500 4.900-5.100',
  sliders: 'M4 8h8.500M18 8h2M4 16h2M11.500 16H20M15.250 5.250a2.750 2.750 0 100 5.500 2.750 2.750 0 000-5.500zM8.750 13.250a2.750 2.750 0 100 5.500 2.750 2.750 0 000-5.500z',

  // actions
  pencil: 'M4.500 19.500l1-4.200L16.200 4.600a1.800 1.800 0 012.500 0l.7.7a1.800 1.800 0 010 2.500L8.700 18.500zM14 6.800l3.200 3.200',
  trash: 'M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 11v4.500M13.500 11v4.500',
  grip: 'M9 6.500h.01M15 6.500h.01M9 12h.01M15 12h.01M9 17.500h.01M15 17.500h.01',
  send: 'M12 19V5.500M6.500 11L12 5.500l5.500 5.500',
  dice: 'M7 4h10a3 3 0 013 3v10a3 3 0 01-3 3H7a3 3 0 01-3-3V7a3 3 0 013-3zM8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01',
  replay: 'M5 12a7 7 0 107-7c-2.400 0-4.400 1.100-5.700 2.900M6 4v4.200h4.200',
  compare: 'M2.500 18L8 8.500l5.500 9.500zM12.200 13.500L15.500 9l6 9h-5.500',

  // settings
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.500 20c.8-3.700 3.800-5.500 7.500-5.500s6.700 1.800 7.500 5.500',
  lock: 'M6.500 11h11v8.500h-11zM8.500 11V8a3.500 3.500 0 017 0v3',
  bell: 'M6.500 16.500V11a5.500 5.500 0 0111 0v5.500L19 18H5zM10.500 20.800h3',
  upload: 'M12 15V4.500M7.500 9L12 4.500 16.500 9M4.500 15v4.500h15V15',
  download: 'M12 4.500V15M7.500 10.500L12 15l4.500-4.500M4.500 15v4.500h15V15',
  table: 'M4 5h16v14H4zM4 9.700h16M4 14.300h16M10 9.700V19',
  code: 'M8.500 7L3.500 12l5 5M15.500 7l5 5-5 5',
  spark: 'M10.500 4c.7 4.600 2.400 6.300 7 7-4.600.7-6.300 2.400-7 7-.7-4.600-2.400-6.300-7-7 4.600-.7 6.300-2.400 7-7zM18.500 16v4.500M16.250 18.250h4.500',

  // kinds of answers
  yesNo: 'M2.500 12.500l3 3 5-7M14.500 8.500l6.500 7M21 8.500l-6.500 7',
  number: 'M9.800 4.500l-2 15M16.200 4.500l-2 15M5 9.300h15M4 14.700h15',
  intensity: 'M4.500 19v-3M9.500 19v-6.500M14.500 19V9M19.500 19V5',
  colour: 'M12 3.500c3.600 4 6 7 6 10.200a6 6 0 01-12 0c0-3.200 2.400-6.200 6-10.200z',
  note: 'M5 7h14M5 12h14M5 17h8',

  // trends
  rising: 'M6.500 17.500l11-11M9 6.500h8.500V15',
  falling: 'M6.500 6.500l11 11M9 17.500h8.500V9',
};

const Icon = ({ name, size = 24, colour = Theme.ink, weight = 1.7, filled = false }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" pointerEvents="none">
    {name === 'empty'
      ? <Circle cx={12} cy={12} r={9} fill="none" stroke={colour} strokeWidth={weight} strokeDasharray="3.400 3.669" strokeLinecap="round" />
      : <Path d={PATHS[name]} fill={filled ? colour : 'none'} stroke={colour} strokeWidth={name === 'grip' ? 2.4 : weight}
          strokeLinecap="round" strokeLinejoin="round" />}
  </Svg>
);

export default Icon;
