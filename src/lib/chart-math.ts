/**
 * Builds an SVG arc path string. Marked as a worklet so it can be evaluated
 * inside `useAnimatedProps` while Reanimated animates a chart.
 */
export function arcPath(cx: number, cy: number, radius: number, startDeg: number, endDeg: number): string {
  'worklet';
  const start = ((startDeg - 90) * Math.PI) / 180;
  const end = ((endDeg - 90) * Math.PI) / 180;

  const x1 = cx + radius * Math.cos(start);
  const y1 = cy + radius * Math.sin(start);
  const x2 = cx + radius * Math.cos(end);
  const y2 = cy + radius * Math.sin(end);

  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
}

/** Rupiah formatter that is safe to call from a worklet. */
export function rupiahWorklet(value: number): string {
  'worklet';
  const rounded = Math.round(Math.abs(value));
  const digits = String(rounded);
  let grouped = '';
  let count = 0;

  for (let index = digits.length - 1; index >= 0; index -= 1) {
    grouped = digits[index] + grouped;
    count += 1;
    if (count % 3 === 0 && index > 0) grouped = `.${grouped}`;
  }

  return `${value < 0 ? '-' : ''}Rp${grouped}`;
}
