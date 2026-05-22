export type Confederation = "AFC" | "CAF" | "CONCACAF" | "CONMEBOL" | "OFC" | "UEFA";

export type Team = {
  slug: string;
  name: string;
  englishName: string;
  flag: string;
  flagCode?: string;
  group: string;
  confederation: Confederation;
  ranking: number | null;
  appearances: number | null;
  base: string;
  tags: string[];
  featured?: boolean;
};

export type Coach = {
  name: string;
  age?: number;
  intro: string;
  style: string;
};

export type Player = {
  name: string;
  age: number;
  position: string;
  marketValue: string;
};

export type Prediction = {
  tier: string;
  groupStage: string;
  ceiling: string;
  risks: string[];
};

export type FeaturedTeamProfile = {
  slug: string;
  overview: string;
  strengths: string[];
  weaknesses: string[];
  tacticalStyle: string;
  coach: Coach;
  prediction: Prediction;
  players: Player[];
};

export type Match = {
  id: number;
  stage: "小组赛" | "32强" | "16强" | "1/4决赛" | "半决赛" | "季军赛" | "决赛";
  date: string;
  time: string;
  group?: string;
  home: string;
  away: string;
  city: string;
  venue: string;
};
