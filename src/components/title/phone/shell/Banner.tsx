import Image from "next/image";
import { Fragment } from "react";
import { EMAIL, LINKS, PROFILE } from "@/components/terminal/content";
import { profileFacts } from "@/lib/site-content";

/**
 * What `neofetch` prints: the headshot where the distro logo goes, then
 * user@host and the profile as a table. The facts are a definition list, and
 * the photo's path, the user@host line and the colour blocks are decoration
 * a screen reader skips.
 *
 * The phone shell opens on this. Printed again by the command, it is the same.
 */
export default function Banner() {
  return (
    <div className="nf-grid mt-nf">
      <div className="nf-face">
        <Image
          src="/headshot.webp"
          alt={`Portrait of ${PROFILE.name}`}
          width={200}
          height={200}
          sizes="128px"
        />
        <p className="nf-face-path" aria-hidden>
          ~/.face
        </p>
      </div>

      <div className="nf-info">
        {/* The rule neofetch draws under user@host is this line's own border, not an hr: iOS 26.5 Safari never
            painted an hr again once an animation had held it back. */}
        <p className="nf-host">
          daniel<span className="nf-at">@</span>portfolio
        </p>

        <dl className="nf-table">
          <dt>Name</dt>
          <dd>
            <p className="mt-name">{PROFILE.name}</p>
          </dd>
          <dt>Title</dt>
          <dd>{PROFILE.title}</dd>
          {profileFacts().map((fact) => (
            <Fragment key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </Fragment>
          ))}
          <dt>Contact</dt>
          <dd className="mt-nf-contact">
            <a className="nf-link" href={LINKS.email}>
              {EMAIL}
            </a>
            <a className="nf-link" href={LINKS.resume}>
              resume.pdf
            </a>
          </dd>
        </dl>

        {/* neofetch's colour blocks: Terminal.app's sixteen built-in colours. */}
        <div className="nf-swatches" aria-hidden>
          {[0, 8].map((from) => (
            <div key={from}>
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} style={{ background: `var(--term-ansi-${from + i})` }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
