import { getTranslations } from "next-intl/server";
import { V2Kicker } from "@/components/marketing/v2-kicker";

export async function MissionVision() {
  const t = await getTranslations("about.purpose");
  const statements = [
    { key: "mission", title: t("missionTitle"), body: t("missionBody") },
    { key: "vision", title: t("visionTitle"), body: t("visionBody") },
  ];

  return (
    <section data-v2-band="mission" className="bg-navy-900 text-white">
      <div className="v2-shell section-y">
        <V2Kicker name="purpose" />
        <h2 className="text-h1 uppercase">{t("title")}</h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-12">
          {statements.map(({ key, title, body }) => (
            <article key={key} className="bg-blue-700 px-7 py-10 sm:px-12">
              <span aria-hidden className="flex gap-1"><i className="size-2.5 bg-white" /><i className={key === "mission" ? "size-2.5 bg-white/50" : "size-2.5 bg-white"} /></span>
              <h3 className="mt-4 font-sans text-sm font-bold uppercase tracking-wide">{title}</h3>
              <p className="mt-7 max-w-[640px] font-display text-[clamp(1.125rem,1.4583vw,1.75rem)] font-normal leading-snug">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
