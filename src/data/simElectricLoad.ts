/** 電気の試算の単価（1つの設定ファイル）を、電気を開いたときだけ読み込む */
import { useEffect, useState } from "react";
import type { ElecConfig } from "./simElectricTypes";

let cache: ElecConfig | null = null;

/** 読み込み中は null、読み込めなければ undefined */
export function useElecConfig(): ElecConfig | null | undefined {
  const [cfg, setCfg] = useState<ElecConfig | null | undefined>(cache);
  useEffect(() => {
    if (cache) return;
    let active = true;
    import("./simElectricTariffs")
      .then((m) => {
        cache = m.ELEC_CONFIG;
        if (active) setCfg(m.ELEC_CONFIG);
      })
      .catch(() => {
        if (active) setCfg(undefined);
      });
    return () => {
      active = false;
    };
  }, []);
  return cfg;
}
