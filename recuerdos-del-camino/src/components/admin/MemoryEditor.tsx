"use client";
import { useActionState, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  togglePhotoAction,
  updateLocationAction,
  updateMemoryGeneralAction,
  updatePhotoAction,
  updateRulesAction,
  updateTextsAction,
  uploadPhotoAction,
  type AdminState,
} from "@/lib/actions/admin";
import { MAP_H, MAP_W, ROUTE, project, smoothPath, unproject } from "@/lib/map/route";
import { Icon } from "@/components/Icon";
import { locales, localeNames, type Locale } from "@/i18n/config";

const input = "w-full rounded-xl border border-navy-300 bg-white px-3 py-2.5 outline-none focus:border-navy focus:ring-4 focus:ring-sun/40";
const label = "mb-1 block text-sm font-bold";
const card = "scroll-mt-28 rounded-2xl bg-white p-5 shadow-[var(--shadow-soft)]";

function Saved({ state }: { state: AdminState }) {
  const t = useTranslations("admin.edit");
  if (state?.ok) return <span role="status" className="text-sm font-bold text-moss">{t("savedOk")}</span>;
  if (state?.error) return <span role="alert" className="text-sm font-bold text-danger">{state.error === "slug" ? t("errorSlug") : state.error === "coords" ? t("errorCoords") : "Error"}</span>;
  return null;
}

function SaveBar({ pending, state }: { pending: boolean; state: AdminState }) {
  const t = useTranslations("admin.edit");
  return (
    <div className="mt-5 flex items-center gap-3">
      <button disabled={pending} className="rounded-full bg-sun px-5 py-2.5 font-display font-extrabold disabled:opacity-60" data-testid="admin-save">
        {t("saveAll")}
      </button>
      <Saved state={state} />
    </div>
  );
}

export type EditorMemory = {
  id: number;
  slug: string;
  number: number;
  category: string;
  rarity: string;
  localityId: number;
  placeName: string;
  illustration: string;
  extraType: string;
  isMain: boolean;
  isBonus: boolean;
  bonusThreshold: number | null;
};
export type EditorMilestone = {
  lat: number;
  lon: number;
  radiusM: number;
  status: string;
  repeatRule: string;
  activeFrom: number | null;
  activeUntil: number | null;
  requiredCount: number;
  points: { label: string; lat: number; lon: number; radiusM: number | null }[];
} | null;
export type EditorTexts = Record<
  Locale,
  { title: string; teaser: string; story: string; curiosities: string[]; extraTitle: string; extraBody: string; quiz: { q: string; options: string[]; answer: number }[] | null; recommendation: string; unlockHint: string }
>;
export type EditorPhoto = { id: number; src: string; width: number; height: number; author: string; license: string; licenseUrl: string; sourceUrl: string; caption: Record<string, string>; sortOrder: number; active: boolean };

export function GeneralForm({ m, localities, illustrations }: { m: EditorMemory; localities: { id: number; name: string; stage: number }[]; illustrations: string[] }) {
  const t = useTranslations("admin.edit");
  const tm = useTranslations("memory");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateMemoryGeneralAction, null);
  const [bonus, setBonus] = useState(m.isBonus);
  const [ill, setIll] = useState(m.illustration);
  return (
    <form action={action} className={card} id="general">
      <h2 className="font-display text-lg font-extrabold">{t("tabGeneral")}</h2>
      <input type="hidden" name="id" value={m.id} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="slug">{t("slug")}</label>
          <input id="slug" name="slug" defaultValue={m.slug} className={input} pattern="[a-z0-9-]{2,60}" required />
        </div>
        <div>
          <label className={label} htmlFor="number">{t("number")}</label>
          <input id="number" name="number" type="number" min={1} defaultValue={m.number} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="category">{t("category")}</label>
          <select id="category" name="category" defaultValue={m.category} className={input}>
            {(["heritage", "symbols", "history"] as const).map((c) => <option key={c} value={c}>{tm(`category.${c}`)}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="rarity">{t("rarity")}</label>
          <select id="rarity" name="rarity" defaultValue={m.rarity} className={input}>
            {(["common", "special", "legendary"] as const).map((c) => <option key={c} value={c}>{tm(`rarity.${c}`)}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="localityId">{t("locality")}</label>
          <select id="localityId" name="localityId" defaultValue={m.localityId} className={input}>
            {localities.map((l) => <option key={l.id} value={l.id}>{l.stage} · {l.name}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="placeName">{t("placeName")}</label>
          <input id="placeName" name="placeName" defaultValue={m.placeName} className={input} required />
        </div>
        <div>
          <label className={label} htmlFor="extraType">{t("extraType")}</label>
          <select id="extraType" name="extraType" defaultValue={m.extraType} className={input}>
            {(["tips", "history", "quiz", "gastronomy", "credential", "motivation", "final", "heritage", "symbol"] as const).map((c) => (
              <option key={c} value={c}>{tm(`extra.${c}`)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="illustration">{t("illustration")}</label>
          <div className="flex items-center gap-3">
            <select id="illustration" name="illustration" value={ill} onChange={(e) => setIll(e.target.value)} className={input}>
              {illustrations.map((i) => <option key={i} value={i}>{i}</option>)}
            </select>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/illustrations/${ill}.svg`} alt="" width={56} height={42} className="h-[42px] w-14 flex-none rounded-lg bg-navy-50" />
          </div>
        </div>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="isMain" defaultChecked={m.isMain} className="h-5 w-5 accent-[#002453]" /> {t("isMain")}
        </label>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" name="isBonus" checked={bonus} onChange={(e) => setBonus(e.target.checked)} className="h-5 w-5 accent-[#002453]" /> {t("isBonus")}
        </label>
        {bonus && (
          <div>
            <label className={label} htmlFor="bonusThreshold">{t("bonusThreshold")}</label>
            <input id="bonusThreshold" name="bonusThreshold" type="number" min={1} defaultValue={m.bonusThreshold ?? 5} className={input} />
          </div>
        )}
      </div>
      <SaveBar pending={pending} state={state} />
    </form>
  );
}

/** Local north-up detail view around a point (±span metres). */
function DetailMap({
  lat,
  lon,
  radiusM,
  points,
  others,
  onPick,
}: {
  lat: number;
  lon: number;
  radiusM: number;
  points: { lat: number; lon: number; radiusM: number | null; label: string }[];
  others: { lat: number; lon: number; label: string }[];
  onPick: (lat: number, lon: number) => void;
}) {
  const span = Math.max(600, radiusM * 2.6);
  const size = 400;
  const k = size / (span * 2);
  const mPerLon = 111_320 * Math.cos((lat * Math.PI) / 180);
  const toXY = (p: { lat: number; lon: number }) => ({ x: size / 2 + (p.lon - lon) * mPerLon * k, y: size / 2 - (p.lat - lat) * 111_320 * k });
  const route = smoothPath(ROUTE.map(toXY));
  const scaleM = span > 1500 ? 1000 : span > 700 ? 500 : 200;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-full cursor-crosshair rounded-xl border border-navy-100 bg-[#eef6e8]"
      onClick={(e) => {
        const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * size;
        const y = ((e.clientY - r.top) / r.height) * size;
        onPick(lat - (y - size / 2) / k / 111_320, lon + (x - size / 2) / k / mPerLon);
      }}
      role="img"
      aria-label="Detalle"
    >
      <path d={route} fill="none" stroke="#fbf3dc" strokeWidth="10" strokeLinecap="round" />
      <path d={route} fill="none" stroke="#FFCD00" strokeWidth="3" strokeDasharray="8 8" />
      {others.map((o, i) => {
        const p = toXY(o);
        return <circle key={i} cx={p.x} cy={p.y} r="5" fill="#99a7bb" />;
      })}
      {points.map((p, i) => {
        const c = toXY(p);
        return (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r={(p.radiusM ?? radiusM) * k} fill="#2f8f4e" fillOpacity="0.12" stroke="#2f8f4e" strokeDasharray="5 4" strokeWidth="2" />
            <circle cx={c.x} cy={c.y} r="5" fill="#2f8f4e" />
          </g>
        );
      })}
      <circle cx={size / 2} cy={size / 2} r={radiusM * k} fill="#FFCD00" fillOpacity="0.22" stroke="#002453" strokeWidth="2.5" />
      <circle cx={size / 2} cy={size / 2} r="7" fill="#002453" stroke="#fff" strokeWidth="2.5" />
      <g transform={`translate(16 ${size - 18})`}>
        <rect x="0" y="-4" width={scaleM * k} height="5" fill="#002453" />
        <text x="0" y="-9" fontSize="12" fontWeight="700" fill="#002453">{scaleM >= 1000 ? `${scaleM / 1000} km` : `${scaleM} m`}</text>
      </g>
      <text x={size - 18} y="24" fontSize="14" fontWeight="800" fill="#002453" textAnchor="middle">N↑</text>
    </svg>
  );
}

export function LocationEditor({ memoryId, ms, others }: { memoryId: number; ms: NonNullable<EditorMilestone>; others: { lat: number; lon: number; label: string }[] }) {
  const t = useTranslations("admin.edit");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateLocationAction, null);
  const [lat, setLat] = useState(ms.lat);
  const [lon, setLon] = useState(ms.lon);
  const [radius, setRadius] = useState(ms.radiusM);
  const [points, setPoints] = useState(ms.points);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const route = useMemo(() => smoothPath(ROUTE.map(project)), []);
  const here = project({ lat, lon });
  const set = (a: number, b: number) => {
    setLat(Math.round(a * 1e6) / 1e6);
    setLon(Math.round(b * 1e6) / 1e6);
  };
  return (
    <form action={action} className={card} id="location">
      <h2 className="font-display text-lg font-extrabold">{t("tabLocation")}</h2>
      <input type="hidden" name="memoryId" value={memoryId} />
      <input type="hidden" name="points" value={JSON.stringify(points)} />
      <p className="mt-1 text-sm text-navy-500">{t("mapHelp")}</p>
      <div className="mt-4 grid gap-4 md:grid-cols-[180px_minmax(0,1fr)]">
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="mx-auto w-full max-w-[180px] cursor-crosshair rounded-xl border border-navy-100 bg-[#eef6e8]"
          onClick={(e) => {
            const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
            const p = unproject(((e.clientX - r.left) / r.width) * MAP_W, ((e.clientY - r.top) / r.height) * MAP_H);
            set(p.lat, p.lon);
          }}
          role="img"
          aria-label="Camino"
        >
          <path d={route} fill="none" stroke="#FFCD00" strokeWidth="10" strokeLinecap="round" />
          {others.map((o, i) => {
            const p = project(o);
            return <circle key={i} cx={p.x} cy={p.y} r="9" fill="#99a7bb" />;
          })}
          <circle cx={here.x} cy={here.y} r="18" fill="#002453" stroke="#fff" strokeWidth="5" />
        </svg>
        <DetailMap lat={lat} lon={lon} radiusM={radius} points={points} others={others} onPick={set} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label className={label} htmlFor="lat">{t("lat")}</label>
          <input id="lat" name="lat" inputMode="decimal" value={lat} onChange={(e) => setLat(Number(e.target.value))} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="lon">{t("lon")}</label>
          <input id="lon" name="lon" inputMode="decimal" value={lon} onChange={(e) => setLon(Number(e.target.value))} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="radiusM">{t("radius")}</label>
          <input id="radiusM" name="radiusM" type="number" min={10} max={5000} step={10} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className={input} data-testid="admin-radius" />
        </div>
      </div>
      <input type="range" min={50} max={1500} step={10} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-3 w-full accent-[#002453]" aria-label={t("radius")} />
      <button
        type="button"
        onClick={() => {
          setGeoMsg("…");
          navigator.geolocation?.getCurrentPosition(
            (p) => {
              set(p.coords.latitude, p.coords.longitude);
              setGeoMsg(`±${Math.round(p.coords.accuracy)} m`);
            },
            () => setGeoMsg("—"),
            { enableHighAccuracy: true, timeout: 20000 },
          );
        }}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-4 py-2 text-sm font-bold"
      >
        <Icon name="locate" size={16} /> {t("useMyLocation")} {geoMsg && <span className="text-navy-500">{geoMsg}</span>}
      </button>

      <h3 className="mt-6 font-display font-extrabold">{t("altPoints")}</h3>
      <p className="text-sm text-navy-500">{t("altPointsHelp")}</p>
      <ul className="mt-3 space-y-2">
        {points.map((p, i) => (
          <li key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-navy-50 p-3 sm:grid-cols-[1.3fr_1fr_1fr_0.8fr_auto]">
            <input aria-label={t("label")} placeholder={t("label")} value={p.label} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className={input} />
            <input aria-label={t("lat")} inputMode="decimal" value={p.lat} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, lat: Number(e.target.value) } : x)))} className={input} />
            <input aria-label={t("lon")} inputMode="decimal" value={p.lon} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, lon: Number(e.target.value) } : x)))} className={input} />
            <input aria-label={t("radius")} type="number" placeholder={String(radius)} value={p.radiusM ?? ""} onChange={(e) => setPoints(points.map((x, j) => (j === i ? { ...x, radiusM: e.target.value ? Number(e.target.value) : null } : x)))} className={input} />
            <button type="button" onClick={() => setPoints(points.filter((_, j) => j !== i))} className="rounded-xl px-3 text-sm font-bold text-danger">
              {t("removePoint")}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setPoints([...points, { label: "", lat, lon, radiusM: null }])} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-navy-100 px-4 py-2 text-sm font-bold">
        <Icon name="plus" size={16} /> {t("addPoint")}
      </button>
      <SaveBar pending={pending} state={state} />
    </form>
  );
}

const toLocalInput = (ts: number | null) => {
  if (!ts) return "";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function RulesForm({ memoryId, ms, isBonus }: { memoryId: number; ms: NonNullable<EditorMilestone>; isBonus: boolean }) {
  const t = useTranslations("admin");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateRulesAction, null);
  return (
    <form action={action} className={card} id="rules">
      <h2 className="font-display text-lg font-extrabold">{t("edit.tabRules")}</h2>
      <input type="hidden" name="memoryId" value={memoryId} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="status">{t("edit.milestoneStatus")}</label>
          <select id="status" name="status" defaultValue={ms.status} className={input} data-testid="admin-status-select">
            {(["active", "inactive", "archived"] as const).map((s) => <option key={s} value={s}>{t(`memories.status.${s}`)}</option>)}
          </select>
        </div>
        {!isBonus && (
          <>
            <div>
              <label className={label} htmlFor="repeatRule">{t("edit.repeatRule")}</label>
              <select id="repeatRule" name="repeatRule" defaultValue={ms.repeatRule} className={input}>
                {(["once", "daily", "unlimited"] as const).map((s) => <option key={s} value={s}>{t(`edit.repeat.${s}`)}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="activeFrom">{t("edit.activeFrom")}</label>
              <input id="activeFrom" name="activeFrom" type="datetime-local" defaultValue={toLocalInput(ms.activeFrom)} className={input} />
            </div>
            <div>
              <label className={label} htmlFor="activeUntil">{t("edit.activeUntil")}</label>
              <input id="activeUntil" name="activeUntil" type="datetime-local" defaultValue={toLocalInput(ms.activeUntil)} className={input} />
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="requiredCount">{t("edit.requiredCount")}</label>
              <input id="requiredCount" name="requiredCount" type="number" min={0} defaultValue={ms.requiredCount} className={input} />
            </div>
          </>
        )}
        {isBonus && <input type="hidden" name="repeatRule" value="once" />}
      </div>
      <SaveBar pending={pending} state={state} />
    </form>
  );
}

export function TextsForm({ memoryId, texts }: { memoryId: number; texts: EditorTexts }) {
  const t = useTranslations("admin.edit");
  const [state, action, pending] = useActionState<AdminState, FormData>(updateTextsAction, null);
  const [tab, setTab] = useState<Locale>("es");
  const quizText = (q: EditorTexts[Locale]["quiz"]) => (q ?? []).map((x) => [x.q, ...x.options, String(x.answer + 1)].join(" | ")).join("\n");
  return (
    <form action={action} className={card} id="texts">
      <h2 className="font-display text-lg font-extrabold">{t("tabTexts")}</h2>
      <input type="hidden" name="memoryId" value={memoryId} />
      <div role="tablist" className="mt-3 inline-flex rounded-full bg-navy-50 p-1">
        {locales.map((l) => (
          <button key={l} type="button" role="tab" aria-selected={tab === l} onClick={() => setTab(l)} className={`rounded-full px-4 py-1.5 text-sm font-extrabold ${tab === l ? "bg-navy text-white" : "text-navy-700"}`}>
            {localeNames[l]}
          </button>
        ))}
      </div>
      {locales.map((l) => {
        const x = texts[l];
        return (
          <div key={l} hidden={tab !== l} className="mt-4 grid gap-4" lang={l}>
            <div>
              <label className={label} htmlFor={`${l}.title`}>{t("title")}</label>
              <input id={`${l}.title`} name={`${l}.title`} defaultValue={x.title} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.teaser`}>{t("teaser")}</label>
              <input id={`${l}.teaser`} name={`${l}.teaser`} defaultValue={x.teaser} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.story`}>{t("story")}</label>
              <textarea id={`${l}.story`} name={`${l}.story`} defaultValue={x.story} rows={7} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.curiosities`}>{t("curiosities")}</label>
              <textarea id={`${l}.curiosities`} name={`${l}.curiosities`} defaultValue={x.curiosities.join("\n")} rows={4} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.extraTitle`}>{t("extraTitle")}</label>
              <input id={`${l}.extraTitle`} name={`${l}.extraTitle`} defaultValue={x.extraTitle} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.extraBody`}>{t("extraBody")}</label>
              <textarea id={`${l}.extraBody`} name={`${l}.extraBody`} defaultValue={x.extraBody} rows={6} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.quiz`}>{t("quiz")}</label>
              <textarea id={`${l}.quiz`} name={`${l}.quiz`} defaultValue={quizText(x.quiz)} rows={3} className={`${input} font-mono text-sm`} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.recommendation`}>{t("recommendation")}</label>
              <textarea id={`${l}.recommendation`} name={`${l}.recommendation`} defaultValue={x.recommendation} rows={2} className={input} />
            </div>
            <div>
              <label className={label} htmlFor={`${l}.unlockHint`}>{t("unlockHint")}</label>
              <input id={`${l}.unlockHint`} name={`${l}.unlockHint`} defaultValue={x.unlockHint} className={input} />
            </div>
          </div>
        );
      })}
      <SaveBar pending={pending} state={state} />
    </form>
  );
}

function PhotoRow({ p, memoryId }: { p: EditorPhoto; memoryId: number }) {
  const t = useTranslations("admin.edit");
  const [state, action, pending] = useActionState<AdminState, FormData>(updatePhotoAction, null);
  const [rState, rAction, rPending] = useActionState<AdminState, FormData>(uploadPhotoAction, null);
  return (
    <li className={`rounded-xl border p-3 ${p.active ? "border-navy-100" : "border-dashed border-navy-300 opacity-70"}`}>
      <div className="grid gap-3 md:grid-cols-[160px_minmax(0,1fr)]">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" width={p.width} height={p.height} className="h-auto w-full rounded-lg bg-navy-50" />
          <p className="mt-1 text-[11px] text-navy-500">{p.width}×{p.height}</p>
          <form action={rAction} className="mt-2">
            <input type="hidden" name="memoryId" value={memoryId} />
            <input type="hidden" name="replaceId" value={p.id} />
            <label className="block text-xs font-bold">
              {t("replace")}
              <input type="file" name="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-xs" onChange={(e) => e.currentTarget.form?.requestSubmit()} disabled={rPending} />
            </label>
            {rState?.ok && <span className="text-xs font-bold text-moss">{t("savedOk")}</span>}
          </form>
        </div>
        <form action={action} className="grid gap-2 sm:grid-cols-2">
          <input type="hidden" name="id" value={p.id} />
          <input name="author" defaultValue={p.author} placeholder={t("author")} aria-label={t("author")} className={input} />
          <input name="license" defaultValue={p.license} placeholder={t("license")} aria-label={t("license")} className={input} />
          <input name="licenseUrl" defaultValue={p.licenseUrl} placeholder={t("licenseUrl")} aria-label={t("licenseUrl")} className={input} />
          <input name="sourceUrl" defaultValue={p.sourceUrl} placeholder={t("sourceUrl")} aria-label={t("sourceUrl")} className={input} />
          {locales.map((l) => (
            <input key={l} name={`caption.${l}`} defaultValue={p.caption?.[l] ?? ""} placeholder={`${t("caption")} (${l.toUpperCase()})`} aria-label={`${t("caption")} ${l}`} className={input} />
          ))}
          <input name="sortOrder" type="number" defaultValue={p.sortOrder} aria-label="#" className={input} />
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
            <button disabled={pending} className="rounded-full bg-sun px-4 py-2 text-sm font-extrabold">{t("saveAll")}</button>
            <button formAction={togglePhotoAction} className="rounded-full border border-navy-100 px-4 py-2 text-sm font-bold">
              {p.active ? t("hidePhoto") : t("showPhoto")}
            </button>
            <Saved state={state} />
          </div>
        </form>
      </div>
    </li>
  );
}

export function PhotosManager({ memoryId, photos }: { memoryId: number; photos: EditorPhoto[] }) {
  const t = useTranslations("admin.edit");
  const [state, action, pending] = useActionState<AdminState, FormData>(uploadPhotoAction, null);
  return (
    <section className={card} id="photos">
      <h2 className="font-display text-lg font-extrabold">{t("tabPhotos")}</h2>
      {photos.length === 0 && <p className="mt-2 text-sm text-navy-500">{t("noPhotos")}</p>}
      <ul className="mt-4 space-y-3">
        {photos.map((p) => (
          <PhotoRow key={`${p.id}-${p.src}`} p={p} memoryId={memoryId} />
        ))}
      </ul>
      <form action={action} className="mt-5 grid gap-2 rounded-xl bg-navy-50 p-4 sm:grid-cols-2">
        <input type="hidden" name="memoryId" value={memoryId} />
        <label className="font-bold sm:col-span-2">
          {t("upload")}
          <input type="file" name="file" accept="image/jpeg,image/png,image/webp" required className="mt-1 block w-full text-sm" />
          <span className="block text-xs font-normal text-navy-500">{t("uploadHelp")}</span>
        </label>
        <input name="author" placeholder={t("author")} aria-label={t("author")} className={input} />
        <input name="license" placeholder={t("license")} aria-label={t("license")} className={input} />
        <input name="licenseUrl" placeholder={t("licenseUrl")} aria-label={t("licenseUrl")} className={input} />
        <input name="sourceUrl" placeholder={t("sourceUrl")} aria-label={t("sourceUrl")} className={input} />
        <div className="flex items-center gap-3 sm:col-span-2">
          <button disabled={pending} className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-sm font-bold text-white disabled:opacity-60">
            <Icon name="upload" size={16} /> {t("upload")}
          </button>
          <Saved state={state} />
        </div>
      </form>
    </section>
  );
}
