import { getTranslations } from "next-intl/server";

type SectionName = "lastEdition" | "awards" | "involved" | "jury" | "journal" | "voices" | "partners" | "faq" | "programme" | "purpose" | "team" | "entryRules" | "cycle" | "fees" | "discounts" | "beforeEntry" | "benefits" | "howJudging" | "panel" | "process" | "latest" | "blogs" | "newsletter";

export async function V2Kicker({ name, suffix }: { name: SectionName; suffix?: string }) {
  const t = await getTranslations("v2.section");
  return <p className="v2-index-kicker v2-section-kicker">{t(name)}{suffix ? ` ${suffix}` : null}</p>;
}
