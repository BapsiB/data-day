import {
  axisTicks, curvePath, dayNumber, formatDay, quantityBins, ridgeOutline, ridges, rollingAverage, toPoints, withFoothills,
} from '../js/dataVizzScreen/landscape/geometry';
import { modernColour, mountainRamp, questionColours } from '../js/theme';

const entry = (y, m, d, value) => ({ date: new Date(y, m - 1, d), value });

describe('landscape geometry', () => {
  it('numbers consecutive days without gaps, also across summer time', () => {
    expect(dayNumber(new Date(2026, 2, 30)) - dayNumber(new Date(2026, 2, 28))).toBe(2);
    expect(dayNumber(new Date(2026, 9, 26)) - dayNumber(new Date(2026, 9, 24))).toBe(2);
    expect(formatDay(dayNumber(new Date(2026, 11, 29)), true)).toBe('29 Dec 2026');
  });

  it('orders the answers and drops the empty ones, but keeps zeros', () => {
    const points = toPoints([entry(2026, 1, 3, '4'), entry(2026, 1, 1, 0), entry(2026, 1, 2, undefined), entry(2026, 1, 4, '')]);
    expect(points.map((p) => p.value)).toEqual([0, 4]);
  });

  it('averages over the window and leaves days without data empty', () => {
    const points = [{ day: 0, value: 2 }, { day: 1, value: 4 }, { day: 9, value: 8 }];
    const values = rollingAverage(points, 0, 9, 3).map((p) => p.value);
    expect(values).toEqual([2, 3, 3, 4, null, null, null, null, null, 8]);
  });

  it('uses answers given before the visible range', () => {
    expect(rollingAverage([{ day: 0, value: 2 }, { day: 5, value: 4 }], 5, 5, 7)).toEqual([{ day: 5, value: 3 }]);
  });

  it('cuts the ridge where data is missing and limits the number of points', () => {
    const average = [1, 2, null, 3].map((value, day) => ({ day, value }));
    expect(ridges(average)).toHaveLength(2);
    const long = Array.from({ length: 1000 }, (_, day) => ({ day, value: day }));
    const [ridge] = ridges(long, 100);
    expect(ridge.length).toBeLessThanOrEqual(102);
    expect(ridge[0].day).toBe(0);
    expect(ridge[ridge.length - 1].day).toBe(999);
  });

  it('turns a lonely day into a peak of the right height', () => {
    const outline = ridgeOutline([{ day: 3, value: 5 }], (day) => day * 10, (value) => 100 - value, 100);
    expect(Math.min(...outline.map(([, y]) => y))).toBe(95);
    expect(outline.find(([, y]) => y === 95)[0]).toBe(30);
  });

  it('slopes down to the ground only where a ridge starts or stops halfway', () => {
    const range = [{ day: 5 }, { day: 9 }];
    const outline = [[50, 40], [90, 20]];
    const late = withFoothills(outline, range, 0, 9, 100, 10);
    expect(late[0]).toEqual([40, 100]);
    expect(late[late.length - 1]).toEqual([90, 20]);
    expect(late.every(([x], i) => i === 0 || x > late[i - 1][0])).toBe(true);
    expect(withFoothills(outline, range, 5, 9, 100, 10)).toEqual(outline);
  });

  it('draws a curve without invalid numbers', () => {
    expect(curvePath([[0, 5], [1, 5], [2, 9]])).not.toMatch(/NaN|Infinity/);
    expect(curvePath([[0, 5]])).toBe('');
  });

  it('spreads the answers in bins that add up to 100%', () => {
    const points = [0, 2, 2, 99].map((value) => ({ value }));
    const bins = quantityBins(points, 0, 8);
    expect(bins).toHaveLength(9);
    expect(bins[2].share).toBe(0.5);
    expect(bins[8].share).toBe(0.25);
    const grouped = quantityBins(points, 0, 120);
    expect(grouped).toHaveLength(6);
    expect(grouped[4].share).toBe(0.25);
    expect(grouped.reduce((sum, b) => sum + b.share, 0)).toBeCloseTo(1);
  });

  it('picks round guides', () => {
    expect(axisTicks(0, 12)).toEqual([0, 3, 6, 9, 12]);
    expect(axisTicks(0, 10)).toEqual([0, 5, 10]);
    expect(axisTicks(0, 7)).toEqual([0, 7]);
  });
});

describe('question colours', () => {
  it('moves colours of the previous palette to the new one and keeps the others', () => {
    expect(modernColour('#ff7f50')).toBe(questionColours[7]);
    expect(modernColour('#123456')).toBe('#123456');
  });

  it('always gives a gradient', () => {
    expect(mountainRamp(undefined)).toHaveLength(2);
    expect(mountainRamp('#123456')).toHaveLength(2);
  });
});
