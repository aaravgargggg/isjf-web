import { randomInt } from "crypto";

const adjectives = [
  "Blue",
  "Bright",
  "Golden",
  "Swift",
  "Calm",
  "Silver",
  "True",
  "Bold",
];

const nouns = [
  "Falcon",
  "Lotus",
  "Summit",
  "River",
  "Beacon",
  "Quest",
  "Nova",
  "Cedar",
];

export function generatePassword(): string {
  const adjective = adjectives[randomInt(adjectives.length)];
  const noun = nouns[randomInt(nouns.length)];
  const suffix = randomInt(1000, 10000);

  return `${adjective}${noun}${suffix}`;
}
