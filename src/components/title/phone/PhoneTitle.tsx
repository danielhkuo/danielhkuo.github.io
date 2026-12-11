"use client";

// The phone's title screen (spec 2026-12-10, section 0: V10, "Ink tiles"). The name and the blurb on white plates,
// four ink tiles with the old flower, the world link and the agents link, all over the living-ascii loop. Presses show
// from the pointer at once (iOS holds :active back) and from Space and Enter; a tapped tile's ink grows to the screen
// while the next page loads. Game layer: hand-drawn SVG and CSS, not Astryx.

import Link from "next/link";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { SiteInfo } from "@/components/terminal/types";
import type { Project } from "@/lib/projects";
import { COPY, TILES, type PhoneTile } from "./copy";
import { GROW_MS, insetsOf, plainClick, type Insets } from "./leave";
import PhoneLoop from "./loop/PhoneLoop";
import { Flower, Turn } from "./symbols";
import styles from "./PhoneTitle.module.css";

const isKey = (e: KeyboardEvent<HTMLElement>) => e.key === " " || e.key === "Enter";

// The terminal's phone view: fetched on the first tap of Terminal, so the title's first paint never waits for it.
const loadShell = () => import("./shell/PhoneShell");
const Shell = lazy(loadShell);

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** How long the arrival takes, with room to spare (PhoneTitle.module.css: the last rise ends at 570 ms). */
const ARRIVAL_MS = 700;

// The press: the CSS styles [data-down].
const press = {
  onPointerDown: (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.dataset.down = "";
  },
  onPointerUp: (e: PointerEvent<HTMLElement>) => {
    delete e.currentTarget.dataset.down;
  },
  onPointerCancel: (e: PointerEvent<HTMLElement>) => {
    delete e.currentTarget.dataset.down;
  },
  onPointerLeave: (e: PointerEvent<HTMLElement>) => {
    delete e.currentTarget.dataset.down;
  },
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
    if (!isKey(e)) return;
    e.currentTarget.dataset.down = "";
    // A link has no Space of its own (the page would scroll): it presses as a button does, on the key's release.
    if (e.key === " " && e.currentTarget instanceof HTMLAnchorElement) e.preventDefault();
  },
  onKeyUp: (e: KeyboardEvent<HTMLElement>) => {
    if (!isKey(e)) return;
    delete e.currentTarget.dataset.down;
    if (e.key === " " && e.currentTarget instanceof HTMLAnchorElement) e.currentTarget.click();
  },
  onBlur: (e: { currentTarget: HTMLElement }) => {
    delete e.currentTarget.dataset.down;
  },
};

function TileFace({ tile }: { tile: PhoneTile }) {
  return (
    <>
      <Flower className={styles.flower} />
      <span className={styles.label}>{tile.label}</span>
    </>
  );
}

export default function PhoneTitle({
  name,
  shell: term,
}: {
  name: string;
  // `shell` is already the open flag below. The prop keeps its name for the page.
  shell: { projects: Project[]; site: SiteInfo };
}) {
  // The growth over the page while it leaves, from the tapped tile's box; none at rest.
  const [growth, setGrowth] = useState<Insets | null>(null);
  // The terminal, open full screen in the title's place.
  const [shell, setShell] = useState(false);
  const opening = useRef(0);
  const terminalTile = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // The arrival plays once a page: once it is over the head script's flag comes off, so the title coming back after the
  // terminal stands still. Only where the title shows: a desktop's own intro reads the same flag.
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play" || !root.current || root.current.getClientRects().length === 0) return;
    const done = window.setTimeout(() => delete html.dataset.intro, ARRIVAL_MS);
    return () => window.clearTimeout(done);
  }, []);

  // Back from the next page through the bfcache shows the title as it was left, so the growth comes off.
  useEffect(() => {
    const shown = (e: PageTransitionEvent) => {
      if (e.persisted) setGrowth(null);
    };
    window.addEventListener("pageshow", shown);
    return () => window.removeEventListener("pageshow", shown);
  }, []);

  // Opening the terminal pushed a history entry, so Back closes it, as its own Close does (by going back).
  useEffect(() => {
    const back = () => {
      window.clearTimeout(opening.current);
      setShell(false);
      setGrowth(null);
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);

  // When the terminal closes, the focus goes back to its tile.
  useEffect(() => {
    if (shell) {
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) return;
    wasOpen.current = false;
    terminalTile.current?.focus();
  }, [shell]);

  const grow = (e: MouseEvent<HTMLElement>) => {
    if (!plainClick(e) || reducedMotion()) return;
    setGrowth(insetsOf(e.currentTarget.getBoundingClientRect(), window.innerWidth, window.innerHeight));
  };

  const openShell = (e: MouseEvent<HTMLElement>) => {
    void loadShell();
    window.history.pushState({ ...window.history.state, phoneShell: true }, "");
    if (reducedMotion()) {
      setShell(true);
      return;
    }
    grow(e);
    // The terminal takes the screen once the ink has filled it.
    opening.current = window.setTimeout(() => setShell(true), GROW_MS);
  };

  if (shell) {
    return (
      <main className={styles.shell}>
        <Suspense fallback={<div className={styles.ink} aria-hidden="true" />}>
          <Shell onClose={() => window.history.back()} projects={term.projects} site={term.site} />
        </Suspense>
      </main>
    );
  }

  const growthStyle = growth
    ? ({
        "--top": `${growth.top}px`,
        "--right": `${growth.right}px`,
        "--bottom": `${growth.bottom}px`,
        "--left": `${growth.left}px`,
      } as CSSProperties)
    : undefined;

  return (
    <main ref={root} className={styles.root}>
      <PhoneLoop />
      <h1 className={styles.name} data-plate="">
        {name}
      </h1>
      <p className={styles.blurb} data-plate="">
        {COPY.blurb}
      </p>
      <nav aria-label="Ways in" className={styles.nav}>
        <div className={styles.grid}>
          {TILES.map((tile) =>
            tile.href === null ? (
              <button
                key={tile.id}
                ref={terminalTile}
                type="button"
                className={styles.tile}
                data-tile={tile.id}
                data-plate=""
                onClick={openShell}
                {...press}
              >
                <TileFace tile={tile} />
              </button>
            ) : (
              <Link
                key={tile.id}
                href={tile.href}
                prefetch={false}
                className={styles.tile}
                data-tile={tile.id}
                data-main={tile.main ? "" : undefined}
                data-plate=""
                onClick={grow}
                {...press}
              >
                <TileFace tile={tile} />
              </Link>
            ),
          )}
        </div>
        <a href={COPY.world.href} className={styles.world} data-plate="" onClick={grow} {...press}>
          <Turn className={styles.turn} />
          <span className={styles.worldText}>
            <span className={styles.worldLabel}>{COPY.world.label}</span>
            <span className={styles.worldLine}>{COPY.world.line}</span>
            <span className={styles.worldSmall}>{COPY.world.small}</span>
          </span>
        </a>
        <a href={COPY.agents.href} className={styles.agents} data-plate="" {...press}>
          {COPY.agents.label}
        </a>
      </nav>
      {growth ? <div className={styles.growth} style={growthStyle} aria-hidden="true" data-growth="" /> : null}
    </main>
  );
}
