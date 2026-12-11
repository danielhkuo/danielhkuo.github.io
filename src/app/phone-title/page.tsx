import { statSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { PROFILE } from "@/components/terminal/content";
import PhoneTitle from "@/components/title/phone/PhoneTitle";
import { loadProjects } from "@/lib/projects";
import { otherPages } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Phone title · Daniel Kuo",
  robots: { index: false },
};

// The phone's title screen on its own noindex bench, at any width: the page a phone opens on `/`, through PhoneSwitch.
export default async function PhoneTitleBench() {
  const projects = await loadProjects();
  const shell = {
    projects,
    site: {
      builtAt: new Date().toISOString(),
      resumeBytes: statSync(path.join(process.cwd(), "public", "Daniel-Kuo-Resume.pdf")).size,
      pages: otherPages("/"),
    },
  };
  return <PhoneTitle name={PROFILE.name} shell={shell} />;
}
