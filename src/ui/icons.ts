const icon = (path: string, size: number, stroke: number) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"></path></svg>`;

export const icons = {
  previous: icon('M15 5l-7 7 7 7', 26, 3),
  next: icon('M9 5l7 7-7 7', 26, 3),
  close: icon('M5 5l14 14M19 5L5 19', 24, 3),
  locked: icon('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', 20, 2.4),
  ticket: icon('M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 8v8', 20, 2.4),
  redeemed: icon('M4 13l5 5L20 7', 20, 2.4),
};
