import { getTranslations } from "next-intl/server";

import { CycleReadout } from "@/components/marketing/cycle-readout";
import { api } from "@/lib/api";
import type { Cycle } from "@/lib/api/types";
import { phasePresentation } from "@/lib/cycle-phase";

export async function DesignReadout({ cycle, entries, groups }: { cycle: Cycle; entries: number; groups: number }) {
  const [t, categories, jurors] = await Promise.all([
    getTranslations("home.countdown"),
    api.taxonomy.subCategories(),
    api.jury.jurors(),
  ]);
  const { countdown } = phasePresentation(cycle);
  return (
    <div className="v2-readout text-white">
      <CycleReadout target={countdown?.target ?? null} since={countdown?.since ?? null}
        label={countdown ? t(countdown.labelKey) : null}
        expiredStatus={cycle.phase === "voting" ? t("votingOpen") : undefined}
        stats={[
          { value: entries, labelKey: "cadets" },
          { value: groups, labelKey: "groups" },
          { value: categories.length, labelKey: "subCategories" },
          { value: jurors.filter((juror) => juror.active).length, labelKey: "jurors" },
        ]}
      />
    </div>
  );
}
