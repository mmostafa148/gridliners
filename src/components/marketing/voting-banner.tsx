import { getTranslations } from "next-intl/server";


/**
 * Voting is open.
 *
 * Rendered only when the **phase** says so. `lib/cycle-phase.ts` settles why:
 * Admin controls phase transitions (§3.1) and a window can be extended before
 * it closes, so the phase is the authority and a date comparison is not.
 *
 * **It publishes no deadline and no countdown, and that is the point.** The
 * phase authorises the open state and nothing more. It does not carry a closing
 * instant, and a stored `votingWindow.end` that has already passed proves
 * nothing: not that the window was extended, not that it was not, and certainly
 * not what any new deadline would be. Printing the expired instant would state
 * a falsehood; narrating an extension would invent one; a `Countdown` would
 * render "Closed" directly beneath a banner saying voting is open. So the band
 * says the two things that are true and verifiable - voting is open, and here
 * is how a vote is cast - and the missing authoritative closing instant is
 * logged as a data gap rather than papered over on the page.
 *
 * Navy, not blue. §1A puts navy where a different system starts, and this is
 * the one block on the page that is about the cycle's state rather than about
 * the shortlist. It also leaves blue to close the page, where it is spent once.
 *
 * **The one action here goes to the jury, and the distinction matters.** This
 * band carried a "Go to the shortlist" anchor once, which scrolled the reader
 * to the section directly beneath it - a call to action for something already
 * on screen, and it was removed for that. The rule that came out of it was
 * about self-reference, not about buttons: an action has to have somewhere to
 * go. It still cannot offer a vote, because voting happens on a project's own
 * page and picking one finalist to link to would be exactly the preference this
 * screen refuses to express. But the first thing the copy says is that the jury
 * decided who is here, and the jury has a page. Sending a reader to it is the
 * one honest destination this band has.
 *
 * Outline rather than solid, and secondary by intent: the page closes on a
 * blue `ClosingCta` with a solid cream primary, and two filled buttons on one
 * page argue about which is the action.
 *
 * "Meet the full panel" is Home's own wording for this exact destination, not a
 * second name invented for it here.
 *
 * **No seam at its head.** It broke out of the white section above it in the
 * pixel motif, the same gesture the closing band uses. Removed on request
 * 2026-08-26, and the reserved dissolve height went with it - that padding
 * existed only to keep the copy clear of cells that are no longer there.
 */
export async function VotingBanner() {
  const t = await getTranslations("finalists.voting");
  const rules = [
    { title: t("juryTitle"), body: t("juryBody"), color: "#2123bc", ink: "#fff" },
    { title: t("medalsTitle"), body: t("medalsBody"), color: "#ff6a00", ink: "#fff" },
    { title: t("voteTitle"), body: t("how"), color: "#950298", ink: "#fff" },
  ];

  return (
    <section data-v2-band="voting" className="relative overflow-hidden bg-mist text-navy-900">
      <div className="v2-shell section-y relative">
        <p className="v2-index-kicker v2-section-kicker text-navy-900">
          {t("eyebrow")}
        </p>

        <h2 className="mt-5 text-h1 uppercase">{t("title")}</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-16 lg:gap-8">
          {rules.map((rule, index) => (
            <li key={rule.title} className="v2-voting-rule">
              <span aria-hidden className="v2-voting-rule-index" style={{"--rule-tint":rule.color,color:rule.ink} as React.CSSProperties}>0{index + 1}</span>
              <h3 className="mt-5 text-h4 uppercase">{rule.title}</h3>
              <p className="mt-3 max-w-[42ch] text-body-sm text-navy-600">{rule.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
