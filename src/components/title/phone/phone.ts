// Who gets the phone's title screen: the desktop title's phone query (mobile spec 2), kept here as the one source for
// PhoneSwitch.module.css, which a test holds to it.

/** A narrow screen, or a touch screen held sideways whose short side is under 500 px. */
export const PHONE_QUERY = "(max-width: 699px), (pointer: coarse) and (max-height: 499px)";

/**
 * Everything else: the phone query turned round, for a `media` attribute (which has no `not` for a list). Wide, and
 * either tall enough or not a coarse pointer.
 */
export const DESK_QUERY =
  "(min-width: 700px) and (min-height: 500px), (min-width: 700px) and (pointer: fine), (min-width: 700px) and (pointer: none)";
