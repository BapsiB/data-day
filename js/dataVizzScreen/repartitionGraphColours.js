import React from 'react';
import { View } from 'react-native';
import Utils from '../utils.js';
import Landscape, { Label, Mountain } from './landscape/landscape';

const HEIGHT = 200;
const HORIZON = 150;
const TOP = 58;
const BINS = 12;

/*
* How often each kind of colour was given: by shade, and by hue. The mountains wear the colours they stand for.
*/
const RepartitionGraphColours = ({ data, width }) => {
  const colours = data.map((d) => Utils.hexToHSL(d.value)).filter((c) => Number.isFinite(c.h) && Number.isFinite(c.l));
  if (!colours.length) {
    return null;
  }

  const getX = (index) => width * (index + 0.5) / BINS;

  function getRidge(ratios) {
    const shares = new Array(BINS).fill(0);
    ratios.forEach((r) => { shares[Math.max(0, Math.min(BINS - 1, Math.floor(r * BINS)))] += 1; });
    const highest = Math.max(...shares);
    const points = shares.map((s, i) => [getX(i), HORIZON - (HORIZON - TOP) * s / highest]);
    return [[0, HORIZON], ...points, [width, HORIZON]];
  }

  const shadeStops = [{ offset: 0, colour: '#3c3a44' }, { offset: 0.5, colour: '#a39ca6' }, { offset: 1, colour: '#fdf8f6' }];
  const hueStops = Array.from({ length: 19 }, (_, i) => ({ offset: i / 18, colour: `hsl(${i * 20}, 62%, 74%)` }));

  const getLabels = (names) => names.map(([ratio, name]) => (
    <Label key={name} x={ratio * width} y={HORIZON + 26} textAnchor="middle">{name}</Label>
  ));

  return (
    <View>
      <Landscape width={width} height={HEIGHT} horizon={HORIZON} title="how often" subtitle="shade"
        accessibilityLabel="how often each shade was given, from dark to light"
        front={getLabels([[0.1, 'dark'], [0.5, 'medium'], [0.9, 'light']])}>
        <Mountain id="shade" base={HORIZON} points={getRidge(colours.map((c) => c.l / 100))} stops={shadeStops} />
      </Landscape>
      <View style={{ height: 14 }} />
      <Landscape width={width} height={HEIGHT} horizon={HORIZON} title="how often" subtitle="colour"
        accessibilityLabel="how often each hue was given"
        front={getLabels([[0.06, 'red'], [0.18, 'yellow'], [0.35, 'green'], [0.52, 'cyan'], [0.67, 'blue'], [0.84, 'pink']])}>
        <Mountain id="hue" base={HORIZON} points={getRidge(colours.map((c) => c.h / 360))} stops={hueStops} />
      </Landscape>
    </View>
  );
};

export default RepartitionGraphColours;
