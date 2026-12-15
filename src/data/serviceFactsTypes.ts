/**
 * 研修タブ「その他サービス」の「公式で確かめたこと」（まず基礎・サービス1つずつ）。
 * 1項目ごとに src/data/serviceFacts/<id>.ts に `export const FACTS: ServiceFacts` で書く（開いたときだけ読み込む）。
 * 決まり：数字（金額・率・期間など）は公式で確かめたものだけ、出典（sources）と確認日をつける。
 * 公式に書かれていないことは toConfirm に「公式に記載なし」などの理由つきで残す。推測で埋めない。
 * 「準備中」は書かない。「一番安い」「No.1」など根拠のない言い切りは書かない（公式が出典つきで示すものは、出典の名前と時点を添える）。
 */
export interface ServiceFactSource {
  id: string;
  /** 例：「Airペイ 料金（公式）」 */
  label: string;
  url: string;
  /** YYYY-MM-DD */
  checkedDate: string;
}

export interface ServiceFactRow {
  /** 項目の名前（例：「決済手数料」「契約期間」） */
  label: string;
  /** 確かめた中身（例：「3.24%（主なカード）」） */
  value: string;
  /** 根拠の出典（sources の id。1つ以上） */
  sourceIds: string[];
}

export interface ServiceFactGroup {
  /** まとまりの名前（例：「料金・手数料」「契約・解約」「始め方」「使える条件」「しくみ・仕様」「制度・決まり」） */
  title: string;
  rows: ServiceFactRow[];
}

export interface ServiceFacts {
  /** この項目の結論（1行） */
  conclusion: string;
  /** 確かめた事実のまとまり（2〜6） */
  groups: ServiceFactGroup[];
  /** 補足（表にしにくい、確かめた事実の文。出典つき） */
  notes?: { text: string; sourceIds: string[] }[];
  /** 公式に書かれていない・お店ごとに違うので、商談の前に確かめること（理由つき） */
  toConfirm: string[];
  sources: ServiceFactSource[];
}
