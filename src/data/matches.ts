import type { Match } from "../types";
import { teams } from "./teams";

const venues = [
  { city: "墨西哥城", venue: "Estadio Azteca" },
  { city: "瓜达拉哈拉", venue: "Estadio Guadalajara" },
  { city: "蒙特雷", venue: "Estadio Monterrey" },
  { city: "多伦多", venue: "Toronto Stadium" },
  { city: "温哥华", venue: "BC Place" },
  { city: "洛杉矶", venue: "SoFi Stadium" },
  { city: "旧金山湾区", venue: "Levi's Stadium" },
  { city: "西雅图", venue: "Lumen Field" },
  { city: "休斯敦", venue: "NRG Stadium" },
  { city: "达拉斯", venue: "AT&T Stadium" },
  { city: "堪萨斯城", venue: "Arrowhead Stadium" },
  { city: "亚特兰大", venue: "Mercedes-Benz Stadium" },
  { city: "迈阿密", venue: "Hard Rock Stadium" },
  { city: "波士顿", venue: "Gillette Stadium" },
  { city: "费城", venue: "Lincoln Financial Field" },
  { city: "纽约/新泽西", venue: "MetLife Stadium" },
];

const groupDates = [
  "2026-06-11",
  "2026-06-12",
  "2026-06-13",
  "2026-06-14",
  "2026-06-15",
  "2026-06-16",
  "2026-06-17",
  "2026-06-18",
  "2026-06-19",
  "2026-06-20",
  "2026-06-21",
  "2026-06-22",
  "2026-06-23",
  "2026-06-24",
  "2026-06-25",
  "2026-06-26",
  "2026-06-27",
];

const times = ["12:00", "15:00", "18:00", "21:00"];

const teamName = (group: string, index: number) =>
  teams.filter((team) => team.group === group)[index]?.name ?? `${group}${index + 1}`;

const groupPairings = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [3, 0],
  [1, 2],
];

const groupStageMatches: Match[] = "ABCDEFGHIJKL"
  .split("")
  .flatMap((group, groupIndex) =>
    groupPairings.map(([homeIndex, awayIndex], pairIndex) => {
      const id = groupIndex * 6 + pairIndex + 1;
      const venue = venues[(groupIndex * 2 + pairIndex) % venues.length];
      return {
        id,
        stage: "小组赛",
        date: groupDates[Math.min(groupDates.length - 1, Math.floor((id - 1) / 4))],
        time: times[(id - 1) % times.length],
        group,
        home: teamName(group, homeIndex),
        away: teamName(group, awayIndex),
        city: venue.city,
        venue: venue.venue,
      };
    }),
  );

const knockoutSeed: Omit<Match, "id">[] = [
  ["32强", "2026-06-28", "12:00", "1A", "3C/E/F/H/I", "洛杉矶", "SoFi Stadium"],
  ["32强", "2026-06-28", "15:00", "2L", "2I", "波士顿", "Gillette Stadium"],
  ["32强", "2026-06-28", "18:00", "1K", "3D/E/I/J/L", "墨西哥城", "Estadio Azteca"],
  ["32强", "2026-06-29", "12:00", "1E", "3A/B/C/D/F", "达拉斯", "AT&T Stadium"],
  ["32强", "2026-06-29", "15:00", "1J", "2H", "休斯敦", "NRG Stadium"],
  ["32强", "2026-06-29", "18:00", "1F", "2C", "蒙特雷", "Estadio Monterrey"],
  ["32强", "2026-06-30", "12:00", "1C", "3H/I/J/K/L", "纽约/新泽西", "MetLife Stadium"],
  ["32强", "2026-06-30", "15:00", "2B", "2F", "达拉斯", "AT&T Stadium"],
  ["32强", "2026-06-30", "18:00", "1G", "3A/E/H/I/J", "亚特兰大", "Mercedes-Benz Stadium"],
  ["32强", "2026-07-01", "12:00", "1B", "3E/F/G/I/J", "温哥华", "BC Place"],
  ["32强", "2026-07-01", "15:00", "1H", "2J", "迈阿密", "Hard Rock Stadium"],
  ["32强", "2026-07-01", "18:00", "1D", "3B/E/F/I/J", "堪萨斯城", "Arrowhead Stadium"],
  ["32强", "2026-07-02", "12:00", "1I", "3C/D/F/G/H", "旧金山湾区", "Levi's Stadium"],
  ["32强", "2026-07-02", "15:00", "2A", "2C", "亚特兰大", "Mercedes-Benz Stadium"],
  ["32强", "2026-07-02", "18:00", "1L", "3E/H/I/J/K", "多伦多", "Toronto Stadium"],
  ["32强", "2026-07-03", "12:00", "1K", "2D", "西雅图", "Lumen Field"],
  ["16强", "2026-07-04", "12:00", "W73", "W74", "费城", "Lincoln Financial Field"],
  ["16强", "2026-07-04", "16:00", "W75", "W76", "休斯敦", "NRG Stadium"],
  ["16强", "2026-07-05", "12:00", "W77", "W78", "纽约/新泽西", "MetLife Stadium"],
  ["16强", "2026-07-05", "16:00", "W79", "W80", "墨西哥城", "Estadio Azteca"],
  ["16强", "2026-07-06", "12:00", "W81", "W82", "达拉斯", "AT&T Stadium"],
  ["16强", "2026-07-06", "16:00", "W83", "W84", "西雅图", "Lumen Field"],
  ["16强", "2026-07-07", "12:00", "W85", "W86", "亚特兰大", "Mercedes-Benz Stadium"],
  ["16强", "2026-07-07", "16:00", "W87", "W88", "温哥华", "BC Place"],
  ["1/4决赛", "2026-07-09", "15:00", "W89", "W90", "波士顿", "Gillette Stadium"],
  ["1/4决赛", "2026-07-10", "15:00", "W91", "W92", "洛杉矶", "SoFi Stadium"],
  ["1/4决赛", "2026-07-11", "12:00", "W93", "W94", "迈阿密", "Hard Rock Stadium"],
  ["1/4决赛", "2026-07-11", "16:00", "W95", "W96", "堪萨斯城", "Arrowhead Stadium"],
  ["半决赛", "2026-07-14", "16:00", "W97", "W98", "达拉斯", "AT&T Stadium"],
  ["半决赛", "2026-07-15", "16:00", "W99", "W100", "亚特兰大", "Mercedes-Benz Stadium"],
  ["季军赛", "2026-07-18", "16:00", "L101", "L102", "迈阿密", "Hard Rock Stadium"],
  ["决赛", "2026-07-19", "15:00", "W101", "W102", "纽约/新泽西", "MetLife Stadium"],
].map(([stage, date, time, home, away, city, venue]) => ({
  stage: stage as Match["stage"],
  date,
  time,
  home,
  away,
  city,
  venue,
}));

export const matches: Match[] = [
  ...groupStageMatches,
  ...knockoutSeed.map((match, index) => ({
    id: 73 + index,
    ...match,
  })),
];

export const cities = Array.from(new Set(matches.map((match) => match.city))).sort();
export const matchStages = Array.from(new Set(matches.map((match) => match.stage)));
