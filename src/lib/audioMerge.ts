function encodeWavFromFloat32(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: "audio/wav" });
}

function downsampleBuffer(
  audioBuffer: AudioBuffer,
  targetRate: number
): Float32Array {
  const numChannels = audioBuffer.numberOfChannels;
  const origLength = audioBuffer.length;
  const mono = new Float32Array(origLength);

  for (let ch = 0; ch < numChannels; ch += 1) {
    const channelData = audioBuffer.getChannelData(ch);
    for (let i = 0; i < origLength; i += 1) {
      mono[i] += channelData[i] / numChannels;
    }
  }

  if (audioBuffer.sampleRate <= targetRate) {
    return mono;
  }

  const ratio = audioBuffer.sampleRate / targetRate;
  const newLength = Math.max(1, Math.round(origLength / ratio));
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i += 1) {
    const origIdx = Math.min(origLength - 1, Math.floor(i * ratio));
    result[i] = mono[origIdx];
  }
  return result;
}

export async function mergeAudioBlobsToWav(
  blobs: Blob[],
  targetSampleRate = 8000
): Promise<{ blob: Blob; mimeType: string }> {
  const valid = blobs.filter((b) => b && b.size > 0);
  if (valid.length === 0) {
    throw new Error("結合する音声データがありません。");
  }
  if (valid.length === 1) {
    return { blob: valid[0], mimeType: valid[0].type || "audio/webm" };
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      return { blob: valid[valid.length - 1], mimeType: valid[valid.length - 1].type || "audio/webm" };
    }

    const ctx = new AudioCtx();
    const parts: Float32Array[] = [];
    let totalLen = 0;

    try {
      for (const b of valid) {
        const arr = await b.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        const down = downsampleBuffer(decoded, targetSampleRate);
        parts.push(down);
        totalLen += down.length;
      }
    } finally {
      void ctx.close();
    }

    const merged = new Float32Array(totalLen);
    let pos = 0;
    for (const part of parts) {
      merged.set(part, pos);
      pos += part.length;
    }

    return {
      blob: encodeWavFromFloat32(merged, targetSampleRate),
      mimeType: "audio/wav",
    };
  } catch {
    // デコード非対応時のフォールバック
    return {
      blob: valid[valid.length - 1],
      mimeType: valid[valid.length - 1].type || "audio/webm",
    };
  }
}


/**
 * 長時間音声（90分など）を安定して分析するための最適分割。
 * - API回数上限を避けるため、最大3パート（目安30〜45分単位）までに抑える。
 * - 短い音声（約40分未満 / 12MB未満）は分割せず1パートのまま返す。
 */
export async function prepareAnalysisAudioParts(
  blobs: Blob[],
  maxPartDurationSec = 2400, // 40分
  maxParts = 3,
  targetSampleRate = 8000
): Promise<Blob[]> {
  const valid = blobs.filter((b) => b && b.size > 0);
  if (valid.length === 0) return [];

  // 1本でサイズが小さい（~12MB以下 ≒ 40分未満）場合はそのまま1回で解析（分割不要）
  if (valid.length === 1 && valid[0].size <= 12 * 1024 * 1024) {
    return valid;
  }

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) {
      return valid.slice(0, maxParts);
    }

    const ctx = new AudioCtx();
    const decodedParts: Float32Array[] = [];
    let totalLen = 0;

    try {
      for (const b of valid) {
        const arr = await b.arrayBuffer();
        const decoded = await ctx.decodeAudioData(arr);
        const down = downsampleBuffer(decoded, targetSampleRate);
        decodedParts.push(down);
        totalLen += down.length;
      }
    } finally {
      void ctx.close();
    }

    if (totalLen === 0) return valid.slice(0, maxParts);

    const totalDurationSec = totalLen / targetSampleRate;
    const partCount =
      totalDurationSec <= maxPartDurationSec
        ? 1
        : Math.min(maxParts, Math.max(2, Math.ceil(totalDurationSec / maxPartDurationSec)));

    const merged = new Float32Array(totalLen);
    let pos = 0;
    for (const part of decodedParts) {
      merged.set(part, pos);
      pos += part.length;
    }

    if (partCount === 1) {
      return [encodeWavFromFloat32(merged, targetSampleRate)];
    }

    const samplesPerPart = Math.ceil(totalLen / partCount);
    const result: Blob[] = [];
    for (let i = 0; i < partCount; i += 1) {
      const start = i * samplesPerPart;
      const end = Math.min(totalLen, (i + 1) * samplesPerPart);
      if (end > start) {
        result.push(encodeWavFromFloat32(merged.subarray(start, end), targetSampleRate));
      }
    }
    return result.length > 0 ? result : valid.slice(0, maxParts);
  } catch {
    // デコード失敗時は既存Blobを最大3パート以内に束ねて安全に返す
    return valid.slice(0, maxParts);
  }
}
