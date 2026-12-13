/**
 * ロープレの設定（場面・練習のしかた・段階・お店の人・読み上げ）を端末に覚える。ユーザーごと。
 * 次に開いたときは前回の設定で始められるようにし、1行の要約にして見せる。
 */
import {
  AUTO,
  PROFILE_FIELDS,
  ROLEPLAY_SCENES,
  ROLEPLAY_STEPS,
  allAutoPicks,
  type ProfilePicks,
  type RoleplayMode,
  type RoleplayScene,
  type RoleplayStepId,
} from "./roleplay.ts";

export interface RoleplaySetup {
  scene: RoleplayScene;
  mode: RoleplayMode;
  partStep: RoleplayStepId;
  picks: ProfilePicks;
  voiceOn: boolean;
}

export const roleplaySetupKey = (uid: string) => `gurupo_roleplay_setup_v1:${uid}`;

export function defaultRoleplaySetup(voiceOn: boolean): RoleplaySetup {
  return { scene: "interview", mode: "full", partStep: "intro", picks: allAutoPicks(), voiceOn };
}

/** 保存してあった値を確かめて読む。知らない値は既定に戻す */
export function parseRoleplaySetup(raw: string | null, voiceDefault: boolean): RoleplaySetup {
  const base = defaultRoleplaySetup(voiceDefault);
  if (!raw) return base;
  let v: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return base;
    v = parsed as Record<string, unknown>;
  } catch {
    return base;
  }
  const scene = ROLEPLAY_SCENES.some((s) => s.id === v.scene) ? (v.scene as RoleplayScene) : base.scene;
  const mode = v.mode === "full" || v.mode === "part" ? v.mode : base.mode;
  const partStep = ROLEPLAY_STEPS.some((s) => s.id === v.partStep) ? (v.partStep as RoleplayStepId) : base.partStep;
  const picks = allAutoPicks();
  const rawPicks = v.picks && typeof v.picks === "object" ? (v.picks as Record<string, unknown>) : {};
  for (const f of PROFILE_FIELDS) {
    const val = rawPicks[f.key];
    if (typeof val === "string" && (val === AUTO || f.options.some((o) => o.id === val))) picks[f.key] = val;
  }
  const voiceOn = typeof v.voiceOn === "boolean" ? v.voiceOn && voiceDefault : base.voiceOn;
  return { scene, mode, partStep, picks, voiceOn };
}

export function loadRoleplaySetup(uid: string, voiceDefault: boolean): RoleplaySetup {
  try {
    return parseRoleplaySetup(localStorage.getItem(roleplaySetupKey(uid)), voiceDefault);
  } catch {
    return defaultRoleplaySetup(voiceDefault);
  }
}

export function saveRoleplaySetup(uid: string, setup: RoleplaySetup): void {
  try {
    localStorage.setItem(roleplaySetupKey(uid), JSON.stringify(setup));
  } catch {
    // 保存できない端末では何もしない
  }
}

/** 場面の要約（例：取材・通し／取材・3 インタビュー／飛び込み） */
export function sceneSummary(s: Pick<RoleplaySetup, "scene" | "mode" | "partStep">): string {
  const scene = ROLEPLAY_SCENES.find((x) => x.id === s.scene)?.label ?? "取材";
  if (s.scene !== "interview") return scene;
  if (s.mode === "full") return `${scene}・通し`;
  const st = ROLEPLAY_STEPS.find((x) => x.id === s.partStep);
  return st ? `${scene}・${st.no} ${st.label}` : scene;
}

/** お店の人の要約（例：全部おまかせ／男性・居酒屋・ほかおまかせ） */
export function ownerPicksSummary(picks: ProfilePicks): string {
  const chosen = PROFILE_FIELDS.filter((f) => picks[f.key] !== AUTO)
    .map((f) => f.options.find((o) => o.id === picks[f.key])?.label)
    .filter((x): x is string => Boolean(x));
  if (chosen.length === 0) return "全部おまかせ";
  if (chosen.length === PROFILE_FIELDS.length) return chosen.join("・");
  return `${chosen.join("・")}・ほかおまかせ`;
}

/** 1行の要約の並び（画面では「場面＝取材・通し」のように出す） */
export function roleplaySetupSummary(s: RoleplaySetup): { label: string; value: string }[] {
  return [
    { label: "場面", value: sceneSummary(s) },
    { label: "お店の人", value: ownerPicksSummary(s.picks) },
    { label: "読み上げ", value: s.voiceOn ? "オン" : "オフ" },
  ];
}
