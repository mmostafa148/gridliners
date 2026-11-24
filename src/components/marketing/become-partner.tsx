import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function BecomePartner() {
  const t = await getTranslations("home.becomePartner");

  return (
    <section data-v2-band="home-partner" className="bg-white text-navy-900">
      <div className="v2-shell section-y grid gap-8 lg:grid-cols-2 lg:gap-16">
        <h2 className="max-w-[16ch] text-h1 uppercase">{t("title")}</h2>
        <div className="self-center">
          <p className="max-w-[53ch] text-body-lg text-navy-600">{t("description")}</p>
          <Button asChild variant="award" size="cta" className="v2-primary mt-6">
            <Link href="/partners">{t("cta")}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
