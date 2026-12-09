import { useCountUp } from "../hooks/useCountUp";

/** 数え上げて表示する数字（ホームの実績など）。trigger が変わると数え直す */
export function CountUpNumber({ value, trigger }: { value: number; trigger?: unknown }) {
  const shown = useCountUp(value, trigger);
  return <>{shown}</>;
}
