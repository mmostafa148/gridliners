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
              <span aria-hidden className="block text-h3 text-white">“</span>
              <h3 className="mt-2 font-display text-coord uppercase">{title}</h3>
              <p className="mt-5 max-w-[34ch] text-h3">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
