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

function pickJapaneseVoice(): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis.getVoices();
    return voices.find((v) => v.lang === "ja-JP") ?? voices.find((v) => v.lang.startsWith("ja")) ?? null;
  } catch {
    return null;
  }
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

export function speak(text: string, onEnd?: () => void): void {
  if (!canSpeak() || !text.trim()) {
    onEnd?.();
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    const v = pickJapaneseVoice();
    if (v) u.voice = v;
    u.rate = 1.02;
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    window.speechSynthesis.speak(u);
  } catch {
    onEnd?.();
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
