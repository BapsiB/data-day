import React, { useState } from 'react';
import { G } from 'react-native-svg';
import { mountainShades } from '../theme';
import Landscape, { GoldDot, Label, Mountain } from './landscape/landscape';
import { peakPoints, quantityBins } from './landscape/geometry';
import { getAnswerLabel, getLimits, getPoints, isIntensityQuestion, isYesNoQuestion, shorten } from './landscape/questionValues';

const HEIGHT = 240;
const HORIZON = 186;
const TOP = 74;

// The levels used by SharedConstants.getAnswerText, each with a value which belongs to it.
const INTENSITY_LEVELS = [{ below: 15, value: 0 }, { below: 30, value: 20 }, { below: 70, value: 50 }, { below: 85, value: 75 }, { below: Infinity, value: 100 }];

/*
* How often each answer was given: one peak per answer, as high as its share.
*/
const RepartitionGraph = ({ data, question, width }) => {
  const [picked, setPicked] = useState(null);

  const points = getPoints(question, data);
  if (!points.length) {
    return null;
  }

  const bins = getBins();
  const highest = bins.reduce((best, b, i) => b.share > bins[best].share ? i : best, 0);
  const selected = picked === null ? highest : picked;
  const labelAll = bins.length <= 6;
  const spacing = (width - 28) / bins.length;
  const halfWidth = spacing * (labelAll ? 0.95 : 1.6);
  const getX = (index) => 14 + spacing * (index + 0.5);
  const getY = (share) => HORIZON - (HORIZON - TOP) * share / bins[highest].share;
  const percent = (share) => (share > 0 && share < 0.01) ? '<1%' : Math.round(share * 100) + '%';
  const [deep, medium, pale] = mountainShades(question.getColour());

  function getBins() {
    if (isYesNoQuestion(question)) {
      const total = points[points.length - 1].day - points[0].day + 1;
      const yes = points.filter((p) => p.value === 1).length;
      const no = points.length - yes;
      return [
        { label: 'yes', share: yes / total },
        { label: 'no answer', share: Math.max(0, total - points.length) / total },
        { label: 'no', share: no / total },
      ];
    }
    if (isIntensityQuestion(question)) {
      const levels = INTENSITY_LEVELS.map((level) => ({ label: getAnswerLabel(question, level.value), share: 0 }));
      points.forEach((p) => {
        levels[INTENSITY_LEVELS.findIndex((level) => p.value < level.below)].share += 1 / points.length;
      });
      return levels;
    }
    const min = +question.getMin();
    const max = +question.getMax();
    const limits = max > min ? { min, max } : getLimits(question, points);
    return quantityBins(points, limits.min, limits.max);
  }

  // the highest mountains stay behind. Neighbours get different shades.
  const order = bins.map((_, i) => i).filter((i) => bins[i].share > 0).sort((a, b) => bins[b].share - bins[a].share);
  const getRamp = (i) => i === highest ? deep : (i + highest) % 2 ? medium : pale;

  function pick({ x }) {
    setPicked(Math.max(0, Math.min(bins.length - 1, Math.floor((x - 14) / spacing))));
  }

  const showsShare = (i) => bins[i].share > 0 && (labelAll || i === selected);

  return (
    <Landscape
      width={width} height={HEIGHT} horizon={HORIZON}
      title="how often"
      subtitle={bins[selected].name && `${bins[selected].name}: ${percent(bins[selected].share)}`}
      onPick={labelAll ? undefined : pick}
      accessibilityLabel={'how often: ' + bins.map((b) => `${b.name || b.label} ${percent(b.share)}`).join(', ')}
      front={bins.map((b, i) => (
        <G key={i}>
          <Label x={getX(i)} y={HORIZON + 26} textAnchor="middle" bold={!labelAll && i === selected}>
            {shorten(b.label, Math.max(3, Math.floor(spacing / 6.2)))}
          </Label>
          {showsShare(i) && <Label bold x={getX(i)} y={getY(b.share) - 12} textAnchor="middle">{percent(b.share)}</Label>}
        </G>
      ))}
    >
      {order.map((i) => (
        <Mountain key={i} id={'peak' + i} base={HORIZON} ramp={getRamp(i)} points={peakPoints(getX(i), getY(bins[i].share), HORIZON, halfWidth)} />
      ))}
      {order.filter(showsShare).map((i) => <GoldDot key={i} x={getX(i)} y={getY(bins[i].share) - 5} />)}
    </Landscape>
  );
};

export default RepartitionGraph;
