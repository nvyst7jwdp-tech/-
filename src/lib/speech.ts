/* =====================================================================
   端末の読み上げ（speechSynthesis）と音声入力（SpeechRecognition）の薄い包み。
   どちらも端末の機能で、API の料金はかからない。
   - 読み上げは iPhone / iPad の Safari で使える。最初の1回は押した操作の中で鳴らす必要がある。
   - 音声入力は Safari では一部対応。ホーム画面のアプリでは動かないことがあるので、
     使えないときは文字入力（キーボードのマイク）にすすめる。
   ===================================================================== */

interface RecResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface RecEventLike {
  resultIndex: number;
  results: ArrayLike<RecResultLike>;
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => RecognitionLike;

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export interface SpeakStyle {
  gender?: "male" | "female";
  rate?: number;
  pitch?: number;
}

/** 男性・女性の声の名前（iPhone・iPad・Mac・Windows・Android でよくあるもの） */
const MALE_VOICE = /otoya|hattori|ichiro|keita|daichi|naoki|male|男性/i;
const FEMALE_VOICE = /kyoko|o-ren|oren|haruka|ayumi|sayaka|nanami|mizuki|female|女性|google 日本語/i;
/** 品質の高い声（端末にダウンロードした「拡張」「プレミアム」など） */
const RICH_VOICE = /premium|enhanced|natural|neural|プレミアム|拡張|高品質/i;

function japaneseVoices(): SpeechSynthesisVoice[] {
  try {
    return window.speechSynthesis.getVoices().filter((v) => v.lang === "ja-JP" || v.lang.toLowerCase().startsWith("ja"));
  } catch {
    return [];
  }
}

/** 男女と品質で声を選ぶ。合う声がなければ、ふつうの日本語の声 */
export function pickJapaneseVoice(gender?: "male" | "female"): { voice: SpeechSynthesisVoice | null; matched: boolean } {
  const voices = japaneseVoices();
  if (voices.length === 0) return { voice: null, matched: false };
  const score = (v: SpeechSynthesisVoice) => (RICH_VOICE.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  const byGender = gender
    ? voices.filter((v) => (gender === "male" ? MALE_VOICE.test(v.name) : FEMALE_VOICE.test(v.name) && !MALE_VOICE.test(v.name)))
    : [];
  const pool = byGender.length > 0 ? byGender : voices;
  const best = [...pool].sort((a, b) => score(b) - score(a))[0] ?? null;
  return { voice: best, matched: byGender.length > 0 };
}

function makeUtterance(text: string, style?: SpeakStyle): SpeechSynthesisUtterance {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  const { voice, matched } = pickJapaneseVoice(style?.gender);
  if (voice) u.voice = voice;
  u.rate = style?.rate ?? 1.02;
  let pitch = style?.pitch ?? 1;
  // 男性の声が端末にないときは、声を低くして近づける
  if (style?.gender === "male" && !matched) pitch = Math.max(0.5, pitch - 0.25);
  u.pitch = pitch;
  return u;
}

/** 押した操作の中で1回呼ぶ。あとから（AI の返事を待ったあとに）読み上げられるようにする */
export function unlockSpeech(): void {
  if (!canSpeak()) return;
  try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    window.speechSynthesis.speak(u);
  } catch {
    // 読み上げが使えない端末は、文字だけで進める
  }
}

export function speak(text: string, onEnd?: () => void, style?: SpeakStyle): void {
  if (!canSpeak() || !text.trim()) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = makeUtterance(text, style);
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    window.speechSynthesis.speak(u);
  } catch {
    onEnd?.();
  }
}

/** 前の読み上げを止めずに、続けて読む（返事が届いた文から順に話すため） */
export function speakQueued(text: string, style?: SpeakStyle): void {
  if (!canSpeak() || !text.trim()) return;
  try {
    window.speechSynthesis.speak(makeUtterance(text, style));
  } catch {
    // 読み上げが使えない端末は、文字だけで進める
  }
}

export function stopSpeaking(): void {
  if (!canSpeak()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canListen(): boolean {
  return getRecognitionCtor() !== null;
}

export interface Listener {
  stop: () => void;
}

/** 音声入力を始める。聞き取り中の文字は onText に、終わったら onEnd に届く */
export function startListening(handlers: {
  onText: (text: string, isFinal: boolean) => void;
  onEnd: () => void;
  onError: (code: string) => void;
}): Listener | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) return null;
  try {
    const rec = new Ctor();
    rec.lang = "ja-JP";
    rec.continuous = false;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let text = "";
      let isFinal = false;
      for (let i = 0; i < e.results.length; i += 1) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) isFinal = true;
      }
      handlers.onText(text, isFinal);
    };
    rec.onerror = (e) => handlers.onError(e.error ?? "error");
    rec.onend = () => handlers.onEnd();
    rec.start();
    return {
      stop: () => {
        try {
          rec.stop();
        } catch {
          // ignore
        }
      },
    };
  } catch {
    handlers.onError("start-failed");
    return null;
  }
}

/** 音声入力のエラーを、営業向けの短い案内にする */
export function listenErrorMessage(code: string): string {
  if (code === "not-allowed" || code === "service-not-allowed") {
    return "マイクが許可されていません。ホーム画面のアプリでは使えないことがあります。キーボードのマイクで入れてください。";
  }
  if (code === "no-speech") return "声が聞こえませんでした。もう一度押して話してください。";
  if (code === "aborted") return "";
  return "音声入力がうまく動きませんでした。キーボードのマイクで入れてください。";
}
