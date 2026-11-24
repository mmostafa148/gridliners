import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Cycle } from "@/lib/api/types";
import { phasePresentation } from "@/lib/cycle-phase";

export async function DesignActions({ cycle, secondary = true }: { cycle: Cycle; secondary?: boolean }) {
  const t = await getTranslations("home.cta");
  const actions = phasePresentation(cycle);
  return (
    <div className="flex flex-wrap items-start gap-3">
      <Button asChild variant="award" size="cta" className="v2-primary">
        <Link href={actions.primary.href}>{t(actions.primary.labelKey)}</Link>
      </Button>
      {secondary && actions.secondary && (
        <Button asChild variant="outline" size="cta" className="v2-secondary">
          <Link href={actions.secondary.href}>{t(actions.secondary.labelKey)}</Link>
        </Button>
      )}
    </div>
  );
}
