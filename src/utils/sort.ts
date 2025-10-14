export const sortItems = <T extends { sort?: number }>(arr: readonly T[]): T[] =>
  [...arr].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
