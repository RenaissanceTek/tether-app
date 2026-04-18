export type Partner = {
  id: string;
  name: string;
  seededStreak: number;
};

export const SEED_PARTNERS: Partner[] = [
  { id: "example-1", name: "Alex (example)", seededStreak: 4 },
  { id: "example-2", name: "Priya (example)", seededStreak: 9 },
  { id: "example-3", name: "Jordan (example)", seededStreak: 2 },
];
