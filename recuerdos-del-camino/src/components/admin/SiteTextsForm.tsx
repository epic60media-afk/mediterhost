"use client";
import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { updateSiteTextsAction, updateSettingsAction, type AdminState } from "@/lib/actions/admin";
import { locales, localeNames, type Locale } from "@/i18n/config";

const input = "w-full rounded-xl border border-navy-300 bg-white px-3 py-2.5 outline-none focus:border-navy focus:ring-4 focus:ring-sun/40";

export function SiteTextsForm({ keys, values }: { keys: string[]; values: Record<string, Record<Locale, string>> }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateSiteTextsAction, null);
  const [tab, setTab] = useState<Locale>("es");
  return (
    <form action={action} className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
      <div role="tablist" className="inline-flex rounded-full bg-navy-50 p-1">
        {locales.map((l) => (
          <button key={l} type="button" role="tab" aria-selected={tab === l} onClick={() => setTab(l)} className={`rounded-full px-4 py-1.5 text-sm font-extrabold ${tab === l ? "bg-navy text-white" : "text-navy-700"}`}>
            {localeNames[l]}
          </button>
        ))}
      </div>
      {locales.map((l) => (
        <div key={l} hidden={tab !== l} className="mt-4 grid gap-4" lang={l}>
          {keys.map((k) => {
            const long = k.endsWith("_body") || k === "home_subtitle";
            return (
              <div key={k}>
                <label htmlFor={`${k}.${l}`} className="mb-1 block text-sm font-bold">{t(`texts.keys.${k}`)}</label>
                {long ? (
                  <textarea id={`${k}.${l}`} name={`${k}.${l}`} defaultValue={values[k]?.[l] ?? ""} rows={3} className={input} />
                ) : (
                  <input id={`${k}.${l}`} name={`${k}.${l}`} defaultValue={values[k]?.[l] ?? ""} className={input} />
                )}
              </div>
            );
          })}
        </div>
      ))}
      <div className="mt-5 flex items-center gap-3">
        <button disabled={pending} className="rounded-full bg-sun px-5 py-2.5 font-display font-extrabold">{t("edit.saveAll")}</button>
        {state?.ok && <span role="status" className="text-sm font-bold text-moss">{t("edit.savedOk")}</span>}
      </div>
    </form>
  );
}

export function SettingsForm({ values }: { values: Record<string, number> }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateSettingsAction, null);
  return (
    <form action={action} className="rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]">
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(values).map(([k, v]) => (
          <div key={k}>
            <label htmlFor={k} className="mb-1 block text-sm font-bold">{t(`settings.${k}`)}</label>
            <input id={k} name={k} type="number" min={1} defaultValue={v} className={input} />
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-navy-500">{t("settings.help")}</p>
      <div className="mt-5 flex items-center gap-3">
        <button disabled={pending} className="rounded-full bg-sun px-5 py-2.5 font-display font-extrabold">{t("edit.saveAll")}</button>
        {state?.ok && <span role="status" className="text-sm font-bold text-moss">{t("edit.savedOk")}</span>}
      </div>
    </form>
  );
}
