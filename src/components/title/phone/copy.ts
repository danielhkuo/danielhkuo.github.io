// Every word on the phone's title screen but the name, in one place (spec 2026-12-10, section 0). The name is the
// profile's (terminal/content.ts), handed down by the page so the phone's code holds none of the terminal's. Where each
// way goes is the site's: the minimal version, the world and the agent file.

import { TEXT_PAGE } from "../../../lib/site-content.ts";

/**
 * The minimal version: the whole site as one plain text file, open in nano. Its address is the site's `TEXT_PAGE`
 * (lib/site-content.ts), the one place it is set: the phone title, the world's "short version" link and the abbey's
 * button on a phone follow it, as the page list and the agent files do.
 */
export const MINIMAL_PAGE = TEXT_PAGE;

/** The owner's picks, 2026-12-10: blurb G, the world link's three lines, and the agents link. */
export const COPY = {
  blurb:
    "Hi, I'm Daniel. I study computer science at Rice and build AI products, self-hosted systems, and tools for developers.",
  world: {
    label: "Launch the world",
    line: "Open the interactive portfolio game",
    small: "Wi-Fi connection recommended",
    href: "/world",
  },
  agents: { label: "agents.md, for AI", href: "/agents.md" },
} as const;

export interface PhoneTile {
  id: "read" | "projects" | "contact" | "terminal";
  label: string;
  /** Where the tile goes; null for Terminal, which opens on the page. */
  href: string | null;
  /** Read: its flower is vermilion at rest. */
  main: boolean;
}

/** The four tiles, in reading order. */
export const TILES: readonly PhoneTile[] = [
  { id: "read", label: "Read", href: MINIMAL_PAGE, main: true },
  { id: "projects", label: "Projects", href: `${MINIMAL_PAGE}#projects`, main: false },
  { id: "contact", label: "Contact", href: `${MINIMAL_PAGE}#contact`, main: false },
  { id: "terminal", label: "Terminal", href: null, main: false },
];
