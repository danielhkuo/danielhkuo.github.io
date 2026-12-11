// Single source of truth for the terminal's content. No React.

export const EMAIL = "danielhkuo@rice.edu";

export const LINKS = {
  github: "https://github.com/danielhkuo",
  // TODO(daniel): confirm the real LinkedIn URL — this is a placeholder guess.
  linkedin: "https://www.linkedin.com/in/danielhkuo/",
  email: `mailto:${EMAIL}`,
  resume: "/Daniel-Kuo-Resume.pdf",
} as const;

/** The bio: the header's `neofetch` table, the shell's `neofetch`, and ~/about.md. */
export const PROFILE = {
  name: "Daniel Kuo",
  title: "Software Engineer @ Two Sigma",
  previously: "Goldman Sachs AWM, PROS",
  school: "Rice University · CS",
  location: "Houston, TX",
  building: "AI products, self-hosted systems, and developer tools",
} as const;

/** One role: where, what Daniel does or did there, and when: a year, a span, or a span to the present. */
export interface Role {
  place: string;
  title: string;
  when: string;
}

/**
 * The roles, the current one first, then newest first: /minimal's EXPERIENCE, the shell's ~/experience.md and
 * agents.md read this list.
 */
export const EXPERIENCE: readonly Role[] = [
  { place: "Two Sigma", title: "Software Engineer", when: "2026–present" },
  { place: "Rice University", title: "Teaching assistant, Computer Systems (COMP 321)", when: "2027" },
  { place: "Goldman Sachs", title: "Summer Analyst, Asset and Wealth Management", when: "2026" },
  { place: "Y Combinator", title: "YCSS 26, live action role play", when: "2026" },
  { place: "PROS", title: "Software Engineer Intern, Pricing Optimizer (GSO)", when: "2025" },
  { place: "NASA", title: "Software Developer (SUITS), spacesuit analytics", when: "2023–2024" },
];

/** One line for each of the five interests. The quest and the Codex read this list. */
export const INTERESTS: readonly { key: string; line: string }[] = [
  { key: "bonsai", line: "Daniel likes slow, careful work." },
  { key: "reading", line: "Daniel reads a lot." },
  { key: "faith", line: "Daniel thinks about faith, technology and what AI is." },
  { key: "homelab", line: "Daniel runs a home lab on Unraid." },
  { key: "basketball", line: "Daniel plays basketball and follows the Houston Rockets." },
];

/**
 * What the title's terminal runs after neofetch, and the lines it prints under it.
 * A ⏎ in a line is drawn as a key cap, not left as the character alone.
 */
export const WORLD_COMMAND = "./world";

export const WORLD_LINES = ["A world to fly over.", "Press ⏎ or choose Enter world."] as const;

/**
 * What the quest collects: the five panes of coloured glass missing from the projects hall's rose window, one kept at
 * each of the five places (the owner's choice, 2026-11-21). `short` is the count's label in the flight view. This is
 * the one place to change the words.
 */
export const GLASS = { one: "pane", many: "panes", short: "glass", whole: "panes of coloured glass" } as const;
