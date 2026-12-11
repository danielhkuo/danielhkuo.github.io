"use client";

// The phone title's terminal, full screen on the same page (spec 2026-12-10, section 6). Fetched on the first tap
// of Terminal, styles included, so the title's first paint does not wait for it.

import type { SiteInfo } from "@/components/terminal/types";
import type { Project } from "@/lib/projects";
import Session from "./Session";
import styles from "./shell.module.css";

export default function PhoneShell({
  onClose,
  projects,
  site,
}: {
  onClose: () => void;
  projects: Project[];
  site: SiteInfo;
}) {
  return (
    <section className={`${styles.root} mt-phone`} aria-label="Terminal">
      <div className={styles.title}>
        <span className={styles.heading}>Terminal</span>
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>
      <Session projects={projects} site={site} onClose={onClose} />
    </section>
  );
}
