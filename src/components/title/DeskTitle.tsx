"use client";

// The desktop title, loaded only where it shows. The server renders it whole, so a desktop's first paint is the same
// HTML as before; the browser fetches its code only when the phone query does not match (or stops matching, as a
// narrow window widens). On a phone its server HTML stays as it is, hidden by PhoneSwitch and never hydrated, so none
// of the world, the terminal or their fonts' code is downloaded there.

import { lazy, Suspense, type ComponentProps } from "react";
import { PHONE_QUERY } from "./phone/phone";
// The desktop title's styles and its face ship with the page, as they did before its code went lazy, so a desktop's
// first paint is styled before the code arrives. desk.test.ts holds this list to the title's import graph.
import "../../app/world/fonts";
import "../../app/world/card.module.css";
import "../../app/world/codex.module.css";
import "../../app/world/flight.module.css";
import "../../app/world/mobile.module.css";
import "../../app/world/options.module.css";
import "../../app/world/sound.module.css";
import "./title.module.css";

type TitleProps = ComponentProps<typeof import("./Title").default>;
type TitleModule = typeof import("./Title");

const onServer = typeof window === "undefined";

let code: Promise<TitleModule> | null = null;
const fetchCode = (): Promise<TitleModule> => (code ??= import("./Title"));

/** Resolves once the desktop side is the one showing. */
const shown: Promise<void> = onServer
  ? Promise.resolve()
  : new Promise((resolve) => {
      const query = window.matchMedia(PHONE_QUERY);
      if (!query.matches) {
        resolve();
        return;
      }
      const change = (event: MediaQueryListEvent) => {
        if (event.matches) return;
        query.removeEventListener("change", change);
        resolve();
      };
      query.addEventListener("change", change);
    });

const Title = lazy(() => (onServer ? import("./Title") : shown.then(fetchCode)));

export default function DeskTitle(props: TitleProps) {
  return (
    <Suspense fallback={null}>
      <Title {...props} />
    </Suspense>
  );
}
