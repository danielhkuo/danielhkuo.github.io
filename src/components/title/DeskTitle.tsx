"use client";

// The desktop title, loaded only where it shows. The server renders it whole, so a desktop's first paint is the same
// HTML as before; the browser fetches its code only when the phone query does not match (or stops matching, as a
// narrow window widens). On a phone its server HTML stays as it is, hidden by PhoneSwitch and never hydrated, so none
// of the world, the terminal or their fonts' code is downloaded there.

import { lazy, Suspense, type ComponentProps } from "react";
import { PHONE_QUERY } from "./phone/phone";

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
