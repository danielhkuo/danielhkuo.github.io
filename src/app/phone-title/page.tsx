import type { Metadata } from "next";
import { PROFILE } from "@/components/terminal/content";
import PhoneTitle from "@/components/title/phone/PhoneTitle";

export const metadata: Metadata = {
  title: "Phone title · Daniel Kuo",
  robots: { index: false },
};

// The phone's title screen on its own noindex bench, at any width: the page a phone opens on `/`, through PhoneSwitch.
export default function PhoneTitleBench() {
  return <PhoneTitle name={PROFILE.name} />;
}
