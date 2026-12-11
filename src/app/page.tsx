import { statSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import PhoneTitle from "@/components/title/phone/PhoneTitle";
import PhoneSwitch from "@/components/title/phone/PhoneSwitch";
import { headerProjects } from "@/components/headerProjects";
import { PROFILE } from "@/components/terminal/content";
import DeskTitle from "@/components/title/DeskTitle";
import { loadProjects } from "@/lib/projects";
import { otherPages } from "@/lib/site-content";
import { worldProps } from "./world/worldProps";

export const metadata: Metadata = {
  title: "Daniel Kuo",
  description:
    "Software engineer and Rice CS student building AI products, self-hosted systems, and practical developer tools.",
};

// The front door is the title and nothing else: the desktop one over the world, the phone's own through PhoneSwitch.
export default async function Home() {
  // The projects, read at build time, lowest order first.
  const projects = await loadProjects();
  const builtAt = new Date().toISOString();
  const resumeBytes = statSync(path.join(process.cwd(), "public", "Daniel-Kuo-Resume.pdf")).size;
  // One object for both titles, so the page's payload holds the projects and the site once.
  const shell = { projects, site: { builtAt, resumeBytes, pages: otherPages("/") } };

  return (
    <PhoneSwitch phone={<PhoneTitle name={PROFILE.name} shell={shell} />}>
      <DeskTitle world={worldProps(projects)} header={headerProjects(projects)} shell={shell} />
    </PhoneSwitch>
  );
}
