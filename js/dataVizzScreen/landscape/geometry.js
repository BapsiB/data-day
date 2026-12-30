/*
* Pure functions turning answers into landscape shapes. Days are plain day numbers, so summer time never shifts them.
*/

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MS_PER_DAY = 86400000;

export function dayNumber(date) {
  return Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);
}

export function formatDay(day, withYear) {
  const date = new Date(day * MS_PER_DAY);
  const text = date.getUTCDate() + ' ' + MONTHS[date.getUTCMonth()];
  return withYear ? text + ' ' + date.getUTCFullYear() : text;
}

/*
* Converts [{date, value}] to [{day, value}], ordered, without the entries that hold no usable number.
*/
export function toPoints(data, getValue = (d) => d.value) {
  const points = [];
  for (const entry of data) {
    const raw = getValue(entry);
    const value = (raw === null || raw === undefined || raw === '') ? NaN : Number(raw);
    if (Number.isFinite(value)) {
      points.push({ day: dayNumber(entry.date), value, source: entry.value });
    }
  }
  return points.sort((a, b) => a.day - b.day);
}

/*
* Average of the answers given during the last "windowDays" days, for every day of the range.
* The value is null when there was no answer at all in that window.
*/
export function rollingAverage(points, from, to, windowDays) {
  const result = [];
  let sum = 0;
  let start = 0;
  let end = 0;
  for (let day = from; day <= to; day++) {
    while (end < points.length && points[end].day <= day) {
      sum += points[end].value;
      end++;
    }
    while (start < end && points[start].day <= day - windowDays) {
      sum -= points[start].value;
      start++;
    }
    result.push({ day, value: end > start ? sum / (end - start) : null });
  }
  return result;
}

/*
* Splits an average where data is missing, and keeps at most "maxPoints" points overall.
*/
export function ridges(average, maxPoints = 180) {
  const step = Math.max(1, Math.ceil(average.length / maxPoints));
  const segments = [];
  let current = [];
  average.forEach((point, i) => {
    if (point.value === null) {
      if (current.length) {
        segments.push(current);
      }
      current = [];
      return;
    }
    const next = average[i + 1];
    const isEdge = !current.length || !next || next.value === null;
    if (isEdge || i % step === 0) {
      current.push(point);
    }
  });
  if (current.length) {
    segments.push(current);
  }
  return segments;
}

const round = (n) => Math.round(n * 100) / 100;

/*
* Smooth curve through [x, y] points which never overshoots them (monotone cubic).
*/
export function curvePath(points) {
  const n = points.length;
  if (n < 2) {
    return '';
  }
  const slopes = [];
  for (let i = 0; i < n - 1; i++) {
    slopes.push((points[i + 1][1] - points[i][1]) / (points[i + 1][0] - points[i][0]));
  }
  const tangents = points.map((_, i) => {
    if (i === 0) {
      return slopes[0];
    }
    if (i === n - 1) {
      return slopes[n - 2];
    }
    const a = slopes[i - 1];
    const b = slopes[i];
    return a * b <= 0 ? 0 : 2 * a * b / (a + b);
  });
  let path = `M${round(points[0][0])},${round(points[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const h = (x1 - x0) / 3;
    path += `C${round(x0 + h)},${round(y0 + tangents[i] * h)} ${round(x1 - h)},${round(y1 - tangents[i + 1] * h)} ${round(x1)},${round(y1)}`;
  }
  return path;
}

export function closePath(path, points, base) {
  return `${path}L${round(points[points.length - 1][0])},${base}L${round(points[0][0])},${base}Z`;
}

/*
* Outline of a single peak. Slightly uneven slopes, so that a row of them looks like a mountain range.
*/
export function peakPoints(x, top, base, halfWidth) {
  const h = base - top;
  const w = halfWidth;
  return [
    [x - w, base], [x - w * 0.62, base - h * 0.2], [x - w * 0.36, base - h * 0.52], [x - w * 0.2, base - h * 0.7],
    [x, top],
    [x + w * 0.17, base - h * 0.8], [x + w * 0.4, base - h * 0.42], [x + w * 0.66, base - h * 0.17], [x + w, base],
  ];
}

/*
* Outline of a part of the ridge given by ridges(). A day on its own becomes a small peak.
*/
export function ridgeOutline(range, getX, getY, base, loneHalfWidth = 45) {
  if (range.length === 1) {
    return peakPoints(getX(range[0].day), getY(range[0].value), base, loneHalfWidth);
  }
  return range.map((p) => [getX(p.day), getY(p.value)]);
}

/*
* Gives a ridge which starts after the first day, or stops before the last one, a slope instead of a cliff.
*/
export function withFoothills(outline, range, from, to, base, slope) {
  const [first, last] = [outline[0], outline[outline.length - 1]];
  if (range.length === 1) {
    return outline;
  }
  const before = range[0].day > from ? [[first[0] - slope, base], [first[0] - slope * 0.4, base - (base - first[1]) * 0.45]] : [];
  const after = range[range.length - 1].day < to ? [[last[0] + slope * 0.4, base - (base - last[1]) * 0.45], [last[0] + slope, base]] : [];
  return [...before, ...outline, ...after];
}

/* All the dots as one path: hundreds of separate circles would be slow to draw. */
export function dotsPath(points, r) {
  return points.map(([x, y]) => `M${round(x - r)},${round(y)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0Z`).join('');
}

export function hairlinesPath(points, base) {
  return points.map(([x, y]) => `M${round(x)},${round(y)}V${base}`).join('');
}

/*
* Horizontal guides: a few round values between min and max, both included.
*/
export function axisTicks(min, max) {
  const range = max - min;
  const parts = Number.isInteger(range) ? [4, 3, 2].find((n) => range % n === 0) || 1 : 1;
  return Array.from({ length: parts + 1 }, (_, i) => min + range * i / parts);
}

/*
* Share of the answers for each value of a quantity: one bin per value, or 6 groups when there are too many values.
* Answers outside of the limits (these can be edited later) are counted in the closest bin.
*/
export function quantityBins(points, min, max) {
  const oneByOne = Number.isInteger(max - min) && max - min <= 20;
  const count = oneByOne ? max - min + 1 : 6;
  const size = (max - min) / count;
  const format = (n) => String(Math.round(n * 10) / 10);
  const bins = Array.from({ length: count }, (_, i) => ({
    label: oneByOne ? format(min + i) : `${format(min + i * size)}–${format(min + (i + 1) * size)}`,
    share: 0,
  }));
  for (const { value } of points) {
    const index = oneByOne ? Math.round(value - min) : Math.floor((value - min) / size);
    bins[Math.max(0, Math.min(count - 1, index))].share += 1 / points.length;
  }
  return bins;
}
