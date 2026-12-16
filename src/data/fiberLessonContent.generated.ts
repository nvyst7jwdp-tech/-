// 自動生成。元データは training-redesign/content/hikari/ の JSON と _talk.md。
// 手で編集せず、convert_hikari.py を再実行してください。
import type { Block, ChapterKind, PracticeCheckItem, Source } from "./trainingLessonTypes";
import type { TrainingQuizQuestion } from "./trainingTypes";

export type FiberTalkFaq = { question: string; counterTalk: string };
export type FiberTalkFit = { recommendedFor: string[]; notRecommendedFor: string[] };

export type FiberLessonPack = {
  productName: string;
  chapters: Partial<Record<ChapterKind, Block[]>>;
  sources: Source[];
  checklist: PracticeCheckItem[];
  quizzes: TrainingQuizQuestion[];
  fit: FiberTalkFit;
  faqs: FiberTalkFaq[];
};

export const FIBER_LESSONS: Record<string, FiberLessonPack> = 
{
  "prod-4-4": {
    "productName": "BBIQ",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "BBIQは九電グループQTnetの光インターネット（九州7県、公式表記で50万回線超）です。プロバイダー料金込み。公式の料金カードに出ている金額の多くは、キャンペーンや継続割引を重ねた後の表示です。ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）です。ホーム6ギガの通常料金は7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）です。マンションは加入戸数によって変動し、6ギガは5,280〜7,150円、10ギガは5,500〜7,370円（13か月目以降）です。つづけて割と九電グループまとめてあんしん割は条件付きの割引です。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかります。出典は料金ページ、キャンペーンページ、重要事項説明書（2026/12/5確認）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "speed",
                "label": "コース",
                "align": "left"
              },
              {
                "key": "area",
                "label": "提供エリア",
                "align": "left"
              },
              {
                "key": "displayed_early",
                "label": "公式の割引適用後表示（2〜12カ月目）",
                "align": "right"
              },
              {
                "key": "displayed_13",
                "label": "公式の割引適用後表示（13カ月目以降）",
                "align": "right"
              },
              {
                "key": "base",
                "label": "通常料金（13か月目以降）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "ホームタイプ（プロバイダー料金込み。下記の表示額はキャンペーン・ギガスタート割・つづけて割・まとめてあんしん割などを重ねた後の公式表示）",
                "rows": [
                  {
                    "cells": {
                      "speed": "1ギガ",
                      "area": "九州全県",
                      "displayed_early": {
                        "amountYen": 2970,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式注記※1,2,3（月額料金割引キャンペーン1,100＋ギガスタート割1,430＋つづけて割550＋まとめてあんしん割最大330）適用後。Web・電話申込限定、2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式注記※3（つづけて割550＋まとめてあんしん割最大330）適用後。対応表でも『13カ月目以降5,500円（つづけて割等の割引適用後）』と記載"
                      },
                      "base": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金6,380円（13か月目以降）。プロバイダ料込み。出典：キャンペーンページと重要事項説明書（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-recommend-start",
                          "s-bbiq-jyuyoujikou"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "speed": "6ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": {
                        "amountYen": 3740,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※1,2,3）。2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 6270,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※3：つづけて割550円＋九電グループまとめてあんしん割最大330円の条件付き割引を適用した後）。通常料金は7,150円（13か月目以降）。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。"
                      },
                      "base": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金7,150円（13か月目以降）。プロバイダ料込み。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：料金ページ（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "speed": "10ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": {
                        "amountYen": 3960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※1,2,3）。2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 6490,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※3：つづけて割550円＋九電グループまとめてあんしん割最大330円の条件付き割引を適用した後）。通常料金は7,370円（13か月目以降）。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。"
                      },
                      "base": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金7,370円（13か月目以降）。プロバイダ料込み。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：料金ページ（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "マンションタイプ（同一建物内の加入戸数に応じて変動。公式は範囲表示）",
                "rows": [
                  {
                    "cells": {
                      "speed": "1ギガ",
                      "area": "九州全県",
                      "displayed_early": "2,200〜4,070円/月（公式の割引適用後・範囲。棟内LAN方式は2〜12カ月目1,980〜3,080円/月）",
                      "displayed_13": "4,400〜6,270円/月（公式の割引適用後・範囲。棟内LAN方式は13カ月目以降4,180〜5,280円/月）",
                      "base": "4,510〜6,380円"
                    }
                  },
                  {
                    "cells": {
                      "speed": "6ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": "2,970〜4,840円/月（公式の割引適用後・範囲）",
                      "displayed_13": "5,170〜7,040円/月（公式の割引適用後・範囲）",
                      "base": "5,280〜7,150円"
                    }
                  },
                  {
                    "cells": {
                      "speed": "10ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": "3,190〜5,060円/月（公式の割引適用後・範囲）",
                      "displayed_13": "5,390〜7,260円/月（公式の割引適用後・範囲）",
                      "base": "5,500〜7,370円"
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。公式表示の2〜12カ月目は『Web・電話申込限定料金』（2027/1/28まで）で、月額料金割引キャンペーンが含まれる。ぐるポ経由がこの表示の対象かは『公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）』（りくさん回答・2026/12/5）。",
              "開通月0円/月は、キャンペーン表示のカードに載っている。キャンペーンなしでも開通月が0円かは公式で確認。",
              "法人向け（プラスタイプ・オフィスタイプ）は別プランで、本表・キャンペーンの対象外。",
              "つづけて割はホームタイプ・プラスタイプ対象、36カ月自動更新、更新期間外の解約は前月プランの1カ月分の基本料相当。24カ月以内の解約は期間内解約料、全撤去は11,000円。",
              "通常料金（13か月目以降、プロバイダ料込み）：ホーム1ギガ6,380円、ホーム6ギガ7,150円、ホーム10ギガ7,370円。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動。ダイレクト方式は1戸料金）。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：https://www.bbiq.jp/hikari/internet/price/ 、https://www.bbiq.jp/hikari/recommend/start/ 、https://www.bbiq.jp/hikari/recommend/tsuzuketewari/ および https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf（2026/12/5確認）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は事務手数料880円＋標準工事費43,560円（分割）です。工事費割引後は、公式の分割額と同じ金額を月額から割り引く、という公式の仕組みで説明します。『実質無料』とは書きません。ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）です（キャンペーンページ・重要事項説明書、2026/12/5確認）。月額のキャンペーン適用後の公式表示（2〜12カ月目2,970円、13カ月目以降5,500円）は、通常料金とは分けて載せています。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "標準工事費（分割払い）",
              "normal": {
                "amountYen": 43560,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "分割：1,815円×24回。つづけて割加入時は1,210円×36回。支払い回数は途中変更不可。途中解約は残額一括。棟内LAN方式は標準工事費の請求なし"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】標準工事費相当割：月額料金から標準工事費の分割払い相当額を割引（公式）。24回払いなら1,815円/月、つづけて割加入の36回払いなら1,210円/月を、同じ月の月額から割り引く計算。割引期間中の解約月は割引しない（公式）。『実質無料』とは書かない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】標準工事費相当割",
                "kind": "monthly_discount",
                "period": "公式に終了日の個別記載なし（料金ページに現行の割引として掲載、2026/12/5確認）",
                "timing": "月額料金から標準工事費分割払い相当額を割引",
                "conditions": [
                  "対象外：(1)工事の態様により標準工事費（分割）が発生しない、または減額される場合 (2)過去6カ月以内のBBIQ利用（同一世帯別名義を含む）",
                  "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
                ]
              }
            },
            {
              "item": "土日祝の割増工事費",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "一括。標準外の追加工事費も一括"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "標準工事費相当割の対象は標準工事費（分割）。割増は対象外として扱う（公式の対象外説明に『発生しない・減額』はあっても割増を含める記載はない）。確信が持てない場合は公式で確認"
              }
            },
            {
              "item": "ホーム1ギガの月額（2〜12カ月目）",
              "normal": {
                "amountYen": 6380,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-jyuyoujikou",
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-15",
                "note": "割引前の月額（定額利用料）。2〜12カ月目も同じ6,380円で、ここから月額料金割引キャンペーン1,100円・ギガスタート割1,430円・つづけて割550円・まとめてあんしん割330円を引くと2,970円（重要事項説明書・料金ページ）"
              },
              "afterCampaign": {
                "text": "公式のWeb・電話手続き限定表示は2,970円/月。内訳は公式注記：月額料金割引キャンペーン1,100円＋ギガスタート割1,430円＋つづけて割550円＋九電グループまとめてあんしん割最大330円。ホーム1ギガの通常料金は6,380円（13か月目以降）。ぐるポ経由がこの表示の対象かは公式で確認。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】月額料金割引キャンペーン（1,100円/月×11カ月）",
                "kind": "monthly_discount",
                "period": "2026年10月30日〜2027年1月28日",
                "timing": "開通月の翌月から11カ月間、月額1,100円割引",
                "conditions": [
                  "過去6カ月以内の利用実績がある場合は対象外（同一世帯別名義を含む）。過去の利用状況により対象外となる場合あり",
                  "プラスタイプ、オフィスタイプ、一括契約プラン、メールプランは対象外",
                  "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
                ]
              }
            },
            {
              "item": "ホーム1ギガの通常料金（13か月目以降）",
              "normal": {
                "amountYen": 6380,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "通常料金6,380円（13か月目以降）。プロバイダ料込み。出典：キャンペーンページと重要事項説明書（2026/12/5確認）",
                "sourceIds": [
                  "s-bbiq-recommend-start",
                  "s-bbiq-jyuyoujikou"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "13カ月目以降の公式の割引適用後表示は5,500円/月（つづけて割等。料金ページ、2026/12/5）。通常料金6,380円（13か月目以降）とは分けて記載。",
                "status": "confirmed"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "【2年間の月額の合計の目安：ホーム1ギガ】公式の割引適用後の表示（開通月0円、2〜12カ月目2,970円、13カ月目以降5,500円）を足すと、2,970円×11カ月＋5,500円×12カ月＝98,670円（税込）。2,970円には公式サイト・電話申込限定の月額料金割引キャンペーン1,100円が入っているため、それが使えない場合は（2,970円＋1,100円）×11カ月＋5,500円×12カ月＝110,770円。事務手数料880円、オプション、工事費の分割（同額を割引）は入れていない。お客さまの今の回線の2年分と並べて比べる。"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。九電グループの電気とまとめる割引に加えて、スマホとのセット割（auスマートバリュー、BBIQ×QTモバイル セット割）もあります。auは「ネット＋電話」が条件なので、BBIQ光電話の契約も必要です。UQ mobileの自宅セット割もBBIQが対象で、トクトクプラン2などは1,100円/月の割引です（UQ公式・税込、こちらも「ネット＋電話」が条件）。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "九電グループまとめてあんしん割",
            "targetMobiles": [],
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-bbiq-price"
              ],
              "checkedDate": "2026-12-05",
              "note": "ホームタイプは最大330円/月、マンションタイプは110円/月（公式）。別途申し込みが必要"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "九州電力の電気契約者とBBIQの契約者が同一姓・同一住所",
              "申し込みに九州電力の『お客さま番号』が必要",
              "一部のBBIQ提供タイプおよび電気料金プランは対象外。詳細は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-au-smartvalue"
              ],
              "checkedDate": "2026-12-15",
              "note": "auの今のプラン（auバリューリンクプランなど）で1,100円/月。U18バリュープランは550円/月。受付を終えたプランは額が違う（au公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "au公式の対象回線一覧にBBIQが載っている（2026/12/7確認）",
              "「ネット＋電話」のセットが条件。BBIQ光電話の契約も必要",
              "auの月額料金からの割引。ネット1回線につき、au回線は最大10回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQ mobile 自宅セット割（インターネットコース）",
            "targetMobiles": [
              "UQ mobile：トクトクプラン2・トクトクプラン・ミニミニプラン・くりこしプラン +5G（S／M／L）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "UQ公式：トクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。申し込み翌月から割引"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ公式の対象サービス一覧にBBIQが載っている（2026/12/15確認）",
              "BBIQの「ネット＋電話」のセットが条件。BBIQ光電話の契約も必要",
              "申し込みが必要。BBIQの場合はMy UQ mobileでは申し込めず、au Style／auショップ・UQスポット・電話で手続き（UQ公式）",
              "UQ mobileの月額料金からの割引。au回線は割引の対象外"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "BBIQ×QTモバイル セット割",
            "targetMobiles": [
              "QTモバイル（九電グループのスマホ）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-bbiq-hikari",
                "s-qtmobile"
              ],
              "checkedDate": "2026-12-07",
              "note": "最大220円/月。例：データ＋通話10GBは通常1,980円、九州電力を利用で1,870円、九州電力とBBIQを利用で1,650円（QTモバイル公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "セット割の申込は不要（QTモバイル公式）",
              "QTモバイルの月額料金からの割引"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "BBIQつづけて割（ホーム550円/月・36カ月自動更新）とギガスタート割（ホーム1,430円・マンション1,100円×11カ月）はセット割ではなく、回線側の継続割引・初年度割引です。基本料そのものではないため、全プラン表では『割引適用後の公式表示』として分けてあります。"
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。直販公式のお客さま手順と、ぐるポ内の手順を分けます。取次向けの詳細は「BBIQ（T）取次」も参照。社内手順は社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "Webでエリアチェック",
            "手続き（Web／電話）。ぐるポ取次の場合、どの窓口扱いになるかは公式で確認／社内確認",
            "『登録内容のお知らせ』の郵送。受領日から8日以内の文書申し出で撤回・解除可（工事費等は負担、公式）",
            "賃貸は引き込みの許可（一部の方のみ調査・許諾交渉）",
            "工事日の調整",
            "開通工事（立会い・公式の例で約2時間）",
            "他社からの乗りかえ時は、利用開始日に合わせてお客さま自身で現契約の解約手続き（公式FAQ）。NTTフレッツの転用・事業者変更の案内は公式で見当たらず、扱いは公式で確認"
          ],
          "title": "公式の開通までの流れ（お客さま側）"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "月額料金割引キャンペーンと標準工事費相当割は、公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字はBBIQ公式（2026/12/3対応表および2026/12/5再確認）に根拠があるものだけです。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "BBIQ 公式トップ（確認日 2026-12-03） https://www.bbiq.jp/",
            "BBIQ 料金・初期費用 公式（確認日 2026-12-05） https://www.bbiq.jp/hikari/internet/price/",
            "BBIQ 開通までの流れ 公式（確認日 2026-12-03） https://www.bbiq.jp/hikari/start/",
            "BBIQ 販売パートナー（取次の参考）（確認日 2026-12-03） https://www.bbiq.jp/businesspartner/",
            "BBIQ キャンペーンページ（通常料金の記載）（確認日 2026-12-05） https://www.bbiq.jp/hikari/recommend/start/",
            "BBIQ つづけて割 公式（確認日 2026-12-05） https://www.bbiq.jp/hikari/recommend/tsuzuketewari/",
            "BBIQ 重要事項説明書PDF（通常料金の記載）（確認日 2026-12-05） https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：マンション1ギガの加入戸数ごとの通常料金／ぐるポ経由が月額割引・工事費相当割の対象か／取次での手続き窓口の扱い／他社からの乗りかえが転用・事業者変更に当たるか。ホーム1ギガの通常料金は6,380円、ホーム6ギガは7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動）で確認済み（2026/12/5）。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "九州7県にあるお店",
            "プロバイダ料金込みで、請求をひとつにまとめたいお店",
            "新しくお店を開く、または引っ越して、これから回線を引くお店",
            "スマホがauかQTモバイルで、スマホ代もいっしょに下げたいお店（auはBBIQ光電話の契約も必要）"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "九州の外にあるお店",
            "賃貸で、回線を引き込む許可がもらえないお店",
            "6ギガ・10ギガを希望するが、対象の地域（福岡・長崎・宮崎・熊本県御船町の一部）の外にあるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「お店の建物は、持ちものですか、賃貸ですか。」",
            "「回線やプロバイダの請求は、ひとつにまとまっていますか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「BBIQは、九電グループのQTnetの光インターネットで、九州7県が対象です。プロバイダー料金込みの料金になっています。」"
        },
        {
          "type": "talk",
          "body": "「賃貸のお店だと、回線を引き込むのに許可がいることがあります。建物のことはご存じですか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "BBIQは九州7県が対象の地域の回線。九州の外では使えないので、まずエリアを確かめる。",
            "コース：1ギガ（九州全県）／6ギガ・10ギガ（福岡・長崎・宮崎・熊本県御船町の一部）。プロバイダー料金込み。",
            "【通常】1ギガ 13カ月目以降5,500円/月（つづけて割などの割引適用後）。",
            "ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）。ホーム6ギガの通常料金は7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動。ダイレクト方式は1戸料金）。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：https://www.bbiq.jp/hikari/internet/price/ 、https://www.bbiq.jp/hikari/recommend/start/ 、https://www.bbiq.jp/hikari/recommend/tsuzuketewari/ および https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf（2026/12/5）。公式の5,500円（13カ月目以降）はつづけて割などの適用後であり、通常料金ではない。",
            "セット割：あり（リサーチ資料）。九電グループまとめてあんしん割（ホーム最大330円/月）で、九電グループの電気とセットにする割引。スマホとのセット割もあり：auスマートバリュー（BBIQ光電話の契約も必要）、BBIQ×QTモバイル セット割（最大220円/月）、UQ mobile 自宅セット割（トクトクプラン2などで1,100円/月、ネット＋電話が条件。UQ公式）。",
            "ほかの回線と比べて「速い」「安い」とは言わない。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で困っていない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「開通工事は立ち会いで、約2時間です。お店の休みの日に合わせられるか、一緒に確かめてみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「解約のときの費用が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「つづけて割は36カ月の自動更新で、更新期間以外に解約すると1カ月分の基本料相当がかかります。24カ月内の解約は期間内解約料、全部の撤去は11,000円です。先にお伝えしておきますね。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①Webでエリアチェック②手続き（Web／電話）③「登録内容のお知らせ」が郵送④賃貸は引き込み許可⑤工事日調整⑥開通工事（立ち会い・約2時間）。",
            "標準工事費43,560円（分割）、事務手数料880円。",
            "【キャンペーン・2026/12/3】2027/1/28まで月額1,100円割引（11カ月）。公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）。",
            "【キャンペーン・2026/12/3】標準工事費相当割（6カ月内の再契約などは対象外）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-bbiq-top",
        "label": "BBIQ 公式トップ",
        "url": "https://www.bbiq.jp/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-price",
        "label": "BBIQ 料金・初期費用 公式",
        "url": "https://www.bbiq.jp/hikari/internet/price/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-start",
        "label": "BBIQ 開通までの流れ 公式",
        "url": "https://www.bbiq.jp/hikari/start/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-partner",
        "label": "BBIQ 販売パートナー（取次の参考）",
        "url": "https://www.bbiq.jp/businesspartner/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-recommend-start",
        "label": "BBIQ キャンペーンページ（通常料金の記載）",
        "url": "https://www.bbiq.jp/hikari/recommend/start/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-jyuyoujikou",
        "label": "BBIQ 重要事項説明書PDF（通常料金の記載）",
        "url": "https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-tsuzuketewari",
        "label": "BBIQ つづけて割 公式",
        "url": "https://www.bbiq.jp/hikari/recommend/tsuzuketewari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-au-smartvalue",
        "label": "auスマートバリュー 公式（対象回線にBBIQ）",
        "url": "https://www.au.com/mobile/charge/charge-discount/smartvalue/",
        "checkedDate": "2026-12-07"
      },
      {
        "id": "s-bbiq-hikari",
        "label": "BBIQ 光インターネット 公式（キャンペーン・割引の一覧）",
        "url": "https://www.bbiq.jp/hikari/",
        "checkedDate": "2026-12-07"
      },
      {
        "id": "s-qtmobile",
        "label": "QTモバイル 公式（BBIQセット割の料金表）",
        "url": "https://mobile.bbiq.jp/promo00/",
        "checkedDate": "2026-12-07"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店が九州7県にあるか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "お店の建物が賃貸か持ちものか聞いた",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-4",
        "label": "コース（1ギガ／6ギガ・10ギガ）の対象地域を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "標準工事費43,560円（分割）と事務手数料880円を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "つづけて割の自動更新、更新期間以外の解約、撤去の費用を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "月額割引の対象経路（公式サイト・自社窓口。ぐるポ経由は公式で確認）を言える",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-4-q1",
        "aspect": "問1",
        "question": "BBIQの提供エリアはどこですか。",
        "choices": [
          "全国",
          "九州7県",
          "近畿2府4県",
          "中部5県"
        ],
        "answerIndex": 1,
        "explanation": "BBIQは九州7県が対象です。6ギガ・10ギガは福岡・長崎・宮崎・熊本県御船町の一部です。"
      },
      {
        "id": "prod-4-4-q2",
        "aspect": "問2",
        "question": "賃貸のお店で、手続きの途中に必要になることがあるのはどれですか。",
        "choices": [
          "回線の引き込み許可",
          "転用承諾番号",
          "スマホの乗り換え",
          "何もいらない"
        ],
        "answerIndex": 0,
        "explanation": "流れの中に「賃貸は引き込み許可」があります。開通工事は立ち会いで約2時間です。"
      },
      {
        "id": "prod-4-4-q3",
        "aspect": "問3",
        "question": "BBIQの月額割引キャンペーンについて、正しく伝えるのはどれですか。",
        "choices": [
          "どの窓口から手続きしても対象",
          "公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）",
          "期限はない",
          "法人は対象外"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】2027/1/28まで月額1,100円割引（11カ月）。対象は「公式サイト・自社窓口からの手続き」（ぐるポ経由は公式で確認）です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "九州7県にあるお店",
        "プロバイダ料金込みで、請求をひとつにまとめたいお店",
        "新しくお店を開く、または引っ越して、これから回線を引くお店",
        "スマホがauかQTモバイルで、スマホ代もいっしょに下げたいお店（auはBBIQ光電話の契約も必要）"
      ],
      "notRecommendedFor": [
        "九州の外にあるお店",
        "賃貸で、回線を引き込む許可がもらえないお店",
        "6ギガ・10ギガを希望するが、対象の地域（福岡・長崎・宮崎・熊本県御船町の一部）の外にあるお店"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で困っていない」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「工事が心配」",
        "counterTalk": "「開通工事は立ち会いで、約2時間です。お店の休みの日に合わせられるか、一緒に確かめてみませんか。」"
      },
      {
        "question": "「解約のときの費用が心配」",
        "counterTalk": "「つづけて割は36カ月の自動更新で、更新期間以外に解約すると1カ月分の基本料相当がかかります。24カ月内の解約は期間内解約料、全部の撤去は11,000円です。先にお伝えしておきますね。」"
      }
    ]
  },
  "prod-4-6": {
    "productName": "BBIQ（T）取次",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "BBIQは九電グループQTnetの光インターネット（九州7県、公式表記で50万回線超）です。プロバイダー料金込み。公式の料金カードに出ている金額の多くは、キャンペーンや継続割引を重ねた後の表示です。ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）です。ホーム6ギガの通常料金は7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）です。マンションは加入戸数によって変動し、6ギガは5,280〜7,150円、10ギガは5,500〜7,370円（13か月目以降）です。つづけて割と九電グループまとめてあんしん割は条件付きの割引です。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかります。出典は料金ページ、キャンペーンページ、重要事項説明書（2026/12/5確認）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "speed",
                "label": "コース",
                "align": "left"
              },
              {
                "key": "area",
                "label": "提供エリア",
                "align": "left"
              },
              {
                "key": "displayed_early",
                "label": "公式の割引適用後表示（2〜12カ月目）",
                "align": "right"
              },
              {
                "key": "displayed_13",
                "label": "公式の割引適用後表示（13カ月目以降）",
                "align": "right"
              },
              {
                "key": "base",
                "label": "通常料金（13か月目以降）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "ホームタイプ（プロバイダー料金込み。下記の表示額はキャンペーン・ギガスタート割・つづけて割・まとめてあんしん割などを重ねた後の公式表示）",
                "rows": [
                  {
                    "cells": {
                      "speed": "1ギガ",
                      "area": "九州全県",
                      "displayed_early": {
                        "amountYen": 2970,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式注記※1,2,3（月額料金割引キャンペーン1,100＋ギガスタート割1,430＋つづけて割550＋まとめてあんしん割最大330）適用後。Web・電話申込限定、2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式注記※3（つづけて割550＋まとめてあんしん割最大330）適用後。対応表でも『13カ月目以降5,500円（つづけて割等の割引適用後）』と記載"
                      },
                      "base": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金6,380円（13か月目以降）。プロバイダ料込み。出典：キャンペーンページと重要事項説明書（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-recommend-start",
                          "s-bbiq-jyuyoujikou"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "speed": "6ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": {
                        "amountYen": 3740,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※1,2,3）。2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 6270,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※3：つづけて割550円＋九電グループまとめてあんしん割最大330円の条件付き割引を適用した後）。通常料金は7,150円（13か月目以降）。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。"
                      },
                      "base": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金7,150円（13か月目以降）。プロバイダ料込み。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：料金ページ（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "speed": "10ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": {
                        "amountYen": 3960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※1,2,3）。2027/1/28まで"
                      },
                      "displayed_13": {
                        "amountYen": 6490,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式の割引適用後表示（注記※3：つづけて割550円＋九電グループまとめてあんしん割最大330円の条件付き割引を適用した後）。通常料金は7,370円（13か月目以降）。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。"
                      },
                      "base": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通常料金7,370円（13か月目以降）。プロバイダ料込み。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：料金ページ（2026/12/5確認）",
                        "sourceIds": [
                          "s-bbiq-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "マンションタイプ（同一建物内の加入戸数に応じて変動。公式は範囲表示）",
                "rows": [
                  {
                    "cells": {
                      "speed": "1ギガ",
                      "area": "九州全県",
                      "displayed_early": "2,200〜4,070円/月（公式の割引適用後・範囲。棟内LAN方式は2〜12カ月目1,980〜3,080円/月）",
                      "displayed_13": "4,400〜6,270円/月（公式の割引適用後・範囲。棟内LAN方式は13カ月目以降4,180〜5,280円/月）",
                      "base": "4,510〜6,380円"
                    }
                  },
                  {
                    "cells": {
                      "speed": "6ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": "2,970〜4,840円/月（公式の割引適用後・範囲）",
                      "displayed_13": "5,170〜7,040円/月（公式の割引適用後・範囲）",
                      "base": "5,280〜7,150円"
                    }
                  },
                  {
                    "cells": {
                      "speed": "10ギガ",
                      "area": "福岡・長崎・宮崎・熊本県御船町の一部",
                      "displayed_early": "3,190〜5,060円/月（公式の割引適用後・範囲）",
                      "displayed_13": "5,390〜7,260円/月（公式の割引適用後・範囲）",
                      "base": "5,500〜7,370円"
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。公式表示の2〜12カ月目は『Web・電話申込限定料金』（2027/1/28まで）で、月額料金割引キャンペーンが含まれる。ぐるポ経由がこの表示の対象かは『公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）』（りくさん回答・2026/12/5）。",
              "開通月0円/月は、キャンペーン表示のカードに載っている。キャンペーンなしでも開通月が0円かは公式で確認。",
              "法人向け（プラスタイプ・オフィスタイプ）は別プランで、本表・キャンペーンの対象外。",
              "つづけて割はホームタイプ・プラスタイプ対象、36カ月自動更新、更新期間外の解約は前月プランの1カ月分の基本料相当。24カ月以内の解約は期間内解約料、全撤去は11,000円。",
              "通常料金（13か月目以降、プロバイダ料込み）：ホーム1ギガ6,380円、ホーム6ギガ7,150円、ホーム10ギガ7,370円。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動。ダイレクト方式は1戸料金）。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：https://www.bbiq.jp/hikari/internet/price/ 、https://www.bbiq.jp/hikari/recommend/start/ 、https://www.bbiq.jp/hikari/recommend/tsuzuketewari/ および https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf（2026/12/5確認）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は事務手数料880円＋標準工事費43,560円（分割）です。工事費割引後は、公式の分割額と同じ金額を月額から割り引く、という公式の仕組みで説明します。『実質無料』とは書きません。ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）です（キャンペーンページ・重要事項説明書、2026/12/5確認）。月額のキャンペーン適用後の公式表示（2〜12カ月目2,970円、13カ月目以降5,500円）は、通常料金とは分けて載せています。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "標準工事費（分割払い）",
              "normal": {
                "amountYen": 43560,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "分割：1,815円×24回。つづけて割加入時は1,210円×36回。支払い回数は途中変更不可。途中解約は残額一括。棟内LAN方式は標準工事費の請求なし"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】標準工事費相当割：月額料金から標準工事費の分割払い相当額を割引（公式）。24回払いなら1,815円/月、つづけて割加入の36回払いなら1,210円/月を、同じ月の月額から割り引く計算。割引期間中の解約月は割引しない（公式）。『実質無料』とは書かない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】標準工事費相当割",
                "kind": "monthly_discount",
                "period": "公式に終了日の個別記載なし（料金ページに現行の割引として掲載、2026/12/5確認）",
                "timing": "月額料金から標準工事費分割払い相当額を割引",
                "conditions": [
                  "対象外：(1)工事の態様により標準工事費（分割）が発生しない、または減額される場合 (2)過去6カ月以内のBBIQ利用（同一世帯別名義を含む）",
                  "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
                ]
              }
            },
            {
              "item": "土日祝の割増工事費",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "一括。標準外の追加工事費も一括"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-05",
                "note": "標準工事費相当割の対象は標準工事費（分割）。割増は対象外として扱う（公式の対象外説明に『発生しない・減額』はあっても割増を含める記載はない）。確信が持てない場合は公式で確認"
              }
            },
            {
              "item": "ホーム1ギガの月額（2〜12カ月目）",
              "normal": {
                "amountYen": 6380,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "sourceIds": [
                  "s-bbiq-jyuyoujikou",
                  "s-bbiq-price"
                ],
                "checkedDate": "2026-12-15",
                "note": "割引前の月額（定額利用料）。2〜12カ月目も同じ6,380円で、ここから月額料金割引キャンペーン1,100円・ギガスタート割1,430円・つづけて割550円・まとめてあんしん割330円を引くと2,970円（重要事項説明書・料金ページ）"
              },
              "afterCampaign": {
                "text": "公式のWeb・電話手続き限定表示は2,970円/月。内訳は公式注記：月額料金割引キャンペーン1,100円＋ギガスタート割1,430円＋つづけて割550円＋九電グループまとめてあんしん割最大330円。ホーム1ギガの通常料金は6,380円（13か月目以降）。ぐるポ経由がこの表示の対象かは公式で確認。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】月額料金割引キャンペーン（1,100円/月×11カ月）",
                "kind": "monthly_discount",
                "period": "2026年10月30日〜2027年1月28日",
                "timing": "開通月の翌月から11カ月間、月額1,100円割引",
                "conditions": [
                  "過去6カ月以内の利用実績がある場合は対象外（同一世帯別名義を含む）。過去の利用状況により対象外となる場合あり",
                  "プラスタイプ、オフィスタイプ、一括契約プラン、メールプランは対象外",
                  "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
                ]
              }
            },
            {
              "item": "ホーム1ギガの通常料金（13か月目以降）",
              "normal": {
                "amountYen": 6380,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "通常料金6,380円（13か月目以降）。プロバイダ料込み。出典：キャンペーンページと重要事項説明書（2026/12/5確認）",
                "sourceIds": [
                  "s-bbiq-recommend-start",
                  "s-bbiq-jyuyoujikou"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "13カ月目以降の公式の割引適用後表示は5,500円/月（つづけて割等。料金ページ、2026/12/5）。通常料金6,380円（13か月目以降）とは分けて記載。",
                "status": "confirmed"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "【2年間の月額の合計の目安：ホーム1ギガ】公式の割引適用後の表示（開通月0円、2〜12カ月目2,970円、13カ月目以降5,500円）を足すと、2,970円×11カ月＋5,500円×12カ月＝98,670円（税込）。2,970円には公式サイト・電話申込限定の月額料金割引キャンペーン1,100円が入っているため、それが使えない場合は（2,970円＋1,100円）×11カ月＋5,500円×12カ月＝110,770円。事務手数料880円、オプション、工事費の分割（同額を割引）は入れていない。お客さまの今の回線の2年分と並べて比べる。"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "公式サイト・自社窓口（BBIQ公式サイトまたはQTnetお客さまセンター）からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）。公式条件文に取次・販売パートナー経由は含まれていない。"
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。九電グループの電気とまとめる割引に加えて、スマホとのセット割（auスマートバリュー、BBIQ×QTモバイル セット割）もあります。auは「ネット＋電話」が条件なので、BBIQ光電話の契約も必要です。UQ mobileの自宅セット割もBBIQが対象で、トクトクプラン2などは1,100円/月の割引です（UQ公式・税込、こちらも「ネット＋電話」が条件）。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "九電グループまとめてあんしん割",
            "targetMobiles": [],
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-bbiq-price"
              ],
              "checkedDate": "2026-12-05",
              "note": "ホームタイプは最大330円/月、マンションタイプは110円/月（公式）。別途申し込みが必要"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "九州電力の電気契約者とBBIQの契約者が同一姓・同一住所",
              "申し込みに九州電力の『お客さま番号』が必要",
              "一部のBBIQ提供タイプおよび電気料金プランは対象外。詳細は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-au-smartvalue"
              ],
              "checkedDate": "2026-12-15",
              "note": "auの今のプラン（auバリューリンクプランなど）で1,100円/月。U18バリュープランは550円/月。受付を終えたプランは額が違う（au公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "au公式の対象回線一覧にBBIQが載っている（2026/12/7確認）",
              "「ネット＋電話」のセットが条件。BBIQ光電話の契約も必要",
              "auの月額料金からの割引。ネット1回線につき、au回線は最大10回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQ mobile 自宅セット割（インターネットコース）",
            "targetMobiles": [
              "UQ mobile：トクトクプラン2・トクトクプラン・ミニミニプラン・くりこしプラン +5G（S／M／L）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "UQ公式：トクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。申し込み翌月から割引"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ公式の対象サービス一覧にBBIQが載っている（2026/12/15確認）",
              "BBIQの「ネット＋電話」のセットが条件。BBIQ光電話の契約も必要",
              "申し込みが必要。BBIQの場合はMy UQ mobileでは申し込めず、au Style／auショップ・UQスポット・電話で手続き（UQ公式）",
              "UQ mobileの月額料金からの割引。au回線は割引の対象外"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "BBIQ×QTモバイル セット割",
            "targetMobiles": [
              "QTモバイル（九電グループのスマホ）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-bbiq-hikari",
                "s-qtmobile"
              ],
              "checkedDate": "2026-12-07",
              "note": "最大220円/月。例：データ＋通話10GBは通常1,980円、九州電力を利用で1,870円、九州電力とBBIQを利用で1,650円（QTモバイル公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "セット割の申込は不要（QTモバイル公式）",
              "QTモバイルの月額料金からの割引"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "BBIQつづけて割（ホーム550円/月・36カ月自動更新）とギガスタート割（ホーム1,430円・マンション1,100円×11カ月）はセット割ではなく、回線側の継続割引・初年度割引です。基本料そのものではないため、全プラン表では『割引適用後の公式表示』として分けてあります。"
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です（りくさん回答・2026/12/5）。サービス内容・料金の出典は直販と同じ公式ページです。違いは手続きの経路（販売パートナー＝取次）です。"
        },
        {
          "type": "bullets",
          "items": [
            "登録・審査 約1週間 → NDA・パートナー契約 約2週間 → 初期研修・営業開始 → 開通翌月に販売手数料（公式）",
            "個人事業主は登録不可（公式）",
            "手数料の金額・支払いサイクルは公式に記載なし（問い合わせ＝公式で確認）",
            "ぐるポ社内の起票・連携手順は社内確認"
          ],
          "title": "公式の販売パートナー制度（取次の参考。ぐるポ固有の契約条件ではない）"
        },
        {
          "type": "bullets",
          "items": [
            "Webでエリアチェック",
            "手続き（Web／電話）。ぐるポ取次の場合、どの窓口扱いになるかは公式で確認／社内確認",
            "『登録内容のお知らせ』の郵送。受領日から8日以内の文書申し出で撤回・解除可（工事費等は負担、公式）",
            "賃貸は引き込みの許可（一部の方のみ調査・許諾交渉）",
            "工事日の調整",
            "開通工事（立会い・公式の例で約2時間）",
            "他社からの乗りかえ時は、利用開始日に合わせてお客さま自身で現契約の解約手続き（公式FAQ）。NTTフレッツの転用・事業者変更の案内は公式で見当たらず、扱いは公式で確認"
          ],
          "title": "公式の開通までの流れ（お客さま側）"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "月額料金割引キャンペーンと標準工事費相当割は、公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字はBBIQ公式（2026/12/3対応表および2026/12/5再確認）に根拠があるものだけです。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "BBIQ 公式トップ（確認日 2026-12-03） https://www.bbiq.jp/",
            "BBIQ 料金・初期費用 公式（確認日 2026-12-05） https://www.bbiq.jp/hikari/internet/price/",
            "BBIQ 開通までの流れ 公式（確認日 2026-12-03） https://www.bbiq.jp/hikari/start/",
            "BBIQ 販売パートナー（取次の参考）（確認日 2026-12-03） https://www.bbiq.jp/businesspartner/",
            "BBIQ キャンペーンページ（通常料金の記載）（確認日 2026-12-05） https://www.bbiq.jp/hikari/recommend/start/",
            "BBIQ つづけて割 公式（確認日 2026-12-05） https://www.bbiq.jp/hikari/recommend/tsuzuketewari/",
            "BBIQ 重要事項説明書PDF（通常料金の記載）（確認日 2026-12-05） https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：マンション1ギガの加入戸数ごとの通常料金／ぐるポ経由が月額割引・工事費相当割の対象か／取次での手続き窓口の扱い／他社からの乗りかえが転用・事業者変更に当たるか。ホーム1ギガの通常料金は6,380円、ホーム6ギガは7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動）で確認済み（2026/12/5）。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "九州7県にあるお店",
            "プロバイダ料金込みで、請求をひとつにまとめたいお店",
            "訪問や電話で話を聞いて、あとで手続きを考えたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "九州の外にあるお店",
            "賃貸で、回線を引き込む許可がもらえないお店",
            "6ギガ・10ギガを希望するが、対象の地域（福岡・長崎・宮崎・熊本県御船町の一部）の外にあるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「お店の建物は、持ちものですか、賃貸ですか。」",
            "「手続きの窓口は、どこがご希望ですか。」（ぐるポ経由の扱いは公式で確認）"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「お忙しいところすみません。今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「BBIQは、九電グループのQTnetの光インターネットで、九州7県が対象です。プロバイダー料金込みの料金になっています。」"
        },
        {
          "type": "talk",
          "body": "「ご興味があれば、手続きの流れだけご説明します。今日決めなくて大丈夫です。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "BBIQは九州7県が対象の地域の回線。まずエリアを確かめる。",
            "コース：1ギガ（九州全県）／6ギガ・10ギガ（福岡・長崎・宮崎・熊本県御船町の一部）。プロバイダー料金込み。",
            "【通常】1ギガ 13カ月目以降5,500円/月（つづけて割などの割引適用後）。",
            "ホーム1ギガの通常料金は6,380円（13か月目以降、プロバイダ料込み）。ホーム6ギガの通常料金は7,150円、ホーム10ギガは7,370円（いずれも13か月目以降）。マンション6ギガは5,280〜7,150円、マンション10ギガは5,500〜7,370円（加入戸数によって変動。ダイレクト方式は1戸料金）。つづけて割と九電グループまとめてあんしん割は条件付きの割引。つづけて割は36か月ごとの自動更新で、途中解約すると料金がかかる。出典：https://www.bbiq.jp/hikari/internet/price/ 、https://www.bbiq.jp/hikari/recommend/start/ 、https://www.bbiq.jp/hikari/recommend/tsuzuketewari/ および https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf（2026/12/5）。公式の5,500円（13カ月目以降）はつづけて割などの適用後であり、通常料金ではない。",
            "BBIQ（通常）との中身の違いは、対応表では5枚目の窓口の記載だけ。お店に話す内容（コース・料金・工事）は同じ。",
            "セット割：あり（リサーチ資料）。九電グループまとめてあんしん割（ホーム最大330円/月）で、九電グループの電気とセットにする割引。スマホとのセット割もあり：auスマートバリュー（BBIQ光電話の契約も必要）、BBIQ×QTモバイル セット割（最大220円/月）、UQ mobile 自宅セット割（トクトクプラン2などで1,100円/月、ネット＋電話が条件。UQ公式）。",
            "ほかの回線と比べて「速い」「安い」とは言わない。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「急に来られても困る」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「すみません、お時間を取らせてしまいました。聞くだけでも大丈夫ですし、また日を改めても大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「どこから手続きすればいいの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「公式サイトや自社の窓口からの手続きがあります。こちらのご案内からの手続きがキャンペーンの対象になるかは、公式で確かめてお伝えしますね。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「解約のときの費用が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「つづけて割は36カ月の自動更新で、更新期間以外に解約すると1カ月分の基本料相当がかかります。24カ月内の解約は期間内解約料、全部の撤去は11,000円です。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①Webでエリアチェック②手続き（Web／電話）③「登録内容のお知らせ」が郵送④賃貸は引き込み許可⑤工事日調整⑥開通工事（立ち会い・約2時間）。",
            "標準工事費43,560円（分割）、事務手数料880円。",
            "【キャンペーン・2026/12/3】2027/1/28まで月額1,100円割引（11カ月）。公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）。",
            "【キャンペーン・2026/12/3】標準工事費相当割（6カ月内の再契約などは対象外）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-bbiq-top",
        "label": "BBIQ 公式トップ",
        "url": "https://www.bbiq.jp/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-price",
        "label": "BBIQ 料金・初期費用 公式",
        "url": "https://www.bbiq.jp/hikari/internet/price/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-start",
        "label": "BBIQ 開通までの流れ 公式",
        "url": "https://www.bbiq.jp/hikari/start/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-partner",
        "label": "BBIQ 販売パートナー（取次の参考）",
        "url": "https://www.bbiq.jp/businesspartner/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-bbiq-recommend-start",
        "label": "BBIQ キャンペーンページ（通常料金の記載）",
        "url": "https://www.bbiq.jp/hikari/recommend/start/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-jyuyoujikou",
        "label": "BBIQ 重要事項説明書PDF（通常料金の記載）",
        "url": "https://www.bbiq.jp/hikari/internet/yakkan/pdf/jyuyoujikou.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-bbiq-tsuzuketewari",
        "label": "BBIQ つづけて割 公式",
        "url": "https://www.bbiq.jp/hikari/recommend/tsuzuketewari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-au-smartvalue",
        "label": "auスマートバリュー 公式（対象回線にBBIQ）",
        "url": "https://www.au.com/mobile/charge/charge-discount/smartvalue/",
        "checkedDate": "2026-12-07"
      },
      {
        "id": "s-bbiq-hikari",
        "label": "BBIQ 光インターネット 公式（キャンペーン・割引の一覧）",
        "url": "https://www.bbiq.jp/hikari/",
        "checkedDate": "2026-12-07"
      },
      {
        "id": "s-qtmobile",
        "label": "QTモバイル 公式（BBIQセット割の料金表）",
        "url": "https://mobile.bbiq.jp/promo00/",
        "checkedDate": "2026-12-07"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店が九州7県にあるか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "訪問・電話の最初に「聞くだけでも大丈夫です」と伝えた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "お店の建物が賃貸か持ちものか聞いた",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "標準工事費43,560円（分割）と事務手数料880円を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "つづけて割の自動更新、更新期間以外の解約、撤去の費用を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "キャンペーンの対象経路（ぐるポ経由は公式で確認）を、言い切らずに伝えた",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-6-q1",
        "aspect": "問1",
        "question": "訪問したお店に、最初に伝えるとよい言葉はどれですか。",
        "choices": [
          "「今日決めてください」",
          "「聞くだけでも大丈夫です」",
          "「今の回線は損ですよ」",
          "「すぐ手続きしましょう」"
        ],
        "answerIndex": 1,
        "explanation": "先に断れる余地を残すと、お店が話しやすくなります。"
      },
      {
        "id": "prod-4-6-q2",
        "aspect": "問2",
        "question": "BBIQの開通工事について、正しいのはどれですか。",
        "choices": [
          "工事はいらない",
          "立ち会いで、約2時間",
          "立ち会いは不要",
          "1週間かかる"
        ],
        "answerIndex": 1,
        "explanation": "開通工事は立ち会いで約2時間です。標準工事費は43,560円（分割）です。"
      },
      {
        "id": "prod-4-6-q3",
        "aspect": "問3",
        "question": "お店から「こちらのご案内から手続きしても、キャンペーンの対象？」と聞かれたら、どう答えますか。",
        "choices": [
          "「対象です」と言い切る",
          "「対象外です」と言い切る",
          "「公式サイト・自社窓口からの手続きが対象とされています。ぐるポ経由は公式で確かめてお伝えします」",
          "答えない"
        ],
        "answerIndex": 2,
        "explanation": "対応表の本文は「公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）」です。分からないことは言い切らず、確かめて伝えるのがよい返しです。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "九州7県にあるお店",
        "プロバイダ料金込みで、請求をひとつにまとめたいお店",
        "訪問や電話で話を聞いて、あとで手続きを考えたいお店"
      ],
      "notRecommendedFor": [
        "九州の外にあるお店",
        "賃貸で、回線を引き込む許可がもらえないお店",
        "6ギガ・10ギガを希望するが、対象の地域（福岡・長崎・宮崎・熊本県御船町の一部）の外にあるお店"
      ]
    },
    "faqs": [
      {
        "question": "「急に来られても困る」",
        "counterTalk": "「すみません、お時間を取らせてしまいました。聞くだけでも大丈夫ですし、また日を改めても大丈夫です。」"
      },
      {
        "question": "「どこから手続きすればいいの？」",
        "counterTalk": "「公式サイトや自社の窓口からの手続きがあります。こちらのご案内からの手続きがキャンペーンの対象になるかは、公式で確かめてお伝えしますね。」"
      },
      {
        "question": "「解約のときの費用が心配」",
        "counterTalk": "「つづけて割は36カ月の自動更新で、更新期間以外に解約すると1カ月分の基本料相当がかかります。24カ月内の解約は期間内解約料、全部の撤去は11,000円です。」"
      }
    ]
  },
  "prod-4-15": {
    "productName": "SBair（ソフトバンク）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "SoftBank Air＝コンセントにさすだけのホームルーター。工事不要で、賃貸でも大家さん等への確認不要（公式）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "plan",
                "label": "プラン・端末の持ち方"
              },
              {
                "key": "base",
                "label": "基本料金（円/月・税込）",
                "align": "right"
              },
              {
                "key": "device",
                "label": "端末代",
                "align": "right"
              },
              {
                "key": "total",
                "label": "月々の合計（円/月・税込）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "Air 4G/5G 共通プラン",
                "rows": [
                  {
                    "cells": {
                      "plan": "端末購入・48回分割（2026/7/15以降の申込分）",
                      "base": {
                        "amountYen": 5698,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "air-price"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "device": "現金販売価格95,040円（48回払い1,980円/月）。月月割 −1,980円/月で相殺",
                      "total": {
                        "amountYen": 5698,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "計算：5,698＋1,980−1,980（月月割と端末賦払金が相殺される48回払いの例）",
                        "sourceIds": [
                          "air-price"
                        ],
                        "checkedDate": "2026-12-03"
                      }
                    }
                  },
                  {
                    "cells": {
                      "plan": "端末レンタル",
                      "base": {
                        "amountYen": 5698,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "air-price"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "device": "レンタル料539円/月（5G対応機種は現在レンタル提供なし）",
                      "total": {
                        "amountYen": 6237,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "5,698＋539",
                        "sourceIds": [
                          "air-price"
                        ],
                        "checkedDate": "2026-12-03"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。上記に加え、BBユニバーサルサービス料が別途。",
              "端末代：2026年7月15日申込分から現金販売価格95,040円（48回払い1,980円/月）。7月14日申込分までは71,280円（1,485円/月）。",
              "月月割は解約すると終了し、端末代そのものは割引されない（残りの分割代金の支払いは続く）。",
              "契約期間・解除料の定めは確認したページに記載がなく、公式で確認。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "air-price"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】あんしん交換保証（330円/月）同時加入、または当社指定窓口での手続きで1,100円割引 → 3,850円（計算：4,950−1,100）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】あんしん交換保証加入者様対象 契約事務手数料割引キャンペーン／契約事務手数料割引キャンペーン",
                "kind": "fee_waiver"
              }
            },
            {
              "item": "端末代（Airターミナル6・購入）",
              "normal": {
                "amountYen": 95040,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "48回払い1,980円/月。2026/7/15以降の申込分",
                "sourceIds": [
                  "air-price"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "月月割 −1,980円/月（48回払い）で月々の支払いは相殺。解約すると月月割は終了",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】Airターミナル6 最大にねんサポートキャンペーン",
              "normal": {
                "amountYen": 5698,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "月々の合計（48回払いの例）",
                "sourceIds": [
                  "air-price"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 5280,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "24ヵ月目まで。計算：5,698−418円割引。25ヵ月目以降5,698円",
                "sourceIds": [
                  "air-ninen"
                ],
                "checkedDate": "2026-12-03"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】Airターミナル6 最大にねんサポートキャンペーン",
                "kind": "monthly_discount",
                "period": "2025/8/1〜（終了日の記載なし）",
                "conditions": [
                  "当社指定の窓口で新たに申し込み、お申込日より90日以内に課金開始",
                  "Airターミナル6を購入にて契約",
                  "同じ住所・同じ名字で当社のインターネット接続サービスを解約していない等"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】U-25／O-60向け SoftBank Air スマートライフ割",
              "normal": {
                "amountYen": 5698,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "月々の合計（48回払いの例）",
                "sourceIds": [
                  "air-price"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 3608,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "24ヵ月目まで。計算：5,698−2,090円割引。25ヵ月目以降5,698円",
                "sourceIds": [
                  "air-smartlife"
                ],
                "checkedDate": "2026-12-05"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】U-25／O-60向け SoftBank Air スマートライフ割",
                "kind": "monthly_discount",
                "period": "2025/10/1〜（終了日の記載なし）",
                "conditions": [
                  "申込時の契約者の年齢が満25歳以下または満60歳以上",
                  "当社指定の窓口で新たに申し込み",
                  "Airターミナル6を購入にて契約"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "PayPayカード ゴールド払い（年会費11,000円）で毎月550円割引の記載あり（対応表）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "おうち割 光セット",
            "targetMobiles": [
              "ソフトバンク：ペイトク2／テイガク無制限 加入時 毎月1,100円割引",
              "ワイモバイル：シンプル2 M/L、シンプル3 加入時 毎月1,650円割引"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "ソフトバンクのスマホ。ワイモバイルはシンプル3 S/M/L・シンプル2 M/Lで1,650円、シンプル2 Sは1,100円（ワイモバイル公式・税込、2026/12/15確認）",
              "sourceIds": [
                "air-price",
                "air-top",
                "s-ym-hikariset"
              ],
              "checkedDate": "2026-12-03"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "家族割引サービス等と併用不可",
              "おうち割の申し込みが別途必要（ご利用までの流れページ）"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "お申し込み：インターネット、お電話、ソフトバンクショップ。",
            "ご契約に必要な登録手続きの案内が届く（郵送またはSMS）。",
            "本人確認書類の提出、お支払い方法（クレジットカードまたは口座振替）の登録。",
            "インターネットご利用開始のご案内が届く（申し込み完了後、最短1週間程度）。",
            "Airターミナルのお届け：店頭は最短当日、ウェブ・電話はお支払い方法の登録完了後、最短で2日程度。",
            "接続・設定：電源アダプターをつなぎコンセントにさす。同梱のWi-Fi設定用の案内で設定。つながらない場合は受け取りから8日以内に連絡。",
            "おうち割 光セットの申し込み（希望する場合）。"
          ],
          "title": "公式のご利用までの流れ"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "登録住所（公式・2026/12/15確認）：SoftBank Airの登録住所（設置場所住所）には、契約者の自宅住所を登録するよう公式に書かれている。出張先などの一時的な場所は登録できない。登録住所以外に置くと使えなくなり、住所変更は月1回まで。お店に置いて使う場合（お店の住所で登録できるか、名義の扱い）は、申し込み前にソフトバンクに確かめる（要確認）。"
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "SoftBank Air 料金（確認日 2026-12-03） https://www.softbank.jp/internet/air/price/",
            "SoftBank Air 公式トップ（確認日 2026-12-03） https://www.softbank.jp/internet/air/",
            "SoftBank Air ご利用までの流れ（確認日 2026-12-03） https://www.softbank.jp/internet/air/orderflow/",
            "Airターミナル6 最大にねんサポートキャンペーン 提供条件書（確認日 2026-12-03） https://www.softbank.jp/internet/campaigns/list/air6-ninen-support/",
            "U-25／O-60向け SoftBank Air スマートライフ割 提供条件書（確認日 2026-12-05） https://www.softbank.jp/internet/campaigns/list/sbair-smartlife/",
            "SoftBank Air 引っ越しのお手続き（登録住所）（確認日 2026-12-15） https://www.softbank.jp/internet/moving/air/",
            "SoftBank Air FAQ：引っ越し後もそのまま利用する場合の手続き（確認日 2026-12-15） https://www.softbank.jp/support/faq/view/18974"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "既存の対応表の収集日2026/12/3の内容をもとに作成。スマートライフ割の提供条件書のみ2026/12/5に再取得して割引額2,090円を確認。",
            "契約期間・解除料：公式で確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "工事ができない、または工事の許可がもらえない建物のお店",
            "早くネットを使い始めたいお店（店頭は最短当日、Web・電話は登録後最短2日程度で端末配送）",
            "お店でソフトバンクやワイモバイルのスマホをお使いで、セット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "電波の届きにくい場所（地下など）のお店（速度はエリア・混雑で変わる・ベストエフォート）",
            "回線を引く工事をしてでも、光ファイバーにしたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店の建物で、回線を引く工事はできそうですか。」",
            "「いつまでにネットを使いたいですか。」",
            "「お店でお使いのスマホは、どこの会社ですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「SoftBank Airは、コンセントにさすだけのホームルーターです。工事がいらないので、賃貸でも大家さんなどへの確認はいらない、と公式に書かれています。」"
        },
        {
          "type": "talk",
          "body": "「お店の場所で電波が届くか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "光回線は工事で光ファイバーを引く。SoftBank Airはコンセントにさすだけで、工事不要。",
            "端末は「Airターミナル6」（5G・Wi-Fi 7対応）。5Gは対象エリアのみで、4Gエリアでも使える。速度はエリア・混雑で変わる（ベストエフォート）。",
            "【通常】基本料金5,698円/月。端末購入95,040円（48回なら1,980円/月）は月月割-1,980円×最大48カ月。事務手数料4,950円。",
            "おうち割 光セット：対象のスマホが毎月1,100円引き（ワイモバイル1,650円）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「電波が不安定だと困る」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ご心配ですよね。速度はエリアや混雑で変わります（ベストエフォート）。お店の場所が対象エリアか、一緒に確かめてみませんか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「端末代が高い」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「端末は購入で95,040円（48回なら1,980円/月）ですが、月月割-1,980円×最大48カ月があります。途中でやめたときにどうなるかも、公式で確かめてお伝えしますね。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「すぐ使いたい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「店頭なら最短当日、Web・電話なら登録後最短2日程度で端末が届きます。届いたらコンセントにさして、同梱の案内でWi-Fiの設定をします。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：店頭・Web・電話で手続き→本人確認と支払い登録→端末配送→コンセントにさして設定。",
            "つながらないときは、受け取ってから8日以内に連絡する。",
            "【キャンペーン・2026/12/3】端末購入で24カ月目まで5,280円/月（2025/8/1〜・条件あり）。",
            "【キャンペーン・2026/12/3】25歳以下・60歳以上は24カ月目まで3,608円/月（条件あり）。",
            "登録住所は「契約者の自宅住所」と公式に書かれている。お店に置いて使う場合は、申し込み前にソフトバンクに確かめる（要確認）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-ym-hikariset",
        "label": "ワイモバイル おうち割 光セット（A） 公式",
        "url": "https://www.ymobile.jp/plan/discount/hikarisetwari/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "air-price",
        "label": "SoftBank Air 料金",
        "url": "https://www.softbank.jp/internet/air/price/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "air-top",
        "label": "SoftBank Air 公式トップ",
        "url": "https://www.softbank.jp/internet/air/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "air-flow",
        "label": "SoftBank Air ご利用までの流れ",
        "url": "https://www.softbank.jp/internet/air/orderflow/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "air-ninen",
        "label": "Airターミナル6 最大にねんサポートキャンペーン 提供条件書",
        "url": "https://www.softbank.jp/internet/campaigns/list/air6-ninen-support/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "air-smartlife",
        "label": "U-25／O-60向け SoftBank Air スマートライフ割 提供条件書",
        "url": "https://www.softbank.jp/internet/campaigns/list/sbair-smartlife/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "air-moving",
        "label": "SoftBank Air 引っ越しのお手続き（登録住所）",
        "url": "https://www.softbank.jp/internet/moving/air/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "air-faq-address",
        "label": "SoftBank Air FAQ：引っ越し後もそのまま利用する場合の手続き",
        "url": "https://www.softbank.jp/support/faq/view/18974",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店で工事ができるか、工事の許可があるか聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "ネットを使いたい時期を聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "「コンセントにさすだけ・工事不要」を説明できる",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-5",
        "label": "基本料金5,698円/月、端末代と月月割、事務手数料4,950円を説明できる → 章3・章4へ"
      },
      {
        "id": "talk-6",
        "label": "速度はエリア・混雑で変わる（ベストエフォート）と伝えた",
        "relatedChapterId": "ch-comparison"
      },
      {
        "id": "talk-7",
        "label": "つながらないときは受け取ってから8日以内に連絡、と伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-15-q1",
        "aspect": "問1",
        "question": "SoftBank Airの特徴はどれですか。",
        "choices": [
          "工事で光ファイバーを引く",
          "コンセントにさすだけのホームルーターで、工事不要",
          "持ち運び専用",
          "電話線を使う"
        ],
        "answerIndex": 1,
        "explanation": "SoftBank Airはコンセントにさすだけのホームルーターで、工事不要です。"
      },
      {
        "id": "prod-4-15-q2",
        "aspect": "問2",
        "question": "端末が届いてつながらないとき、何日以内に連絡しますか。",
        "choices": [
          "3日",
          "8日",
          "15日",
          "1か月"
        ],
        "answerIndex": 1,
        "explanation": "つながらないときは、受け取ってから8日以内に連絡します。"
      },
      {
        "id": "prod-4-15-q3",
        "aspect": "問3",
        "question": "SoftBank Airの速度について、正しく伝えるのはどれですか。",
        "choices": [
          "「いつも同じ速度です」",
          "「速度はエリアや混雑で変わります（ベストエフォート）」",
          "「光回線と同じです」",
          "説明しない"
        ],
        "answerIndex": 1,
        "explanation": "速度はエリア・混雑で変わります（ベストエフォート）。お店の場所のエリアを一緒に確かめます。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "工事ができない、または工事の許可がもらえない建物のお店",
        "早くネットを使い始めたいお店（店頭は最短当日、Web・電話は登録後最短2日程度で端末配送）",
        "お店でソフトバンクやワイモバイルのスマホをお使いで、セット割も気になるお店"
      ],
      "notRecommendedFor": [
        "電波の届きにくい場所（地下など）のお店（速度はエリア・混雑で変わる・ベストエフォート）",
        "回線を引く工事をしてでも、光ファイバーにしたいお店"
      ]
    },
    "faqs": [
      {
        "question": "「電波が不安定だと困る」",
        "counterTalk": "「ご心配ですよね。速度はエリアや混雑で変わります（ベストエフォート）。お店の場所が対象エリアか、一緒に確かめてみませんか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「端末代が高い」",
        "counterTalk": "「端末は購入で95,040円（48回なら1,980円/月）ですが、月月割-1,980円×最大48カ月があります。途中でやめたときにどうなるかも、公式で確かめてお伝えしますね。」"
      },
      {
        "question": "「すぐ使いたい」",
        "counterTalk": "「店頭なら最短当日、Web・電話なら登録後最短2日程度で端末が届きます。届いたらコンセントにさして、同梱の案内でWi-Fiの設定をします。」"
      }
    ]
  },
  "prod-4-17": {
    "productName": "SB光（ソフトバンク）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "SB光の公式名は現在「SoftBank 光＋」。「SoftBank 光＋（N）」「（S）」の2種類がある。速度は最大1ギガ・2.5ギガ・10ギガ（一部エリア・ベストエフォート）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "type",
                "label": "住居・タイプ"
              },
              {
                "key": "plan",
                "label": "料金プラン"
              },
              {
                "key": "price",
                "label": "基本料金（円/月・税込）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "10ギガ（一部エリア）",
                "rows": [
                  {
                    "cells": {
                      "type": "戸建住宅：ファミリー・10ギガ",
                      "plan": "2年自動更新プラン",
                      "price": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "表示額6,930円は、これにホームゲートウェイ（S）550円を足した額",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "戸建住宅：ファミリー・10ギガ",
                      "plan": "5年自動更新プラン（TVセット）",
                      "price": {
                        "amountYen": 5830,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "ソフトバンク光テレビの申し込みが必要",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "戸建住宅：ファミリー・10ギガ",
                      "plan": "自動更新なしプラン",
                      "price": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "集合住宅：マンション・10ギガ",
                      "plan": "2年自動更新プラン",
                      "price": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "（Ｓ）は集合サービスの提供なし",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "集合住宅：マンション・10ギガ",
                      "plan": "自動更新なしプラン",
                      "price": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "2.5ギガ／1ギガ",
                "rows": [
                  {
                    "cells": {
                      "type": "戸建住宅：ファミリー・ギガスピード（東日本）／スーパーハイスピード（西日本）／ハイスピード／ファミリー",
                      "plan": "2年自動更新プラン",
                      "price": {
                        "amountYen": 6050,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "戸建住宅：同上",
                      "plan": "5年自動更新プラン（TVセット）",
                      "price": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "ソフトバンク光テレビの申し込みが必要",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "戸建住宅：同上",
                      "plan": "自動更新なしプラン",
                      "price": {
                        "amountYen": 7260,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "集合住宅：マンション・ギガスピード（東日本）／スーパーハイスピード（西日本）／ハイスピード／マンション",
                      "plan": "2年自動更新プラン",
                      "price": {
                        "amountYen": 4510,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "（Ｓ）は集合サービスの提供なし",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "type": "集合住宅：同上",
                      "plan": "自動更新なしプラン",
                      "price": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "sbh-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。公式の料金ページ（2026/12/5取得）。BBユニバーサルサービス料が別途。",
              "（N）と（S）の違いで公式に確認できたこと：「SoftBank 光＋（Ｓ）は集合サービスの提供はございません」「2.5ギガはSoftBank 光＋（S）のみの提供」。エリア検索とご利用までの流れは（N）（S）で別ページ。",
              "10ギガはホームゲートウェイ（S）550円/月が必要（2.5ギガ・1ギガは利用料金がかからない）。",
              "2年自動更新プラン：契約満了月の当月・翌月・翌々月以外の解約で、割引前の月額料金相当額を解除料として請求。",
              "本ウェブサイトで申し込めるのは2年自動更新プランのみ（公式）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "月額の改定（料金ページ・2026/12/15確認）：2026年12月1日から、既存の料金プランの月額が改定された（今の月額に対し330円上がる。SoftBank 光・10ギガは対象外）。すでに使っているお客さまの月額は、公式の改定のページで確かめる。"
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "sbh-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "通常の4,950円",
                "status": "confirmed"
              }
            },
            {
              "item": "回線工事費（立ち会いあり：戸建て、光ファイバー導入がないマンション）",
              "normal": {
                "amountYen": 47520,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "2026/6/1以降の手続きが対象。料金ページの表は「2026年6月1日 お申し込み分から」。一括47,520円、分割（24回払い）1,980円／月。戸建て、光ファイバー導入がないマンションなど立ち会いあり。5月31日までの手続き分は一括31,680円・分割1,320円／月。トップページの31,680円は古い表示。",
                "sourceIds": [
                  "sbh-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】47,520円の場合は1,980円×24ヵ月割引（条件あり。転用・事業者変更は対象外）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】新規お申し込みで回線工事費割引キャンペーン",
                "kind": "monthly_discount",
                "period": "2026/6/1〜（終了日の記載なし）",
                "conditions": [
                  "対象外：フレッツ光からの転用、他社光コラボからの事業者変更、提携ケーブルテレビ回線の利用者、自動更新なしプラン、工事費が発生しない場合",
                  "他社サービスから手続きの場合は解約証明書の提出が必要"
                ]
              }
            },
            {
              "item": "回線工事費（立ち会いなし：光ファイバー導入済みのマンションなど）",
              "normal": {
                "amountYen": 5280,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "2026/6/1以降の手続きが対象。料金ページの表は「2026年6月1日 お申し込み分から」。立ち会いなし5,280円（光ファイバー導入済みのマンションなど）。5月31日までの手続き分は4,620円。",
                "sourceIds": [
                  "sbh-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】5,280円の場合は1,320円×4ヵ月割引（条件あり）",
                "status": "confirmed"
              }
            },
            {
              "item": "転用など工事が不要な場合（フレッツ光／光コラボをご利用の方）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "転用など工事が不要な場合は0円",
                "sourceIds": [
                  "sbh-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "0円（工事不要）",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】SoftBank 光＋ 2ねんメガ得割",
              "normal": {
                "amountYen": 6050,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "ファミリー 1ギガ・2.5ギガ 2年自動更新",
                "sourceIds": [
                  "sbh-top"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "（S）ファミリー・1ギガ／2.5ギガ、（N）ファミリー・1ギガ：PayPayカード ゴールド払い 2,475円×24ヵ月割引、ゴールド以外はおうち割ありで880円・なしで440円×24ヵ月割引。（N）（S）ファミリー・10ギガ、（N）マンション・10ギガ：ゴールド2,640円／ゴールド以外1,760円（おうち割あり）・880円（なし）。（N）マンション・1ギガ：ゴールド1,705円／ゴールド以外550円・275円",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】SoftBank 光＋ 2ねんメガ得割",
                "kind": "monthly_discount",
                "period": "2026/12/1〜（終了日の記載なし）",
                "timing": "課金開始月を1ヵ月目として2ヵ月目より割引開始",
                "conditions": [
                  "指定の窓口で新たに（N）または（S）へ申し込み",
                  "申し込み時点で他社のネット回線・ホームルーター・モバイルWi-Fiを利用していること等",
                  "自動更新なしプランは対象外"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "回線工事費（2026/6/1以降の手続き、料金ページ 2026/12/5確認）：立ち会いあり47,520円（1,980円×24回）／立ち会いなし5,280円。転用など工事が不要な場合は0円。トップページの31,680円は古い表示。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "新規の回線工事費割引の条件（公式・2026/12/15確認）：割引は課金開始月から数えて7か月目から始まる。申込日から180日以内に課金開始していること。他社のネット回線などから乗り換えるときは、6か月目の末日までに証明書を出す。同じ住所・同じ名字で過去3か月以内にソフトバンクのネット回線を解約していると対象外。自動更新なしプランも対象外。"
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "おうち割 光セット／おうち割 光セット（A）",
            "targetMobiles": [
              "ソフトバンク：ペイトク2／テイガク無制限",
              "ワイモバイル：シンプル2 M/L、シンプル3"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "ソフトバンクのスマホ毎月1,100円割引。ワイモバイルはシンプル3 S/M/L・シンプル2 M/Lで1,650円、シンプル2 Sは1,100円（ワイモバイル公式・税込、2026/12/15確認）",
              "sourceIds": [
                "sbh-top",
                "s-ym-hikariset"
              ],
              "checkedDate": "2026-12-03"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "光側に指定オプション550円〜/月が必要（光BBユニットレンタル、Wi-Fiマルチパック、「ホワイト光電話」または「BBフォン」など）",
              "家族割引サービス等と併用不可"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "お申し込み：インターネット、お電話、ソフトバンクショップ（電話受付は「現在、受付を一時停止」と公式に記載、2026/12/3時点）。",
            "ご契約に必要な登録手続きの案内が届く（郵送またはSMS）。",
            "本人確認書類の提出、お支払い方法（クレジットカードまたは口座振替）の登録。",
            "インターネットご利用開始のご案内が届く（申し込み完了後、最短1週間程度）。",
            "宅内機器のお届け（必要な場合、工事日前日ごろ）。",
            "光回線の開通工事（立ち会い）。転用・事業者変更は基本的に工事不要。",
            "お客さま自身で機器の接続・設定 → ご利用開始。"
          ],
          "title": "公式のご利用までの流れ（SoftBank 光＋（N））"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "工事日の目安（公式）：ウェブ・電話で本人確認審査が完了している場合は申込日から約6日後以降、完了していない場合は約2週間後以降、店頭は約10日後以降。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "開通前レンタル（公式FAQ・2026/12/15確認）：開通までネットが使えない人に、AirターミナルかPocket WiFiを無料で貸す（機種は選べない）。ソフトバンクの公式ホームページや電話、一部の販売代理店のホームページで契約した場合は使えない。申し込み前なら店頭で、申し込み後はチャットで頼む。開通日・申込日から180日目・キャンセルのいちばん早い日まで。返さないと違約金がかかる。"
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "SoftBank 光＋ 料金（月額費用・初期費用）（確認日 2026-12-15） https://www.softbank.jp/internet/sbhikari/price/",
            "SoftBank 光＋ 公式トップ（確認日 2026-12-03） https://www.softbank.jp/internet/sbhikari/",
            "SoftBank 光＋（N）ご利用までの流れ（新規・転用・事業者変更）（確認日 2026-12-03） https://www.softbank.jp/internet/sbhikari/order-flow/",
            "SoftBank 光＋ 2ねんメガ得割 提供条件書（確認日 2026-12-05） https://www.softbank.jp/internet/campaigns/list/sbhikariplus-ninen-megatoku/",
            "新規お申し込みで回線工事費割引キャンペーン（確認日 2026-12-15） https://www.softbank.jp/internet/campaigns/list/sbhikari-koujihi-2026/",
            "SoftBank 光＋ 開通前レンタルの申込方法（公式FAQ）（確認日 2026-12-15） https://www.softbank.jp/support/faq/view/53623"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（料金ページを再取得して確認。2ねんメガ得割の提供条件書も同日）。ほかは対応表の2026/12/3。",
            "回線工事費（確定）：料金ページ https://www.softbank.jp/internet/sbhikari/price/ （2026/12/5）の2026/6/1以降の手続き分。立ち会いあり 一括47,520円（1,980円×24回）、立ち会いなし5,280円。転用など工事が不要な場合は0円。トップページの31,680円は古い表示。",
            "（N）と（S）の違い：公式に確認できたのは集合サービスの有無（（S）は集合なし）と、2.5ギガは（S）のみ、まで。マンション料金・契約事務手数料の単独表記は公式で確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "お店でソフトバンクやワイモバイルのスマホをお使いで、スマホとのセット割も気になるお店",
            "速度を1ギガ・2.5ギガ・10ギガから選びたいお店",
            "新しくお店を開く、または引っ越して、これから回線を引くお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "10ギガ・2.5ギガを希望するが、対応するパソコン・ルーター・LANケーブル（カテゴリ6A以上）を用意できないお店",
            "転用・事業者変更で、新規工事費の割引を期待している場合（転用・事業者変更は対象外）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「お店でお使いのスマホは、どこの会社ですか。」",
            "「お店では、ネットをどんなことにお使いですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「SB光の公式の名前は、今は『SoftBank 光＋』です。速度は最大1ギガ・2.5ギガ・10ギガ（一部エリア・ベストエフォート）から選べます。」"
        },
        {
          "type": "talk",
          "body": "「ソフトバンクやワイモバイルのスマホをお使いなら、セット割もあります。対象かどうか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "速度を3つから選べる（最大1ギガ・2.5ギガ・10ギガ、一部エリア・ベストエフォート）。",
            "おうち割 光セット：対象のソフトバンクスマホが毎月1,100円引き（ワイモバイルは1,650円）。光側に指定オプション550円〜/月が必要。",
            "【通常】ファミリー・2年自動更新：1ギガ／2.5ギガ6,050円/月。10ギガは6,930円/月（ホームゲートウェイ550円込み）。",
            "マンション料金、（N）と（S）の違い、契約事務手数料は公式で確認。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で困っていない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「セット割があるなら替えたい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「おうち割 光セットは、対象のスマホが毎月1,100円引き（ワイモバイルは1,650円）です。ただ、光側に指定オプション550円〜/月が必要です。合計でどうなるか、一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事費が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「2026/6/1以降の手続きでは、立ち会いありの回線工事費は47,520円（1,980円×24回）、立ち会いなしは5,280円です。転用など工事が不要な場合は0円です。新規工事費相当を月額割引する特典がありますが、期間と金額は見積もりで確かめます。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "10ギガ・2.5ギガを活かすには、対応するパソコン・ルーター・LANケーブル（カテゴリ6A以上）が必要。",
            "流れ：手続き→本人確認・支払い登録→開通工事（転用・事業者変更は基本工事不要）→機器接続。",
            "回線工事費（2026/6/1以降の手続き）：立ち会いあり47,520円（1,980円×24回）／立ち会いなし5,280円。転用など工事が不要な場合は0円。更新月以外の解約は解除料がかかる。",
            "【キャンペーン・2026/12/3】新規工事費相当を月額割引（期間・金額は見積もりで確認）。転用・事業者変更は対象外。",
            "【キャンペーン・2026/12/3】2ねんメガ得割：乗り換えなどで24カ月割引（2026/12/1〜・条件あり）。",
            "開通前レンタルは、公式ホームページ・電話・一部の代理店のホームページで契約した場合は使えない。ぐるポ経由で使えるかは確かめてから伝える。",
            "2026年12月1日から既存の料金プランの月額が330円上がった（10ギガは対象外）。",
            "新規の工事費割引は7か月目から。乗り換えは6か月目の末日までに証明書が必要。同じ住所・同じ名字で過去3か月以内に解約していると対象外。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-ym-hikariset",
        "label": "ワイモバイル おうち割 光セット（A） 公式",
        "url": "https://www.ymobile.jp/plan/discount/hikarisetwari/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "sbh-price",
        "label": "SoftBank 光＋ 料金（月額費用・初期費用）",
        "url": "https://www.softbank.jp/internet/sbhikari/price/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "sbh-top",
        "label": "SoftBank 光＋ 公式トップ",
        "url": "https://www.softbank.jp/internet/sbhikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "sbh-flow",
        "label": "SoftBank 光＋（N）ご利用までの流れ（新規・転用・事業者変更）",
        "url": "https://www.softbank.jp/internet/sbhikari/order-flow/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "sbh-megatoku",
        "label": "SoftBank 光＋ 2ねんメガ得割 提供条件書",
        "url": "https://www.softbank.jp/internet/campaigns/list/sbhikariplus-ninen-megatoku/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "sbh-koujihi",
        "label": "新規お申し込みで回線工事費割引キャンペーン",
        "url": "https://www.softbank.jp/internet/campaigns/list/sbhikari-koujihi-2026/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "sbh-rental",
        "label": "SoftBank 光＋ 開通前レンタルの申込方法（公式FAQ）",
        "url": "https://www.softbank.jp/support/faq/view/53623",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線と、新規・転用・事業者変更のどれかを確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "お店のスマホの会社を聞いた",
        "relatedChapterId": "ch-bundle_discount"
      },
      {
        "id": "talk-4",
        "label": "おうち割 光セットの割引と、光側の指定オプション（550円〜/月）を説明できる",
        "relatedChapterId": "ch-bundle_discount"
      },
      {
        "id": "talk-5",
        "label": "月額（1ギガ／2.5ギガ6,050円、10ギガ6,930円）を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-6",
        "label": "回線工事費（立ち会いあり47,520円＝1,980円×24回／立ち会いなし5,280円、転用など工事不要は0円。2026/6/1以降の手続き）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "新規工事費の割引は転用・事業者変更が対象外、と伝えた",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-17-q1",
        "aspect": "問1",
        "question": "SB光の公式の名前は、今は何ですか。",
        "choices": [
          "SoftBank Air",
          "SoftBank 光＋",
          "フレッツ光",
          "BBIQ"
        ],
        "answerIndex": 1,
        "explanation": "SB光の公式名は現在「SoftBank 光＋」です。SoftBank Airはホームルーターです。"
      },
      {
        "id": "prod-4-17-q2",
        "aspect": "問2",
        "question": "おうち割 光セットの条件として、正しいのはどれですか。",
        "choices": [
          "条件はない",
          "光側に指定オプション550円〜/月が必要",
          "工事が必要",
          "10ギガだけ対象"
        ],
        "answerIndex": 1,
        "explanation": "対象のソフトバンクスマホが毎月1,100円引き（ワイモバイルは1,650円）ですが、光側に指定オプション550円〜/月が必要です。"
      },
      {
        "id": "prod-4-17-q3",
        "aspect": "問3",
        "question": "新規工事費相当の月額割引について、正しいのはどれですか。",
        "choices": [
          "転用・事業者変更も対象",
          "新規が対象で、転用・事業者変更は対象外。期間と金額は見積もりで確認",
          "金額は決まっている",
          "割引はない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】新規工事費相当を月額割引（期間・金額は見積もりで確認）。転用・事業者変更は対象外です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "お店でソフトバンクやワイモバイルのスマホをお使いで、スマホとのセット割も気になるお店",
        "速度を1ギガ・2.5ギガ・10ギガから選びたいお店",
        "新しくお店を開く、または引っ越して、これから回線を引くお店"
      ],
      "notRecommendedFor": [
        "10ギガ・2.5ギガを希望するが、対応するパソコン・ルーター・LANケーブル（カテゴリ6A以上）を用意できないお店",
        "転用・事業者変更で、新規工事費の割引を期待している場合（転用・事業者変更は対象外）"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で困っていない」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「セット割があるなら替えたい」",
        "counterTalk": "「おうち割 光セットは、対象のスマホが毎月1,100円引き（ワイモバイルは1,650円）です。ただ、光側に指定オプション550円〜/月が必要です。合計でどうなるか、一緒に見てみませんか。」"
      },
      {
        "question": "「工事費が心配」",
        "counterTalk": "「2026/6/1以降の手続きでは、立ち会いありの回線工事費は47,520円（1,980円×24回）、立ち会いなしは5,280円です。転用など工事が不要な場合は0円です。新規工事費相当を月額割引する特典がありますが、期間と金額は見積もりで確かめます。」"
      }
    ]
  },
  "prod-4-8": {
    "productName": "TCOM光・TNC光 事業者変更",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "TCOM光と@T COMヒカリは同じ商材です。事業者変更は、ドコモ光など光コラボ（フレッツ設備の他社サービス）から工事なしで切り替える手続きです。フォルダ名に速度はありませんが、10ギガは他社からの事業者変更を受け付けていない（公式FAQ）ため、この項目は1ギガの条件です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "service",
                "label": "サービス",
                "align": "left"
              },
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "value2y",
                "label": "2年バリューパック（N）",
                "align": "right"
              },
              {
                "key": "normal",
                "label": "通常プラン（N）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大1Gbps・ベストエフォート）。TCOM光＝@T COMヒカリ（同じ商材。名称は@T COMヒカリで統一）",
                "rows": [
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "ファミリー（戸建）",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "マンション（集合住宅）",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ（静岡県内のNTT西日本フレッツ光ネクストエリア）",
                      "housing": "ファミリー",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）。箱のcurlは403"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ",
                      "housing": "マンション",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。2年バリューパック（N）は24カ月単位の自動更新。更新期間は24〜26カ月目。",
              "契約解除料（更新期間以外）：ファミリー3,300円／マンション2,200円（@T COM公式・TNCも同額、2026/12/3確認）。",
              "フレッツ光コース（プロバイダのみ。別途NTTへ回線料）は料金表にあるが、本商材の主対象かは社内確認のため表の本体には入れていない。",
              "TNC公式は箱からHTTP 403のため、研修前にブラウザでの再確認を推奨。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "事業者変更は工事不要が原則で、契約事務手数料3,300円がかかります。基本工事費の23回割引とTNCスタート割は新規向けのため、この項目の実額には入れていません。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tcom-collabo"
                ],
                "checkedDate": "2026-12-05",
                "note": "@T COM料金表の初期費用。事業者変更専用の別手数料額の記載はなく、差があるかは公式で確認"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "工事費（タイプ・速度変更を伴わない事業者変更）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "工事不要が原則（@T COM公式 /promo/collabo_change/）。0円は『工事なし』の意味"
              },
              "afterCampaign": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "基本工事費の23回割引は新規工事費が対象のため、本項目には適用しない"
              }
            },
            {
              "item": "同時のタイプ変更・通信速度変更・オプション手続きの工事料",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-collabo",
                  "s-tnc-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "別途工事料と公式にあるが、品目変更工事費の額は公式で確認。TNCは『事務局へ問い合わせ』"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "この工事料が新規の工事費割引の対象かは公式で確認"
              }
            },
            {
              "item": "変更元事業者の解約金・残債",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "@T COMの本ページに記載なし。変更元の条件による。10ギガの重要事項には『変更元から請求が発生する場合あり』と記載"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tnc-hikari"
                ],
                "checkedDate": "2026-12-03",
                "note": "TNCスタート割の違約金キャッシュバックは新規のみ対象で、事業者変更は対象外"
              }
            },
            {
              "item": "TLCポイント（月額の値引きではなくポイント進呈）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】転用・事業者変更も対象：ファミリー50,000 TLCポイント／マンション20,000 TLCポイント。初期費用から差し引いた実額としては計算しない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】TLCポイント特典（1ギガ）",
                "kind": "other",
                "period": "終了日の記載なし（2026/12/3確認）。公式ページ内の「2024年10月20日まで5,000円分増額」は古い表記のため使わない",
                "timing": "開通月を1カ月目として、7カ月目の下旬にTLCポイントを進呈（公式）。1ポイント1円相当で月額支払いや他ポイント交換に使える",
                "conditions": [
                  "回線新規および転用・事業者変更が対象（公式表）。この項目は事業者変更",
                  "2年バリューパックの申し込みが対象",
                  "申込日から90日以内の開通、利用開始後4カ月以内の口座またはクレジットカード払い、4カ月目末日時点でTLC会員IDがあること",
                  "法人名義はTLC会員に入会できない（特典対象外となる可能性）",
                  "お1人様1回限り。料金や工事費分割の支払いに滞りがある場合は対象外",
                  "TLCポイント特典がTNCヒカリにもあるかは、TNC公式に記載がなく公式で確認",
                  "ぐるポ経由でも対象（2026/12/3 りくさん確認）"
                ]
              }
            }
          ]
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。@T COMヒカリ公式（2026/12/5確認）に、3つのスマホ側割引が載っています。対象プランの細部は各社公式で確認してください。UQ公式の自宅セット割の対象一覧（2026/12/15確認）には@T COMヒカリはあり、TNCヒカリの名前はありません。TNCヒカリでの可否はTNC公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "LIBMO×光セット割",
            "targetMobiles": [
              "LIBMO（格安SIM）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大220円。最大5回線、合計最大1,100円/月（@T COMヒカリ公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "LIBMOの月額料金からの割引（公式）",
              "対象プラン・申し込み方法の細部は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQモバイル 自宅セット割",
            "targetMobiles": [
              "UQ mobile"
            ],
            "discount": {
              "amountYen": 858,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "@T COMヒカリ公式の表記は1回線あたり最大858円。UQ公式（2026/12/15確認）ではトクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。商談前にUQ公式で最新を確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ mobileの月額料金からの割引（公式）",
              "UQ公式の対象サービス一覧に「@T COM（アットティーコム）ヒカリ」が載っている。「ネット＋電話」を同じプロバイダで申し込むことが条件（UQ公式）",
              "UQ公式の対象サービス一覧（2026/12/15確認）にTNCヒカリの名前はない"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン",
              "離れて暮らす50歳以上の家族も対象と@T COM公式に記載"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大1,100円。最大10回線、合計最大11,000円/月（@T COMヒカリ公式）。プランにより額は異なるためau公式でも確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "auの月額料金からの割引（公式）",
              "対象プラン・ネット＋電話条件の細部はauスマートバリュー公式で確認"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。社内の起票・連携の詳細は社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "現在の事業者から事業者変更承諾番号を取得する（有効15日）",
            "契約名義がわかる書類を用意し、Webで手続きする",
            "NTT東日本／西日本の直契約オプションを使っている場合は、手続き前に情報開示の同意が必要",
            "自分で接続設定する",
            "工事は原則不要。同時のタイプ・速度変更やオプション手続きは工事料がかかる場合あり"
          ],
          "title": "公式の事業者変更の流れ（@T COMヒカリ）"
        },
        {
          "type": "bullets",
          "items": [
            "TNC事務局に相談する → 事業者変更専用の手続き書が届く",
            "自分で変更元から承諾番号を取得する → ID等のお知らせ到着 → 自分で接続設定",
            "NTT西日本直契約オプション利用中は事前に情報開示の同意が必要",
            "費用の金額は『事務局へ問い合わせ』とあり、公式で確認"
          ],
          "title": "TNCヒカリの事業者変更（TNC公式、2026/12/3 WebFetch）"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "転用はフレッツ光（NTT直契約）から、事業者変更は光コラボから、と区別して案内する。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字は公式または対応表に根拠があるものだけです。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "@T COM（アットティーコム）ヒカリ 公式（確認日 2026-12-05） https://www.t-com.ne.jp/promo/tcomhikari/",
            "@T COM 料金表（N）2026/08/01時点（確認日 2026-12-05） https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
            "@T COM 事業者変更 公式（確認日 2026-12-03） https://www.t-com.ne.jp/promo/collabo_change/",
            "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/",
            "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/price.html",
            "TNCヒカリ 事業者変更（箱のcurlは403。2026/12/3にWebFetchで確認）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/collabo_change/"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：品目変更工事費の額／TNCの事業者変更費用（事務局問い合わせ）／変更元の解約金／TNCへのTLCポイントの有無／10ギガ重要事項にある例外（既存@T COMコース等）の扱い。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "今、ドコモ光などの光コラボ（フレッツの設備を使うサービス）をお使いのお店",
            "工事なしで、回線の契約先を切り替えたいお店",
            "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光をお使いの場合（転用の商材で案内）",
            "これから新しく回線を引く場合（新規の商材で案内）",
            "10ギガにしたい場合（10ギガは事業者変更では受け付けていない）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今のお店の回線は、どこの会社の名前になっていますか。」",
            "「今の契約に、更新の時期や解約の条件はありますか。」",
            "「お店でお使いのスマホは、どこの会社ですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「ドコモ光などの光コラボをお使いなら、工事なしで@T COMヒカリに切り替えられる場合があります。これを『事業者変更』といいます。」"
        },
        {
          "type": "talk",
          "body": "「今の契約の解約条件も、あわせて確かめておきたいですね。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "事業者変更は、光コラボ同士の乗り換え。転用（フレッツ光から光コラボへ）とは、今の回線が違う。",
            "工事は原則不要（タイプ・速度の変更などは工事料がかかる）。",
            "TNC光は同じ会社のTNCヒカリ（静岡県内のNTT西エリア）。@T COMヒカリは全国（離島など一部を除く）。最大1Gbps（ベストエフォート）。",
            "セット割：あり。auスマートバリュー・UQ自宅セット割・LIBMO×光セット割に対応、と公式に記載。どれもスマホ側の割引（リサーチ資料：auスマートバリュー1,100円、UQモバイル自宅セット割858円、LIBMO×光セット割220円）。UQ公式（2026/12/15確認）では今のプラン（トクトクプラン2など）は1,100円/月。UQ公式の対象一覧にTNCヒカリの名前はなく、TNCヒカリで使えるかは公式で確認。",
            "【通常】2年バリューパック月額：ファミリー5,610円／マンション4,180円（TNC光も同額）。契約事務手数料3,300円。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の会社に不満はない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で、使いやすいところはどんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「番号を取るのが面倒」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「事業者変更承諾番号は、今の事業者から取ります。有効は15日です。取る時期や手順を、一緒に確かめましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「縛りが気になる」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「@T COMヒカリは2年単位の自動更新で、更新期間（24〜26ヶ月目）以外に解約すると解除料がかかります。今の契約の更新時期も、あわせて見てみませんか。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①今の事業者から事業者変更承諾番号を取る（有効15日）②契約名義がわかる書類を用意してWebで手続き③自分で接続設定。",
            "TNC光は、専用の書類で手続きする。",
            "更新期間（24〜26ヶ月目）以外の解約・変更は解除料：ファミリー3,300円／マンション2,200円（TNC光も同額）。",
            "【キャンペーン・2026/12/3】TLCポイント ファミリー5万／マンション2万（転用・事業者変更も対象。2年バリューパック加入・法人名義は対象外など条件あり）。",
            "10ギガは事業者変更不可。TNC光の特典（スタート割など）は新規のみ対象。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-tcom-promo",
        "label": "@T COM（アットティーコム）ヒカリ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-ryokin",
        "label": "@T COM 料金表（N）2026/08/01時点",
        "url": "https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-10g",
        "label": "@T COMヒカリ 10ギガ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/10g/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tcom-collabo",
        "label": "@T COM 事業者変更 公式",
        "url": "https://www.t-com.ne.jp/promo/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-hikari",
        "label": "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/hikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-price",
        "label": "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/price.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-campaign",
        "label": "TNCヒカリ キャンペーン（箱のcurlは403）",
        "url": "https://www.tnc.ne.jp/tnchikari/campaign.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-collabo",
        "label": "TNCヒカリ 事業者変更（箱のcurlは403。2026/12/3にWebFetchで確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-notice",
        "label": "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）",
        "url": "https://www.tnc.ne.jp/hikari/images/notice.pdf",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線が光コラボか、フレッツ光かを聞いた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "今の契約の更新時期・解約条件を聞いた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-4",
        "label": "事業者変更承諾番号の取り方と有効15日を説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "月額（ファミリー5,610円／マンション4,180円）と手数料3,300円を説明できる → 章3・章4へ"
      },
      {
        "id": "talk-6",
        "label": "更新期間以外の解除料を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "10ギガは事業者変更できないことを知っている",
        "relatedChapterId": "ch-comparison"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-8-q1",
        "aspect": "問1",
        "question": "「事業者変更」とは、どういう切り替えですか。",
        "choices": [
          "フレッツ光から光コラボへ",
          "ドコモ光などの光コラボから、別の光コラボへ",
          "新しく回線を引く",
          "光回線からホームルーターへ"
        ],
        "answerIndex": 1,
        "explanation": "事業者変更は光コラボ同士の乗り換えで、工事なしで切り替えられます。フレッツ光からの切り替えは転用です。"
      },
      {
        "id": "prod-4-8-q2",
        "aspect": "問2",
        "question": "事業者変更承諾番号は、どこで取りますか。",
        "choices": [
          "NTT東西",
          "今の事業者",
          "お店の管理会社",
          "スマホの会社"
        ],
        "answerIndex": 1,
        "explanation": "事業者変更承諾番号は今の事業者から取ります。有効は15日です。転用承諾番号はNTT東西で取ります。"
      },
      {
        "id": "prod-4-8-q3",
        "aspect": "問3",
        "question": "@T COMヒカリの10ギガについて、正しいのはどれですか。",
        "choices": [
          "事業者変更でも切り替えられる",
          "事業者変更では受け付けていない",
          "工事はいらない",
          "TNC光にも10ギガがある"
        ],
        "answerIndex": 1,
        "explanation": "10ギガは事業者変更・転用では受け付けておらず、新規のみです。TNC光の公式には10ギガの記載がありません。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "今、ドコモ光などの光コラボ（フレッツの設備を使うサービス）をお使いのお店",
        "工事なしで、回線の契約先を切り替えたいお店",
        "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光をお使いの場合（転用の商材で案内）",
        "これから新しく回線を引く場合（新規の商材で案内）",
        "10ギガにしたい場合（10ギガは事業者変更では受け付けていない）"
      ]
    },
    "faqs": [
      {
        "question": "「今の会社に不満はない」",
        "counterTalk": "「そうなんですね。今の回線で、使いやすいところはどんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「番号を取るのが面倒」",
        "counterTalk": "「事業者変更承諾番号は、今の事業者から取ります。有効は15日です。取る時期や手順を、一緒に確かめましょう。」"
      },
      {
        "question": "「縛りが気になる」",
        "counterTalk": "「@T COMヒカリは2年単位の自動更新で、更新期間（24〜26ヶ月目）以外に解約すると解除料がかかります。今の契約の更新時期も、あわせて見てみませんか。」"
      }
    ]
  },
  "prod-4-12": {
    "productName": "TCOM光・TNC光 新規（10G）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "TCOM光と@T COMヒカリは同じ商材です。この項目は10ギガの新規です。1ギガ（ファミリー5,610円／マンション4,180円）より月額が高く、契約解除料も4,400円です。TNCヒカリの公式に10ギガの記載はありません。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "service",
                "label": "サービス",
                "align": "left"
              },
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "value2y",
                "label": "2年バリューパック（N）",
                "align": "right"
              },
              {
                "key": "normal",
                "label": "通常プラン（N）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "10ギガ（最大概ね10Gbps・ベストエフォート・IPoE方式のみ）。TCOM光＝@T COMヒカリ",
                "rows": [
                  {
                    "cells": {
                      "service": "@T COMヒカリ 10ギガ",
                      "housing": "ファミリー",
                      "value2y": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin",
                          "s-tcom-10g"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 7810,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "@T COMヒカリ 10ギガ",
                      "housing": "マンション",
                      "value2y": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "料金表ではファミリーと同額。10ギガページの料金表ではマンション欄が空欄のまま（対応表）"
                      },
                      "normal": {
                        "amountYen": 7810,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ",
                      "housing": "10ギガ",
                      "value2y": {
                        "amountYen": null,
                        "tax": "不明",
                        "unit": "月",
                        "status": "official_check",
                        "sourceIds": [
                          "s-tnc-price",
                          "s-tnc-hikari"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNCの料金ページ・重要事項に10ギガの記載なし（2026/12/3確認）。『TNC光 10G』があるかは公式で確認"
                      },
                      "normal": {
                        "amountYen": null,
                        "tax": "不明",
                        "unit": "月",
                        "status": "official_check",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "記載なし"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "10ギガ対応ルーター（公式：Wi-Fi7、PA-7200D8BE）550円/月。初回新規で最大2カ月無料、返却なしは端末保証金21,000円（公式・対応表）。",
              "契約解除料は4,400円（1ギガのファミリー3,300円／マンション2,200円より高い）。2年単位の自動更新、更新期間は24〜26カ月目。",
              "提供エリアは東京・神奈川・千葉・埼玉、大阪・京都・愛知・静岡などの一部（公式）。",
              "一般向けページでは他社からの転用・事業者変更は受付なし。10ギガの重要事項（西日本版 202512）では、@T COMのフレッツ光コース・ドコモ光［@T COM］利用中の方に限り転用・事業者変更が可能と記載。例外は手続き時に公式で確認。",
              "service.t-com.ne.jp の10ギガ料金ページ（https://service.t-com.ne.jp/net/tcomhikari/price/10g）は箱から403で未確認。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は事務手数料3,300円＋工事費（代表例22,000円）＋ルーター550円/月です。工事費割引後の計算は公式の23回分割に基づきます。『実質0円』とは書きません。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "新規工事費（派遣あり・屋内配線新設／代表例）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-10g",
                  "s-tcom-promo",
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "10ギガも同じ代表例（対応表・料金表）。23回払いなら初回1,188円＋946円×22回"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】基本工事費（最大22,000円）を23回割引。23回払いなら公式の分割額と同額を割り引く計算（初回1,188円・以降946円×22回）。一括払いでも割引合計は同じだが23回に分かれる。途中解約は残額一括。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】基本工事費の割引（公式表記の『実質0円』は使わず、工事費割引と書く）",
                "kind": "monthly_discount",
                "period": "終了日の記載なし（2026/12/3確認）",
                "timing": "新規工事費相当分を月額利用料から23回に分けて割引。一括払いでも割引回数は23回",
                "conditions": [
                  "対象は新規の基本工事費。転用・事業者変更の原則工事なし案件には載せない",
                  "申込月の翌月を1カ月目とし、6カ月目末までに開通しない場合は適用されないことがある",
                  "既存の@T COMプロバイダ利用者が新規で申し込む場合は対象外",
                  "土休日・夜間の追加工事費、オプション初期費用は対象外で別途",
                  "途中解約や他コース変更時は工事費の残額を一括",
                  "お1人様1回限り"
                ]
              }
            },
            {
              "item": "新規工事費（派遣あり・屋内配線新設なし）",
              "normal": {
                "amountYen": 11660,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tcom-10g"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "同じ23回の工事費割引の対象として扱う計算（合計11,660円）。適用の細部は公式で確認。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】基本工事費の割引（公式表記の『実質0円』は使わず、工事費割引と書く）",
                "kind": "monthly_discount",
                "period": "終了日の記載なし（2026/12/3確認）",
                "timing": "新規工事費相当分を月額利用料から23回に分けて割引。一括払いでも割引回数は23回",
                "conditions": [
                  "対象は新規の基本工事費。転用・事業者変更の原則工事なし案件には載せない",
                  "申込月の翌月を1カ月目とし、6カ月目末までに開通しない場合は適用されないことがある",
                  "既存の@T COMプロバイダ利用者が新規で申し込む場合は対象外",
                  "土休日・夜間の追加工事費、オプション初期費用は対象外で別途",
                  "途中解約や他コース変更時は工事費の残額を一括",
                  "お1人様1回限り"
                ]
              }
            },
            {
              "item": "新規工事費（派遣なし）",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tcom-10g"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-10g"
                ],
                "checkedDate": "2026-12-03",
                "note": "派遣なし3,300円が23回割引の対象かは公式で確認"
              }
            },
            {
              "item": "10ギガ対応ルーターレンタル",
              "normal": {
                "amountYen": 550,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-10g"
                ],
                "checkedDate": "2026-12-03",
                "note": "初回新規は最大2カ月無料（公式）。返却なしは端末保証金21,000円"
              },
              "afterCampaign": {
                "text": "初回新規は最大2カ月無料（公式）。3カ月目以降は550円/月。無料期間の条件の細部は公式で確認。",
                "status": "confirmed"
              }
            },
            {
              "item": "TLCポイント（ポイント進呈）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-10g"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】回線新規：ファミリー60,000 TLCポイント／マンション30,000 TLCポイント。初期費用から差し引いた実額としては計算しない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】TLCポイント特典（10ギガ）",
                "kind": "other",
                "period": "終了日の記載なし（2026/12/3確認）",
                "timing": "開通月を1カ月目として7カ月目下旬に進呈（1ギガと同じ公式の進呈時期。10ギガ固有の時期差は公式で確認）",
                "conditions": [
                  "回線新規・2年バリューパックが対象",
                  "90日以内開通等の条件あり。法人名義はTLC会員に入会不可",
                  "ぐるポ経由でも対象（2026/12/3 りくさん確認）"
                ]
              }
            }
          ]
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。@T COMヒカリ公式（2026/12/5確認）に、3つのスマホ側割引が載っています。対象プランの細部は各社公式で確認してください。UQ公式の自宅セット割の対象一覧（2026/12/15確認）には@T COMヒカリはあり、TNCヒカリの名前はありません。TNCヒカリでの可否はTNC公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "LIBMO×光セット割",
            "targetMobiles": [
              "LIBMO（格安SIM）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大220円。最大5回線、合計最大1,100円/月（@T COMヒカリ公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "LIBMOの月額料金からの割引（公式）",
              "対象プラン・申し込み方法の細部は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQモバイル 自宅セット割",
            "targetMobiles": [
              "UQ mobile"
            ],
            "discount": {
              "amountYen": 858,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "@T COMヒカリ公式の表記は1回線あたり最大858円。UQ公式（2026/12/15確認）ではトクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。商談前にUQ公式で最新を確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ mobileの月額料金からの割引（公式）",
              "UQ公式の対象サービス一覧に「@T COM（アットティーコム）ヒカリ」が載っている。「ネット＋電話」を同じプロバイダで申し込むことが条件（UQ公式）",
              "UQ公式の対象サービス一覧（2026/12/15確認）にTNCヒカリの名前はない"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン",
              "離れて暮らす50歳以上の家族も対象と@T COM公式に記載"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大1,100円。最大10回線、合計最大11,000円/月（@T COMヒカリ公式）。プランにより額は異なるためau公式でも確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "auの月額料金からの割引（公式）",
              "対象プラン・ネット＋電話条件の細部はauスマートバリュー公式で確認"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "10ギガも同じ3つのセット割に対応と@T COMヒカリ10ギガの公式ページに記載あり（2026/12/15確認）。auとUQ mobileは「ネット＋電話」が条件。"
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。社内の起票・連携の詳細は社内確認です。一般向けには新規のみで、他社からの転用・事業者変更は受付なし（公式）。例外は手続き時に公式で確認。"
        },
        {
          "type": "bullets",
          "items": [
            "電話またはWebで手続きする（オペレーターがエリア確認）",
            "回線工事",
            "接続設定"
          ],
          "title": "公式の10ギガ新規の流れ"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字は公式または対応表に根拠があるものだけです。https://service.t-com.ne.jp/net/tcomhikari/price/10g は箱から403のため未確認です。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "@T COM（アットティーコム）ヒカリ 公式（確認日 2026-12-05） https://www.t-com.ne.jp/promo/tcomhikari/",
            "@T COM 料金表（N）2026/08/01時点（確認日 2026-12-05） https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
            "@T COMヒカリ 10ギガ 公式（確認日 2026-12-03） https://www.t-com.ne.jp/promo/tcomhikari/10g/",
            "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/",
            "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/price.html"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：TNCに10ギガがあるか（TNC公式が開けず未確認）／10ギガページのマンション欄空欄と料金表の関係／転用・事業者変更の例外（10ギガは他社からの事業者変更を受け付けていないと@T COM公式に記載）／service.t-com.ne.jpの10G料金ページ（ブラウザ要）。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "これから新しく回線を引くお店で、通信速度の大きいプランに関心があるお店",
            "提供エリア（東京・神奈川・千葉・埼玉、大阪・京都・愛知・静岡などの一部）にあるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（10ギガは転用・事業者変更では受け付けていない）",
            "提供エリアの外にあるお店",
            "TNC光を希望する場合（TNC光の公式に10ギガの記載はない）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店では、ネットをどんなことにお使いですか。」",
            "「今、お店にネットの回線はありますか。」",
            "「お店の住所は、10ギガの提供エリアに入っているかご存じですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「@T COMヒカリの10ギガは、通信速度が最大概ね10Gbps（ベストエフォート）のプランです。新しく回線を引く場合だけの受付です。」"
        },
        {
          "type": "talk",
          "body": "「お店の使い方に、1ギガと10ギガのどちらが合いそうか、一緒に見てみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "1ギガとの違い：10ギガは新規のみの受付で、他社からの転用・事業者変更は受け付けていない。",
            "解除料も違う：10ギガは更新期間（24〜26ヶ月目）以外の解約・変更で契約解除料4,400円（1ギガより高い）。",
            "【通常】2年バリューパック月額：ファミリー・マンションとも6,380円（通常プラン7,810円）。10ギガ対応ルーター550円/月。",
            "IPoE方式のみ。TNC光の公式に10ギガの記載はなし。",
            "セット割：あり。@T COMヒカリ10ギガの公式ページに「3つのスマホセット割引に対応」と記載（auスマートバリュー・UQモバイル自宅セット割・LIBMO×光セット割。どれもスマホ側の割引）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「10ギガまではいらない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。お店では、ネットをどんなことにお使いですか。1ギガのプランもありますので、比べてみるだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線から切り替えたい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「10ギガは、新しく回線を引く場合だけの受付です。今の回線から工事なしで切り替えたい場合は、1ギガの転用や事業者変更があります。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「ルーターの料金もかかるの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「10ギガ対応ルーターが550円/月かかります。月額とあわせて、合計でどれくらいになるか一緒に見てみませんか。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "2年単位の自動更新。更新期間（24〜26ヶ月目）以外の解約・変更は契約解除料4,400円。",
            "【キャンペーン・2026/12/3】回線新規でTLCポイント ファミリー6万／マンション3万（法人名義は対象外など条件あり）。",
            "【キャンペーン・2026/12/3】基本工事費（最大22,000円）を23回割引。途中でやめたときは残りを一括。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-tcom-promo",
        "label": "@T COM（アットティーコム）ヒカリ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-ryokin",
        "label": "@T COM 料金表（N）2026/08/01時点",
        "url": "https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-10g",
        "label": "@T COMヒカリ 10ギガ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/10g/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tcom-collabo",
        "label": "@T COM 事業者変更 公式",
        "url": "https://www.t-com.ne.jp/promo/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-hikari",
        "label": "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/hikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-price",
        "label": "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/price.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-campaign",
        "label": "TNCヒカリ キャンペーン（箱のcurlは403）",
        "url": "https://www.tnc.ne.jp/tnchikari/campaign.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-collabo",
        "label": "TNCヒカリ 事業者変更（箱のcurlは403。2026/12/3にWebFetchで確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-notice",
        "label": "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）",
        "url": "https://www.tnc.ne.jp/hikari/images/notice.pdf",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店でネットを何に使っているかを聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "お店の住所が10ギガの提供エリアか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "10ギガは新規のみ、と説明できる",
        "relatedChapterId": "ch-comparison"
      },
      {
        "id": "talk-5",
        "label": "月額6,380円と10ギガ対応ルーター550円/月を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-6",
        "label": "工事費の23回割引（途中でやめたときは残りを一括）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "解除料4,400円を伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-12-q1",
        "aspect": "問1",
        "question": "@T COMヒカリの10ギガは、どの手続きで受け付けていますか。",
        "choices": [
          "新規のみ",
          "転用のみ",
          "事業者変更のみ",
          "どれでも"
        ],
        "answerIndex": 0,
        "explanation": "10ギガは新規のみで、他社からの転用・事業者変更は受け付けていません。"
      },
      {
        "id": "prod-4-12-q2",
        "aspect": "問2",
        "question": "10ギガの更新期間以外の契約解除料はいくらですか。",
        "choices": [
          "2,200円",
          "3,300円",
          "4,400円",
          "解除料はない"
        ],
        "answerIndex": 2,
        "explanation": "10ギガは4,400円で、1ギガ（ファミリー3,300円／マンション2,200円）より高いです。"
      },
      {
        "id": "prod-4-12-q3",
        "aspect": "問3",
        "question": "10ギガの基本工事費の割引について、正しく伝えるのはどれですか。",
        "choices": [
          "「工事費は無料です」",
          "「基本工事費（最大22,000円）を23回割引で、途中でやめたときは残りを一括です」",
          "「いつやめても払うものはありません」",
          "何も言わない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】基本工事費（最大22,000円）を23回割引、途中でやめたときは残りを一括です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "これから新しく回線を引くお店で、通信速度の大きいプランに関心があるお店",
        "提供エリア（東京・神奈川・千葉・埼玉、大阪・京都・愛知・静岡などの一部）にあるお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（10ギガは転用・事業者変更では受け付けていない）",
        "提供エリアの外にあるお店",
        "TNC光を希望する場合（TNC光の公式に10ギガの記載はない）"
      ]
    },
    "faqs": [
      {
        "question": "「10ギガまではいらない」",
        "counterTalk": "「そうなんですね。お店では、ネットをどんなことにお使いですか。1ギガのプランもありますので、比べてみるだけでも大丈夫です。」"
      },
      {
        "question": "「今の回線から切り替えたい」",
        "counterTalk": "「10ギガは、新しく回線を引く場合だけの受付です。今の回線から工事なしで切り替えたい場合は、1ギガの転用や事業者変更があります。」"
      },
      {
        "question": "「ルーターの料金もかかるの？」",
        "counterTalk": "「10ギガ対応ルーターが550円/月かかります。月額とあわせて、合計でどれくらいになるか一緒に見てみませんか。」"
      }
    ]
  },
  "prod-4-3": {
    "productName": "TCOM光・TNC光 新規（1G）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "TCOM光と@T COMヒカリは同じ商材です。新規は光回線を新たに引く手続きで、工事（立会い）が必要です。フレッツ光利用中なら転用、光コラボ利用中なら事業者変更です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "service",
                "label": "サービス",
                "align": "left"
              },
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "value2y",
                "label": "2年バリューパック（N）",
                "align": "right"
              },
              {
                "key": "normal",
                "label": "通常プラン（N）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大1Gbps・ベストエフォート）。TCOM光＝@T COMヒカリ（同じ商材。名称は@T COMヒカリで統一）",
                "rows": [
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "ファミリー（戸建）",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "マンション（集合住宅）",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ（静岡県内のNTT西日本フレッツ光ネクストエリア）",
                      "housing": "ファミリー",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）。箱のcurlは403"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ",
                      "housing": "マンション",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。2年バリューパック（N）は24カ月単位の自動更新。更新期間は24〜26カ月目。",
              "契約解除料（更新期間以外）：ファミリー3,300円／マンション2,200円（@T COM公式・TNCも同額、2026/12/3確認）。",
              "フレッツ光コース（プロバイダのみ。別途NTTへ回線料）は料金表にあるが、本商材の主対象かは社内確認のため表の本体には入れていない。",
              "TNC公式は箱からHTTP 403のため、研修前にブラウザでの再確認を推奨。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は事務手数料3,300円＋工事費（代表例：派遣・屋内配線新設22,000円）です。工事費割引後の金額は、公式の分割額と『23回割引』だけを使って計算しています。『実質0円』とは書きません。土休日・夜間工事費は別途です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tnc-notice"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする@T COM公式特典は確認していない。TNCの手数料割引はPDF未取得のため金額は出さず公式で確認"
              }
            },
            {
              "item": "新規工事費（派遣あり・屋内配線を新設する場合／代表例）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo",
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "一括払い22,000円。23回払いなら初回1,188円＋2回目以降946円×22回（合計22,000円）。公式の代表例"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】基本工事費相当分を月額から23回割引。23回払いを選んだ場合、公式FAQによると各回の請求額と割引額は同額（初回1,188円・以降946円×22回が割引される計算）。一括払いでも割引の合計は同じ22,000円だが、割引は23回に分かれるため各月の請求と割引は一致しない。途中解約時は残額を一括。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】基本工事費の割引（公式表記の『実質0円』は使わず、工事費割引と書く）",
                "kind": "monthly_discount",
                "period": "終了日の記載なし（2026/12/3確認）",
                "timing": "新規工事費相当分を月額利用料から23回に分けて割引。一括払いでも割引回数は23回",
                "conditions": [
                  "対象は新規の基本工事費。転用・事業者変更の原則工事なし案件には載せない",
                  "申込月の翌月を1カ月目とし、6カ月目末までに開通しない場合は適用されないことがある",
                  "既存の@T COMプロバイダ利用者が新規で申し込む場合は対象外",
                  "土休日・夜間の追加工事費、オプション初期費用は対象外で別途",
                  "途中解約や他コース変更時は工事費の残額を一括",
                  "お1人様1回限り"
                ]
              }
            },
            {
              "item": "新規工事費（派遣あり・屋内配線を新設しない場合）",
              "normal": {
                "amountYen": 11660,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo",
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "23回払いなら初回528円＋506円×22回（合計11,660円）"
              },
              "afterCampaign": {
                "text": "同じ工事費割引（23回）の対象（公式は『最大22,000円の基本工事費』と記載）。23回払いなら公式の分割額（初回528円＋506円×22回）と同額を割り引く計算。合計割引11,660円。適用可否の細部は公式で確認。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】基本工事費の割引（公式表記の『実質0円』は使わず、工事費割引と書く）",
                "kind": "monthly_discount",
                "period": "終了日の記載なし（2026/12/3確認）",
                "timing": "新規工事費相当分を月額利用料から23回に分けて割引。一括払いでも割引回数は23回",
                "conditions": [
                  "対象は新規の基本工事費。転用・事業者変更の原則工事なし案件には載せない",
                  "申込月の翌月を1カ月目とし、6カ月目末までに開通しない場合は適用されないことがある",
                  "既存の@T COMプロバイダ利用者が新規で申し込む場合は対象外",
                  "土休日・夜間の追加工事費、オプション初期費用は対象外で別途",
                  "途中解約や他コース変更時は工事費の残額を一括",
                  "お1人様1回限り"
                ]
              }
            },
            {
              "item": "新規工事費（派遣工事なし）",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo",
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "既に光回線の設備がある場合の代表例。分割払いの公式欄は「-」"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "公式の特典は『最大22,000円の基本工事費』。派遣なし3,300円が23回割引の対象かは公式で確認"
              }
            },
            {
              "item": "光回線再利用の場合の工事費（料金表）",
              "normal": {
                "amountYen": 18260,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "@T COM料金表（2026/08/01時点）"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "この区分が23回割引の対象かは公式で確認"
              }
            },
            {
              "item": "TLCポイント（月額の値引きではなくポイント進呈）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】回線新規：ファミリー50,000 TLCポイント／マンション20,000 TLCポイント。開通月を1カ月目とし7カ月目下旬に進呈。初期費用から差し引いた実額としては計算しない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】TLCポイント特典（1ギガ）",
                "kind": "other",
                "period": "終了日の記載なし（2026/12/3確認）。公式ページ内の「2024年10月20日まで5,000円分増額」は古い表記のため使わない",
                "timing": "開通月を1カ月目として、7カ月目の下旬にTLCポイントを進呈（公式）。1ポイント1円相当で月額支払いや他ポイント交換に使える",
                "conditions": [
                  "回線新規および転用・事業者変更が対象（公式表）。この項目は新規（1G）",
                  "2年バリューパックの申し込みが対象",
                  "申込日から90日以内の開通、利用開始後4カ月以内の口座またはクレジットカード払い、4カ月目末日時点でTLC会員IDがあること",
                  "法人名義はTLC会員に入会できない（特典対象外となる可能性）",
                  "お1人様1回限り。料金や工事費分割の支払いに滞りがある場合は対象外",
                  "TLCポイント特典がTNCヒカリにもあるかは、TNC公式に記載がなく公式で確認",
                  "ぐるポ経由でも対象（2026/12/3 りくさん確認）"
                ]
              }
            },
            {
              "item": "TNCヒカリ 安心TO快適スタート割（新規のみ）",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "月",
                "status": "official_check",
                "sourceIds": [
                  "s-tnc-hikari"
                ],
                "checkedDate": "2026-12-03",
                "note": "適用期間終了後の月額はファミリー5,610円・マンション4,180円とTNC公式に記載"
              },
              "afterCampaign": {
                "text": "新規のみ対象（転用・事業者変更は対象外）。他社の解約違約金を最大10,000円分キャッシュバック（条件あり：2年以上の継続利用、手続きから3カ月以内の利用開始、明細を添えた申請）。月額割引額・工事費分割相当の割引・事務手数料割引の金額は、重要事項PDFが箱から403で未取得のため出さず『公式で確認』（ブラウザで https://www.tnc.ne.jp/hikari/images/notice.pdf を確認）。",
                "status": "official_check"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】TNCヒカリ 安心TO快適スタート割",
                "kind": "other",
                "period": "終了日は公式で確認",
                "conditions": [
                  "新たに光回線を申し込む方が対象（転用・事業者変更は対象外）",
                  "月額割引などの金額条件はPDF未取得のため公式で確認"
                ]
              }
            }
          ]
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。@T COMヒカリ公式（2026/12/5確認）に、3つのスマホ側割引が載っています。対象プランの細部は各社公式で確認してください。UQ公式の自宅セット割の対象一覧（2026/12/15確認）には@T COMヒカリはあり、TNCヒカリの名前はありません。TNCヒカリでの可否はTNC公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "LIBMO×光セット割",
            "targetMobiles": [
              "LIBMO（格安SIM）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大220円。最大5回線、合計最大1,100円/月（@T COMヒカリ公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "LIBMOの月額料金からの割引（公式）",
              "対象プラン・申し込み方法の細部は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQモバイル 自宅セット割",
            "targetMobiles": [
              "UQ mobile"
            ],
            "discount": {
              "amountYen": 858,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "@T COMヒカリ公式の表記は1回線あたり最大858円。UQ公式（2026/12/15確認）ではトクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。商談前にUQ公式で最新を確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ mobileの月額料金からの割引（公式）",
              "UQ公式の対象サービス一覧に「@T COM（アットティーコム）ヒカリ」が載っている。「ネット＋電話」を同じプロバイダで申し込むことが条件（UQ公式）",
              "UQ公式の対象サービス一覧（2026/12/15確認）にTNCヒカリの名前はない"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン",
              "離れて暮らす50歳以上の家族も対象と@T COM公式に記載"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大1,100円。最大10回線、合計最大11,000円/月（@T COMヒカリ公式）。プランにより額は異なるためau公式でも確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "auの月額料金からの割引（公式）",
              "対象プラン・ネット＋電話条件の細部はauスマートバリュー公式で確認"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。社内の起票・連携の詳細は社内確認です。開通まで最短14日〜2カ月（公式）。"
        },
        {
          "type": "bullets",
          "items": [
            "Webで手続き（公式：クレジットカード必須。デビット・プリペイドは不可）",
            "工事日の調整（立会いが必要。設備により不要な場合あり）",
            "ご契約内容確認書の送付",
            "工事（NTT工事業者が宅内へ引き込み。立会い）",
            "自分で接続設定"
          ],
          "title": "公式の新規の流れ（@T COMヒカリ）"
        },
        {
          "type": "bullets",
          "items": [
            "手続き → 登録完了のお知らせ → NTT西日本の工事（立会い） → 接続設定",
            "工事費最大22,000円＋契約事務手数料3,300円（TNC料金ページ）"
          ],
          "title": "TNCヒカリの新規（TNC公式、2026/12/3 WebFetch）"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字は公式または対応表に根拠があるものだけです。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "@T COM（アットティーコム）ヒカリ 公式（確認日 2026-12-05） https://www.t-com.ne.jp/promo/tcomhikari/",
            "@T COM 料金表（N）2026/08/01時点（確認日 2026-12-05） https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
            "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/",
            "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/price.html",
            "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/images/notice.pdf"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：派遣なし3,300円・光回線再利用18,260円が工事費割引の対象か／TNCスタート割のPDF金額（https://www.tnc.ne.jp/hikari/images/notice.pdf はブラウザ要）／TNCへのTLCポイントの有無。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "新しくお店を開く、または引っ越して、これから回線を引くお店",
            "フレッツ光でも光コラボでもない回線（ケーブルテレビなど）から、新しく切り替えたいお店",
            "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光をお使いの場合（転用の商材で案内）",
            "今ドコモ光などの光コラボをお使いの場合（事業者変更の商材で案内）",
            "工事の立ち会いが難しい、開業までの日数が短い場合（開通まで最短14日〜2ヶ月）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店にネットの回線はありますか。」",
            "「お店を開ける日は、いつごろですか。」",
            "「工事の立ち会いに出られる日はありますか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「新しくお店を開かれるんですね。おめでとうございます。ネットの準備は、もうお済みですか。」"
        },
        {
          "type": "talk",
          "body": "「@T COMヒカリは、フレッツ光回線とプロバイダがセットになった光回線です。新しく引く場合は、工事の立ち会いがあります。」"
        },
        {
          "type": "talk",
          "body": "「開通までは最短14日〜2ヶ月です。お店を開ける日に間に合うか、一緒に確かめてみませんか。今日は聞くだけでも大丈夫です。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "新規は、工事（立ち会い）をして新しく回線を引く形。転用・事業者変更は工事なしで切り替えられる点が違う。",
            "TNC光は同じ会社のTNCヒカリ（静岡県内のNTT西エリア）。@T COMヒカリは全国（離島など一部を除く）。最大1Gbps（ベストエフォート）。",
            "セット割：あり。auスマートバリュー・UQ自宅セット割・LIBMO×光セット割に対応、と公式に記載。どれもスマホ側の割引（リサーチ資料：auスマートバリュー1,100円、UQモバイル自宅セット割858円、LIBMO×光セット割220円）。UQ公式（2026/12/15確認）では今のプラン（トクトクプラン2など）は1,100円/月。UQ公式の対象一覧にTNCヒカリの名前はなく、TNCヒカリで使えるかは公式で確認。",
            "【通常】2年バリューパック月額：ファミリー5,610円／マンション4,180円（TNC光も同額）。契約事務手数料3,300円。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事の立ち会いが大変」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうですよね。流れは、Webで手続き→工事日の調整→確認書の送付→工事（立ち会い）→ご自分で接続設定、です。工事日はお店の都合に合わせて調整します。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「開業に間に合うか心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「開通までは最短14日〜2ヶ月です。開ける日をお聞きして、間に合いそうか一緒に確かめましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「初期費用が気になる」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「工事費（派遣・屋内配線新設）は22,000円です。工事費割引があり、途中でやめたときは残りを一括でのお支払いです。土休日・夜間の工事費や、オプションの初期費用は別途かかります。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "新規の手続きはクレジットカードが必要（Web）。",
            "2年単位の自動更新。更新期間（24〜26ヶ月目）以外の解約・変更は解除料：ファミリー3,300円／マンション2,200円（TNC光も同額）。",
            "【キャンペーン・2026/12/3】TLCポイント ファミリー5万／マンション2万（法人名義は対象外など条件あり）。",
            "【キャンペーン・2026/12/3】工事費は23回割引（途中でやめたときは残りを一括）。TNC光はスタート割（条件あり）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-tcom-promo",
        "label": "@T COM（アットティーコム）ヒカリ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-ryokin",
        "label": "@T COM 料金表（N）2026/08/01時点",
        "url": "https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-10g",
        "label": "@T COMヒカリ 10ギガ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/10g/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tcom-collabo",
        "label": "@T COM 事業者変更 公式",
        "url": "https://www.t-com.ne.jp/promo/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-hikari",
        "label": "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/hikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-price",
        "label": "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/price.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-campaign",
        "label": "TNCヒカリ キャンペーン（箱のcurlは403）",
        "url": "https://www.tnc.ne.jp/tnchikari/campaign.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-collabo",
        "label": "TNCヒカリ 事業者変更（箱のcurlは403。2026/12/3にWebFetchで確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-notice",
        "label": "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）",
        "url": "https://www.tnc.ne.jp/hikari/images/notice.pdf",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線の有無と、お店を開ける日を聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "新規・転用・事業者変更のどれか確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-4",
        "label": "新規の流れ（Webで手続き→工事日調整→確認書→工事→接続設定）を説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "工事費22,000円と、23回割引（途中でやめたときは残りを一括）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "更新期間以外の解除料を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "クレジットカードが必要なことを伝えた",
        "relatedChapterId": "ch-flow"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-3-q1",
        "aspect": "問1",
        "question": "@T COMヒカリの新規で、開通までの目安はどれですか。",
        "choices": [
          "当日",
          "3日",
          "最短14日〜2ヶ月",
          "半年"
        ],
        "answerIndex": 2,
        "explanation": "新規は開通まで最短14日〜2ヶ月です。お店を開ける日を聞いて、間に合うか一緒に確かめます。"
      },
      {
        "id": "prod-4-3-q2",
        "aspect": "問2",
        "question": "新規の工事費割引について、正しく伝えるのはどれですか。",
        "choices": [
          "「工事費はかかりません」",
          "「工事費は23回割引で、途中でやめたときは残りを一括でのお支払いです」",
          "「いつやめても追加はありません」",
          "説明しない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】工事費は23回割引で、途中でやめたときは残りを一括です。無料に聞こえる言い方はしません。"
      },
      {
        "id": "prod-4-3-q3",
        "aspect": "問3",
        "question": "新規のWebでの手続きで、必要になるものはどれですか。",
        "choices": [
          "転用承諾番号",
          "クレジットカード",
          "事業者変更承諾番号",
          "何もいらない"
        ],
        "answerIndex": 1,
        "explanation": "新規はWebで手続きし、クレジットカードが必要です。承諾番号は転用・事業者変更のときに使います。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "新しくお店を開く、または引っ越して、これから回線を引くお店",
        "フレッツ光でも光コラボでもない回線（ケーブルテレビなど）から、新しく切り替えたいお店",
        "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光をお使いの場合（転用の商材で案内）",
        "今ドコモ光などの光コラボをお使いの場合（事業者変更の商材で案内）",
        "工事の立ち会いが難しい、開業までの日数が短い場合（開通まで最短14日〜2ヶ月）"
      ]
    },
    "faqs": [
      {
        "question": "「工事の立ち会いが大変」",
        "counterTalk": "「そうですよね。流れは、Webで手続き→工事日の調整→確認書の送付→工事（立ち会い）→ご自分で接続設定、です。工事日はお店の都合に合わせて調整します。」"
      },
      {
        "question": "「開業に間に合うか心配」",
        "counterTalk": "「開通までは最短14日〜2ヶ月です。開ける日をお聞きして、間に合いそうか一緒に確かめましょう。」"
      },
      {
        "question": "「初期費用が気になる」",
        "counterTalk": "「工事費（派遣・屋内配線新設）は22,000円です。工事費割引があり、途中でやめたときは残りを一括でのお支払いです。土休日・夜間の工事費や、オプションの初期費用は別途かかります。」"
      }
    ]
  },
  "prod-4-2": {
    "productName": "TCOM光・TNC光 転用（1G）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "TCOM光と@T COM（アットティーコム）ヒカリは同じ商材です。名称は@T COMヒカリでそろえます（フォルダ名は一覧どおり）。TNC光は同じTOKAIコミュニケーションズのTNCヒカリで、提供エリアは静岡県内のNTT西日本フレッツ光ネクストエリアです。転用は、フレッツ光（NTT東西と直接契約）から工事なしで切り替える手続きです。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "service",
                "label": "サービス",
                "align": "left"
              },
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "value2y",
                "label": "2年バリューパック（N）",
                "align": "right"
              },
              {
                "key": "normal",
                "label": "通常プラン（N）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大1Gbps・ベストエフォート）。TCOM光＝@T COMヒカリ（同じ商材。名称は@T COMヒカリで統一）",
                "rows": [
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "ファミリー（戸建）",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "@T COMヒカリ",
                      "housing": "マンション（集合住宅）",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-promo",
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tcom-ryokin"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "税込。料金表2026/08/01時点"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ（静岡県内のNTT西日本フレッツ光ネクストエリア）",
                      "housing": "ファミリー",
                      "value2y": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）。箱のcurlは403"
                      },
                      "normal": {
                        "amountYen": 7040,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  },
                  {
                    "cells": {
                      "service": "TNCヒカリ",
                      "housing": "マンション",
                      "value2y": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      },
                      "normal": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-tnc-price"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "TNC料金ページ（2026/12/3 WebFetch）"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。2年バリューパック（N）は24カ月単位の自動更新。更新期間は24〜26カ月目。",
              "契約解除料（更新期間以外）：ファミリー3,300円／マンション2,200円（@T COM公式・TNCも同額、2026/12/3確認）。",
              "フレッツ光コース（プロバイダのみ。別途NTTへ回線料）は料金表にあるが、本商材の主対象かは社内確認のため表の本体には入れていない。",
              "TNC公式は箱からHTTP 403のため、研修前にブラウザでの再確認を推奨。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "転用は品目変更がなければ工事は原則ありません。かかるのは契約事務手数料3,300円です。基本工事費の23回割引は新規工事費が対象のため、この項目には載せていません。TLCポイントは初期費用の値引きではなく、後からの進呈です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin"
                ],
                "checkedDate": "2026-12-05",
                "note": "@T COM料金表の初期費用。転用専用の別手数料があるかは公式に個別記載がなく公式で確認"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-ryokin",
                  "s-tnc-notice"
                ],
                "checkedDate": "2026-12-05",
                "note": "手数料を直接ゼロにする公式特典は確認していない。TNCの事務手数料割引は重要事項PDFが未取得のため金額は出さず公式で確認"
              }
            },
            {
              "item": "工事費（品目変更を伴わない転用）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "品目変更を伴わなければ工事は原則なし（@T COM公式）。0円は『工事なし』の意味"
              },
              "afterCampaign": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "基本工事費の23回割引は新規工事費が対象のため、本項目（転用）には適用しない"
              }
            },
            {
              "item": "工事費（品目変更を伴う場合）",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-03",
                "note": "品目変更を伴うと工事が発生する場合あり。額は公式で確認"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-03",
                "note": "転用で工事が発生した場合に新規の工事費割引が使えるかは公式で確認"
              }
            },
            {
              "item": "TLCポイント（月額の値引きではなくポイント進呈）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-tcom-promo"
                ],
                "checkedDate": "2026-12-05",
                "note": "通常はポイント進呈なし"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】ファミリー50,000 TLCポイント／マンション20,000 TLCポイント（転用・事業者変更も対象）。開通月を1カ月目とし7カ月目下旬に進呈。月額や初期費用から差し引いた『実額』としては計算しない（ポイント付与のため）。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】TLCポイント特典（1ギガ）",
                "kind": "other",
                "period": "終了日の記載なし（2026/12/3確認）。公式ページ内の「2024年10月20日まで5,000円分増額」は古い表記のため使わない",
                "timing": "開通月を1カ月目として、7カ月目の下旬にTLCポイントを進呈（公式）。1ポイント1円相当で月額支払いや他ポイント交換に使える",
                "conditions": [
                  "回線新規および転用・事業者変更が対象（公式表）。この項目は転用（1G）",
                  "2年バリューパックの申し込みが対象",
                  "申込日から90日以内の開通、利用開始後4カ月以内の口座またはクレジットカード払い、4カ月目末日時点でTLC会員IDがあること",
                  "法人名義はTLC会員に入会できない（特典対象外となる可能性）",
                  "お1人様1回限り。料金や工事費分割の支払いに滞りがある場合は対象外",
                  "TLCポイント特典がTNCヒカリにもあるかは、TNC公式に記載がなく公式で確認",
                  "ぐるポ経由でも対象（2026/12/3 りくさん確認）"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "TNCの『安心TO快適スタート割』は新たに光回線を申し込む方が対象で、転用・事業者変更は対象外（TNC公式）。月額割引の金額は重要事項PDFが未取得のため出していません。"
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割はあり。@T COMヒカリ公式（2026/12/5確認）に、3つのスマホ側割引が載っています。対象プランの細部は各社公式で確認してください。UQ公式の自宅セット割の対象一覧（2026/12/15確認）には@T COMヒカリはあり、TNCヒカリの名前はありません。TNCヒカリでの可否はTNC公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "LIBMO×光セット割",
            "targetMobiles": [
              "LIBMO（格安SIM）"
            ],
            "discount": {
              "amountYen": 220,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大220円。最大5回線、合計最大1,100円/月（@T COMヒカリ公式）"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "LIBMOの月額料金からの割引（公式）",
              "対象プラン・申し込み方法の細部は公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQモバイル 自宅セット割",
            "targetMobiles": [
              "UQ mobile"
            ],
            "discount": {
              "amountYen": 858,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15",
              "note": "@T COMヒカリ公式の表記は1回線あたり最大858円。UQ公式（2026/12/15確認）ではトクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。商談前にUQ公式で最新を確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "UQ mobileの月額料金からの割引（公式）",
              "UQ公式の対象サービス一覧に「@T COM（アットティーコム）ヒカリ」が載っている。「ネット＋電話」を同じプロバイダで申し込むことが条件（UQ公式）",
              "UQ公式の対象サービス一覧（2026/12/15確認）にTNCヒカリの名前はない"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "au（スマホ／ケータイ／タブレット）の対象プラン",
              "離れて暮らす50歳以上の家族も対象と@T COM公式に記載"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-tcom-promo"
              ],
              "checkedDate": "2026-12-05",
              "note": "1回線あたり最大1,100円。最大10回線、合計最大11,000円/月（@T COMヒカリ公式）。プランにより額は異なるためau公式でも確認"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "auの月額料金からの割引（公式）",
              "対象プラン・ネット＋電話条件の細部はauスマートバリュー公式で確認"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。社内の起票・連携の詳細は社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "NTT東日本／西日本の窓口で、本人が11桁の転用承諾番号を取得する（有効期間は15日。未納料金があると発行されない）",
            "番号を添えて手続きする（公式のWeb申し込みではクレジットカードが必要、と新規フローに記載。転用時も同じかは公式で確認）",
            "書類到着後、自分で接続設定する",
            "品目変更を伴わなければ工事は原則なし"
          ],
          "title": "公式の転用の流れ（@T COMヒカリ）"
        },
        {
          "type": "bullets",
          "items": [
            "NTT光番号ご案内センター（0120-553-104）で転用承諾番号を取得する",
            "TNC事務局（0120-696927）へ手続きする"
          ],
          "title": "TNCヒカリの転用（TNC公式 /hikari/、2026/12/3 WebFetch）"
        },
        {
          "type": "bullets",
          "items": [
            "ぐるポ経由で取次として案内する（社内手順は社内確認）",
            "光コラボ（ドコモ光など）から切り替える場合は転用ではなく事業者変更。回線がない場合は新規"
          ],
          "title": "ぐるポ取次での案内"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字は公式または2026/12/3確認の対応表に根拠があるものだけです。TNC公式は箱から403のため、ブラウザでの再確認を推奨します。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "@T COM（アットティーコム）ヒカリ 公式（確認日 2026-12-05） https://www.t-com.ne.jp/promo/tcomhikari/",
            "@T COM 料金表（N）2026/08/01時点（確認日 2026-12-05） https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
            "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/",
            "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/price.html",
            "TNCヒカリ キャンペーン（箱のcurlは403）（確認日 2026-12-03） https://www.tnc.ne.jp/tnchikari/campaign.html",
            "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）（確認日 2026-12-03） https://www.tnc.ne.jp/hikari/images/notice.pdf"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：転用時に事務手数料以外の別手数料があるか／TNCへのTLCポイントの有無／TNCスタート割のPDF金額（ブラウザ要）／セット割の対象プラン細部。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "今、NTTの「フレッツ光」をお使いで、回線とは別にプロバイダと契約しているお店",
            "工事の立ち会いをせずに、回線を切り替えたいお店",
            "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "すでにドコモ光などの光コラボをお使いの場合（事業者変更の商材で案内）",
            "これから新しく回線を引く場合（新規の商材で案内）",
            "10ギガにしたい場合（10ギガは他社からの転用ができない）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今のお店の回線は、フレッツ光ですか。それとも、ドコモ光など別の会社の名前ですか。」",
            "「プロバイダは、回線とは別に契約していますか。」",
            "「お店でお使いのスマホは、どこの会社ですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「フレッツ光をお使いなら、今の設備のまま、工事なしで@T COMヒカリに切り替えられる場合があります。これを『転用』といいます。」"
        },
        {
          "type": "talk",
          "body": "「今、回線とプロバイダで、請求が別々になっていませんか。合っていますか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "@T COMヒカリは、フレッツ光回線とプロバイダのセット。転用なら工事なしで切り替えられる。",
            "TNC光は同じ会社のTNCヒカリ（静岡県内のNTT西エリア）。@T COMヒカリは全国（離島など一部を除く）。最大1Gbps（ベストエフォート）。",
            "セット割：あり。auスマートバリュー・UQ自宅セット割・LIBMO×光セット割に対応、と公式に記載。どれもスマホ側の割引（リサーチ資料：auスマートバリュー1,100円、UQモバイル自宅セット割858円、LIBMO×光セット割220円）。UQ公式（2026/12/15確認）では今のプラン（トクトクプラン2など）は1,100円/月。UQ公式の対象一覧にTNCヒカリの名前はなく、TNCヒカリで使えるかは公式で確認。",
            "【通常】2年バリューパック月額：ファミリー5,610円／マンション4,180円（TNC光も同額）。契約事務手数料3,300円。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今のままでいい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線とプロバイダ、請求は別々になっていますか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「手続きが面倒そう」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「転用は、NTT東西で転用承諾番号を取り、その番号を添えて手続きする流れです。番号の有効は15日なので、取る時期は一緒に考えましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「縛りがあるのが不安」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「2年単位の自動更新で、更新期間（24〜26ヶ月目）以外に解約すると解除料がかかります。更新期間を先にお伝えしておきますね。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "更新期間（24〜26ヶ月目）以外の解約・変更は解除料：ファミリー3,300円／マンション2,200円（TNC光も同額）。",
            "NTTに未納の料金があると、転用承諾番号は発行されない。品目変更を伴うと工事が発生する場合がある。",
            "転用のあと、古いプロバイダの解約を忘れると二重の請求になることがある。",
            "【キャンペーン・2026/12/3】TLCポイント ファミリー5万／マンション2万（転用・事業者変更も対象。2年バリューパック加入・法人名義は対象外など条件あり）。",
            "10ギガは他社からの転用不可。TNC光の特典（スタート割など）は新規のみ対象。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-tcom-promo",
        "label": "@T COM（アットティーコム）ヒカリ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-ryokin",
        "label": "@T COM 料金表（N）2026/08/01時点",
        "url": "https://www.t-com.ne.jp/entry/pdf/ryokin.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-tcom-10g",
        "label": "@T COMヒカリ 10ギガ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/10g/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tcom-collabo",
        "label": "@T COM 事業者変更 公式",
        "url": "https://www.t-com.ne.jp/promo/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-hikari",
        "label": "TNCヒカリ 公式（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/hikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-price",
        "label": "TNCヒカリ 料金（箱のcurlは403。2026/12/3にWebFetchで本文確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/price.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-campaign",
        "label": "TNCヒカリ キャンペーン（箱のcurlは403）",
        "url": "https://www.tnc.ne.jp/tnchikari/campaign.html",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-collabo",
        "label": "TNCヒカリ 事業者変更（箱のcurlは403。2026/12/3にWebFetchで確認）",
        "url": "https://www.tnc.ne.jp/tnchikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-tnc-notice",
        "label": "TNC重要事項説明書PDF（箱から403で未取得。金額は検索抜粋のみのため本文では使わない）",
        "url": "https://www.tnc.ne.jp/hikari/images/notice.pdf",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線がフレッツ光か、光コラボかを聞いた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "プロバイダを別に契約しているか聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "転用承諾番号の取り方と有効15日を説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "月額（ファミリー5,610円／マンション4,180円）と手数料3,300円を説明できる → 章3・章4へ"
      },
      {
        "id": "talk-6",
        "label": "更新期間以外の解除料を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "古いプロバイダの解約忘れに気をつけるよう伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-2-q1",
        "aspect": "問1",
        "question": "「転用」の対象になるのは、今どの回線をお使いの方ですか。",
        "choices": [
          "NTTのフレッツ光",
          "ドコモ光などの光コラボ",
          "回線をまだ引いていない",
          "ホームルーター"
        ],
        "answerIndex": 0,
        "explanation": "転用はフレッツ光利用中の方が工事なしで切り替える形です。光コラボ利用中なら事業者変更です。"
      },
      {
        "id": "prod-4-2-q2",
        "aspect": "問2",
        "question": "転用承諾番号の有効期間はどれですか。",
        "choices": [
          "3日",
          "15日",
          "1か月",
          "期限なし"
        ],
        "answerIndex": 1,
        "explanation": "NTT東西で取る11桁の転用承諾番号は、有効15日です。"
      },
      {
        "id": "prod-4-2-q3",
        "aspect": "問3",
        "question": "転用のとき、気をつけて伝えることはどれですか。",
        "choices": [
          "何も気にしなくてよい",
          "古いプロバイダの解約を忘れると、二重の請求になることがある",
          "10ギガにも転用できる",
          "工事はいつも必要"
        ],
        "answerIndex": 1,
        "explanation": "転用後に古いプロバイダを解約し忘れると、二重の請求になることがあります。10ギガは他社からの転用ができません。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "今、NTTの「フレッツ光」をお使いで、回線とは別にプロバイダと契約しているお店",
        "工事の立ち会いをせずに、回線を切り替えたいお店",
        "スマホでau・UQモバイル・LIBMOをお使いで、スマホとのセット割も気になるお店"
      ],
      "notRecommendedFor": [
        "すでにドコモ光などの光コラボをお使いの場合（事業者変更の商材で案内）",
        "これから新しく回線を引く場合（新規の商材で案内）",
        "10ギガにしたい場合（10ギガは他社からの転用ができない）"
      ]
    },
    "faqs": [
      {
        "question": "「今のままでいい」",
        "counterTalk": "「そうなんですね。今の回線とプロバイダ、請求は別々になっていますか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「手続きが面倒そう」",
        "counterTalk": "「転用は、NTT東西で転用承諾番号を取り、その番号を添えて手続きする流れです。番号の有効は15日なので、取る時期は一緒に考えましょう。」"
      },
      {
        "question": "「縛りがあるのが不安」",
        "counterTalk": "「2年単位の自動更新で、更新期間（24〜26ヶ月目）以外に解約すると解除料がかかります。更新期間を先にお伝えしておきますね。」"
      }
    ]
  },
  "prod-4-1": {
    "productName": "au光",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "この項目の「au光」は、今申し込める「auひかりプラス」（ホーム／マンション）だけを載せます。従来のauひかり ホーム／マンションは載せていません（りくさん回答・2026/12/5）。5G通信と光回線のハイブリッドで、ルーター到着日から5G通信を使えます。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "speed",
                "label": "速度",
                "align": "left"
              },
              {
                "key": "provider",
                "label": "プロバイダ・契約",
                "align": "left"
              },
              {
                "key": "net",
                "label": "ネット利用料（I）",
                "align": "right"
              },
              {
                "key": "router",
                "label": "ハイブリッドホームルーター（II）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "auひかりプラス（今申し込めるプラン。従来のauひかり ホーム／マンションは掲載しない）",
                "rows": [
                  {
                    "cells": {
                      "housing": "ホーム",
                      "speed": "1ギガ",
                      "provider": "例：BIGLOBE・2年契約（13カ月目〜）",
                      "net": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式内訳表のI。Wi-Fiパック・でんきセット割込みの合計額は転記しない"
                      },
                      "router": {
                        "amountYen": 858,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "申し込み必須"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "ホーム",
                      "speed": "10ギガ（一部エリア）",
                      "provider": "例：BIGLOBE・2年契約",
                      "net": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-home",
                          "s-uq-jitaku"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "公式内訳表のI（ネットのご利用料金。光回線開通後は毎月6,380円）。UQ公式の加入例の「基本料金7,238円／月」は、この6,380円とルーター858円を足した額（電話770円は別）"
                      },
                      "router": {
                        "amountYen": 858,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "申し込み必須"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "speed": "1ギガ",
                      "provider": "例：BIGLOBE・2年契約（13カ月目〜）",
                      "net": {
                        "amountYen": 4642,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-mansion"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "公式内訳表のI"
                      },
                      "router": {
                        "amountYen": 858,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-mansion",
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "申し込み必須。ホーム公式と同額の記載"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "speed": "10ギガ",
                      "provider": "例：BIGLOBE・2年契約",
                      "net": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-mansion"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "公式内訳表のI"
                      },
                      "router": {
                        "amountYen": 858,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-au-plus-mansion",
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "申し込み必須"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "ホーム／マンション",
                      "speed": "—",
                      "provider": "BIGLOBE以外・2年契約以外（標準契約）",
                      "net": {
                        "amountYen": null,
                        "tax": "不明",
                        "unit": "月",
                        "status": "official_check",
                        "sourceIds": [
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "公式：「各プロバイダにより提供内容・料金が異なる。2年契約以外は各プロバイダに確認」"
                      },
                      "router": {
                        "amountYen": null,
                        "tax": "不明",
                        "unit": "月",
                        "status": "official_check",
                        "sourceIds": [
                          "s-au-plus-home"
                        ],
                        "checkedDate": "2026-12-05",
                        "note": "プロバイダにより異なる可能性"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "月額は税込。収集日は出典のcheckedDate。公式ページ記載時点はホーム／マンション「2026年9月17日時点」（対応表）。",
              "ルーターレンタル料858円/月は申し込み必須（公式）。光回線開通前の5G通信期間も同額。",
              "公式の「お支払い合計額」はWi-Fiパック（770円）やデビュー割・でんきセット割などを含めた試算のため、基本料金の表には入れていない。ホーム10ギガの7,238円（au公式の開通後〜12カ月目の合計、UQ公式の加入例の「基本料金」）は、ネット6,380円＋ルーター858円と同じ額（Wi-Fiパック770円はデビュー割で相殺。2026/12/15確認）。",
              "ひかり準備割（5G通信期間にネット＋ルーター相当を割り引く公式割引）・Wi-Fiパックデビュー割は通常の基本料金ではなく期間限定の割引。金額の扱いの詳細は公式で確認。",
              "従来の「auひかり ホーム／マンション」は、りくさん回答（2026/12/5）により「今申し込めるプランのみ」とする方針で本表から外した。au.comの従来プランページに受付終了の記載は見当たらない（2026/12/5確認）ため、取扱いは社内確認。"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "金額は税込。例示は公式どおりプロバイダ「BIGLOBE」・2年契約。ほかのプロバイダや標準契約の料金は公式で確認。"
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用はサービス登録料と工事費に分かれます。キャンペーン後の金額は、公式に書かれた割引額・回数だけを使って計算しています。割引の合計は公式の回数と金額だけで説明し、約束する言い方は使いません。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "サービス登録料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-plus-home"
                ],
                "checkedDate": "2026-12-05",
                "note": "申し込みと同時ならサービス数にかかわらずこの額。開始後の追加は別途880円または工事費"
              },
              "afterCampaign": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-plus-home"
                ],
                "checkedDate": "2026-12-05",
                "note": "登録料を直接ゼロにする公式キャンペーンの記載は確認していない"
              }
            },
            {
              "item": "工事費（タイプ1などの代表例・新規）",
              "normal": {
                "amountYen": 39600,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-plus-home"
                ],
                "checkedDate": "2026-12-05",
                "note": "公式内訳：1,650円×24カ月。分割払いの形態。マンションタイプは26,400円（1,100円×24カ月。au公式のマンションのページ、2026-12-15確認）"
              },
              "afterCampaign": {
                "text": "初期費用相当額割引：光回線開通月の翌月から最大24カ月、ネット月額利用料を1,650円/月割引（公式内訳：39,600円＝1,650円×24カ月）。24カ月継続した場合、工事費39,600円と同額の割引になる計算。途中解約時は割引は継続せず、解約月は日割りなし。タイプ3（フレッツ光からの転用・事業者変更）は対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】初期費用相当額割引（公式に期限の記載なし）",
                "kind": "monthly_discount",
                "period": "公式に終了日の記載なし（対応表・公式ページ 2026/12/3〜12/5確認）",
                "timing": "光回線の開通月の翌月から最大24カ月、ネット月額利用料を割引",
                "conditions": [
                  "割引期間中の解約で割引は継続しない",
                  "ネットの当月請求額を最大として割引。差額の返金はしない（公式）",
                  "タイプ3の転用・事業者変更には適用されない（公式）"
                ]
              }
            },
            {
              "item": "工事費（タイプ3・フレッツ光からの転用／事業者変更）",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-plus-home"
                ],
                "checkedDate": "2026-12-05",
                "note": "サービス登録料4,950円に加えてかかる。初期費用相当額割引は適用されない（公式）"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-plus-home"
                ],
                "checkedDate": "2026-12-05",
                "note": "初期費用相当額割引の対象外（公式）"
              }
            },
            {
              "item": "土日祝の工事割増",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-au-internet"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-au-plus-home",
                  "s-au-internet"
                ],
                "checkedDate": "2026-12-05",
                "note": "割増が初期費用相当額割引の対象かは公式で確認"
              }
            },
            {
              "item": "乗りかえ（他社の違約金・工事費残債等）",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-au-norikae"
                ],
                "checkedDate": "2026-12-03",
                "note": "他社の解約違約金・工事費残債等は契約先による。額は公式で確認"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】乗りかえスタートサポート特典：au PAY残高最大10,000円分＋差額最大20,000円分（1,000円分/月×最大20カ月）＝最大30,000円分。他社の解約違約金・工事費残債等が対象（上限あり）。実際の還元額は提出する金額と上限の小さい方。計算の内訳は公式ページ。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】auひかりプラス 乗りかえスタートサポート特典",
                "kind": "cashback",
                "period": "2026年9月17日〜受付開始。終了日の記載なし（2026/12/3確認）",
                "timing": "12カ月以内の申請が必要。差額分は1,000円分/月×最大20カ月",
                "conditions": [
                  "他社の解約違約金・工事費残債等が対象、上限あり",
                  "公式に「GMOは一部販路限定」と記載",
                  "ぐるポ経由の手続きでも対象（2026/12/3 りくさん確認）。条件の詳細は公式で確認"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "2年契約の更新月以外の解約は解除料3,102円（税込・公式）。5G通信時は契約住所でのみ利用可。法人名義では申し込めない（公式の説明事項・2026/12/15確認）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "セット割は「あり／なし／公式で確認」を先に書きます。auひかりプラスでは、スマホ側の割引と、でんきとの割引があります。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "対象のauスマホ／タブレット／ケータイ料金プラン（例：各種auバリューリンクプラン、使い放題MAX＋、スマホミニプラン＋、シニアバリュープランは翌月から1,100円/月。U18バリュープランは550円/月。プランにより額は異なる）",
              "auひかりプラス ホーム／マンションの場合、公式の対象プロバイダはBIGLOBE、So-net、nifty（提供開始時期はプロバイダにより異なる）",
              "ネット＋電話のセット利用が必要（同一プロバイダ）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-au-smartvalue"
              ],
              "checkedDate": "2026-12-05",
              "note": "対象プランの例における1回線あたりの最大額。U18は550円。古いデータ定額プランは額・期間が異なる"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "申し込みの翌月以降、条件を満たした月の利用分から適用",
              "1グループに登録できるのはau回線とUQ mobile回線を合わせて最大10回線",
              "別姓・別住所は店頭手続きと家族関係の証明が必要な場合あり（すでに家族割を組んでいる場合を除く）",
              "対象プラン・条件の最新はauスマートバリュー公式で確認"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auひかりプラス でんきセット割",
            "targetMobiles": [],
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-au-plus-home"
              ],
              "checkedDate": "2026-12-05",
              "note": "最大24カ月間330円/月、25カ月目以降は110円/月。対象はWi-Fiパック利用料（公式）。デビュー割期間中は重複せずデビュー割を優先"
            },
            "appliesTo": "other",
            "conditions": [
              "別途「auでんき」の申し込み・開通が必要（公式の料金例の前提）",
              "Wi-Fiパックデビュー割の適用期間中は重複適用されず、デビュー割を優先（公式）",
              "基本料金の表にはこの割引を含めていない"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "UQ mobileの自宅セット割：UQ公式の対象一覧に、auひかりプラス（BIGLOBE・So-net・nifty。提供開始時期はプロバイダにより異なる）が載っています。トクトクプラン2などは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月の割引（税込、申し込みが必要。UQ公式・2026/12/15確認）。"
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "案内はぐるポの取次経由が一般です。お客さま側の公式の流れと、ぐるポ内の手順を分けて書きます。社内の起票や連携の詳細は社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "手続き（公式の申し込み）",
            "ハイブリッドホームルーター到着後、到着日から5G通信で利用できる（公式）",
            "光回線の工事",
            "光回線で利用開始"
          ],
          "title": "公式に書かれているお客さま側の流れ（auひかりプラス）"
        },
        {
          "type": "bullets",
          "items": [
            "ぐるポ経由で取次として案内する（社内の起票・連携手順は社内確認）",
            "必要になる住所・配線・現回線などの確認項目は社内確認。公式ページに必須書類の一覧が十分にない項目は公式で確認",
            "キャンペーンの対象は、2026/12/3のりくさん確認ではぐるポ経由でも対象。適用事業者・条件の細部は公式で確認"
          ],
          "title": "ぐるポ取次での案内"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "土日祝の工事は別途3,300円（税込）。タイプ3の転用・事業者変更は工事費3,300円で初期費用相当額割引なし。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "公式の説明事項（2026/12/15確認）：①法人名義では申し込めない。②5Gのサービスは届け出た住所でだけ使える。③光回線の開通後は、光回線だけを解約できない（5Gも一緒に解約）。④工事ができないときや工事日の連絡がとれないときは、光回線の契約が解除されて5Gだけの「タイプ2」になる。出典：auひかりプラス説明事項（重要）共通編。"
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "数字は公式ページまたは2026/12/3確認の対応表に根拠があるものだけを載しています。確かめられないものは「公式で確認」です。確認クイズは既存の実践チェックを使います（このファイルでは新規の問題は作っていません）。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "auひかりプラス ホーム 公式（確認日 2026-12-05） https://www.au.com/internet/auhikari_plus-home/",
            "auひかりプラス マンション 公式（確認日 2026-12-03） https://www.au.com/internet/auhikari_plus-mansion/",
            "au インターネット 公式（確認日 2026-12-03） https://www.au.com/internet/",
            "auひかりプラス 乗りかえスタートサポート特典（確認日 2026-12-03） https://www.au.com/internet/campaign/auhikariplus-norikae-startsupport/",
            "auスマートバリュー 公式（確認日 2026-12-05） https://www.au.com/mobile/charge/charge-discount/smartvalue/",
            "auひかりプラス説明事項（重要）共通編 PDF（確認日 2026-12-15） https://www.au.com/content/dam/au-com/internet/application/contract/pdf/auhikari-plus_common_2ce0233992976a68.pdf"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：BIGLOBE以外のプロバイダ料金と標準契約の料金／土日祝割増が初期費用相当額割引の対象か／従来auひかりの受付状況と取扱い／乗りかえ特典の終了日・適用事業者の細部／UQ自宅セット割の対象可否。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "回線の工事が終わるまでの間も、早めにネットを使いたいお店",
            "引っ越しや新規開業で、これからお店のネットを整える方",
            "スマホでau・UQモバイルをお使いの方（auスマートバリューはスマホ側の割引。UQ mobileは自宅セット割でトクトクプラン2などが1,100円/月引き。UQ公式）"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "提供エリアの外にあるお店",
            "契約する住所の外へ持ち出して使いたい場合（5G通信のときは、契約した住所でのみ使える）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「ネットが使えるようになるまで、待てる期間はどれくらいですか。」",
            "「お店の住所は、提供エリアに入っているかご存じですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「auひかりプラスは、5G通信と光回線を組み合わせた形です。ルーターが届いた日から5G通信で使えて、あとから光回線の工事をして光で使う流れです。」"
        },
        {
          "type": "talk",
          "body": "「お店を開ける日までにネットがほしい、ということはありますか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "ふつうの光回線は、開通工事が終わってから使えることが多い。auひかりプラスは、ルーター到着日から5G通信で使える点が違う（5G通信のときは契約した住所でのみ利用可）。",
            "月額（【通常】・BIGLOBE・2年契約の例、13カ月目〜）：ホーム5,720円／マンション4,642円＋ルーター858円。ホーム10ギガ6,380円＋ルーター858円（合わせて7,238円。UQ公式の加入例の「基本料金7,238円」はこの合計で、電話770円は別。au公式・UQ公式、2026/12/15確認）、マンション10ギガ6,380円（確認メモ）。",
            "セット割：あり（リサーチ資料）。auスマートバリューはスマホ側の割引で、対象プランは最大1,100円/月。UQ mobileの自宅セット割もauひかりプラス（BIGLOBE・So-net・nifty）が対象で、トクトクプラン2などは1,100円/月（UQ公式）。",
            "ほかの回線と比べて「速い」「安い」とは言わない。お店を開ける日や、工事を待つ余裕があるかで選んでもらう。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で困っていない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で、使いやすいところはどんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事が2回あるのは面倒」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ルーターが届いたらまず5Gで使えて、そのあと光の工事、という順番です。工事の回数や日程がどうなるか、一緒に確かめてみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「料金が分かりにくい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「月額は、ホームとマンションで違い、ルーターの分が別にかかります。お店の建物のタイプは、戸建てタイプですか、マンションタイプですか。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "2年契約。更新月以外に解約すると解除料3,102円。",
            "初期費用は登録料4,950円＋工事費（新規は最大24カ月の相当額割引。タイプ3は3,300円で割引なし）。土日祝の工事は別途3,300円。",
            "5G通信のときは、契約した住所でのみ使える。",
            "【キャンペーン・2026/12/3】乗りかえで、他社の違約金相当を最大3万円分（2026/9/17〜・条件あり）。",
            "法人名義では申し込めない（公式の説明事項）。お店で使うときは、誰の名義で契約するかを先に確かめる。",
            "光回線の開通後は、光回線だけを解約することはできない（5Gのサービスも一緒に解約になる）。",
            "建物などの理由で光回線の工事ができないときや、工事日の連絡がとれないときは、光回線の契約が解除され、5Gだけの「タイプ2」になる。工事日の連絡がとれる電話番号を必ず聞いておく。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-au-plus-home",
        "label": "auひかりプラス ホーム 公式",
        "url": "https://www.au.com/internet/auhikari_plus-home/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-au-plus-mansion",
        "label": "auひかりプラス マンション 公式",
        "url": "https://www.au.com/internet/auhikari_plus-mansion/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-au-internet",
        "label": "au インターネット 公式",
        "url": "https://www.au.com/internet/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-au-norikae",
        "label": "auひかりプラス 乗りかえスタートサポート特典",
        "url": "https://www.au.com/internet/campaign/auhikariplus-norikae-startsupport/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-au-smartvalue",
        "label": "auスマートバリュー 公式",
        "url": "https://www.au.com/mobile/charge/charge-discount/smartvalue/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-au-juyo",
        "label": "auひかりプラス説明事項（重要）共通編 PDF",
        "url": "https://www.au.com/content/dam/au-com/internet/application/contract/pdf/auhikari-plus_common_2ce0233992976a68.pdf",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線と、ネットを使い始めたい時期を聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "お店の住所が提供エリア内か確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "「ルーター到着日から5Gで使える」流れを説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "月額とルーター858円、初期費用（登録料4,950円＋工事費）を説明できる → 章3・章4へ"
      },
      {
        "id": "talk-6",
        "label": "2年契約と、更新月以外の解除料3,102円を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "5G通信のときは契約した住所でのみ使えることを伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-1-q1",
        "aspect": "問1",
        "question": "auひかりプラスの使い始めについて、正しいのはどれですか。",
        "choices": [
          "光回線の工事が終わってからでないと使えない",
          "ルーター到着日から5G通信で使える",
          "工事はいらない",
          "店頭で受け取った日からどこでも使える"
        ],
        "answerIndex": 1,
        "explanation": "流れは「手続き→ルーター到着で5G利用→光回線工事→光で利用」です。5G通信のときは契約した住所でのみ使えます。"
      },
      {
        "id": "prod-4-1-q2",
        "aspect": "問2",
        "question": "auひかりプラスの2年契約で、更新月以外に解約したときの解除料はいくらですか。",
        "choices": [
          "解除料はかからない",
          "3,102円",
          "4,950円",
          "858円"
        ],
        "answerIndex": 1,
        "explanation": "解除料は3,102円（更新月以外）です。4,950円は登録料、858円はルーターの月額です。"
      },
      {
        "id": "prod-4-1-q3",
        "aspect": "問3",
        "question": "お店から「今の回線で困っていない」と言われたとき、よい返しはどれですか。",
        "choices": [
          "「でもauひかりのほうが得ですよ」",
          "「そうなんですね。今の回線で使いやすいところはどんなところですか」",
          "「今すぐ替えないと損をしますよ」",
          "「今日中に決めてください」"
        ],
        "answerIndex": 1,
        "explanation": "まず今の使い方を聞きます。比べて悪く言ったり、急がせたりしません。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "回線の工事が終わるまでの間も、早めにネットを使いたいお店",
        "引っ越しや新規開業で、これからお店のネットを整える方",
        "スマホでau・UQモバイルをお使いの方（auスマートバリューはスマホ側の割引。UQ mobileは自宅セット割でトクトクプラン2などが1,100円/月引き。UQ公式）"
      ],
      "notRecommendedFor": [
        "提供エリアの外にあるお店",
        "契約する住所の外へ持ち出して使いたい場合（5G通信のときは、契約した住所でのみ使える）"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で困っていない」",
        "counterTalk": "「そうなんですね。今の回線で、使いやすいところはどんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「工事が2回あるのは面倒」",
        "counterTalk": "「ルーターが届いたらまず5Gで使えて、そのあと光の工事、という順番です。工事の回数や日程がどうなるか、一緒に確かめてみませんか。」"
      },
      {
        "question": "「料金が分かりにくい」",
        "counterTalk": "「月額は、ホームとマンションで違い、ルーターの分が別にかかります。お店の建物のタイプは、戸建てタイプですか、マンションタイプですか。」"
      }
    ]
  },
  "prod-4-18": {
    "productName": "eo光",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "eo光＝eo独自の光回線＋プロバイダー一体型（戸建て向け）。電話・テレビも組める「eo光ネット」と、ネットのみの「eo光シンプルプラン（10ギガ）」がある。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "course",
                "label": "コース"
              },
              {
                "key": "soku",
                "label": "即割あり（円/月）",
                "align": "right"
              },
              {
                "key": "n1",
                "label": "即割なし 1年目（円/月）",
                "align": "right"
              },
              {
                "key": "n2",
                "label": "即割なし 2年目（円/月）",
                "align": "right"
              },
              {
                "key": "n3",
                "label": "即割なし 3年目以降（円/月）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "eo光ネット【ホームタイプ】【メゾンタイプ】（戸建て）",
                "rows": [
                  {
                    "cells": {
                      "course": "10ギガコース（最大概ね10Gbps）",
                      "soku": {
                        "amountYen": 6530,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 6635,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 6582,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 6530,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "course": "5ギガコース（最大概ね5Gbps）",
                      "soku": {
                        "amountYen": 5960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 6065,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 6012,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 5960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "course": "1ギガコース（最大概ね1Gbps）",
                      "soku": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 5555,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "eo光シンプルプラン（戸建て・ネットのみ）",
                "rows": [
                  {
                    "cells": {
                      "course": "eo光シンプルプラン 10ギガコース",
                      "soku": "公式で確認（1年目の通常料金は公式ページに記載なし）",
                      "n1": "—",
                      "n2": "—",
                      "n3": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "2年目以降",
                        "sourceIds": [
                          "eo-simple"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。戸建て向け（eo光ネット【ホームタイプ】【メゾンタイプ】）。マンション向けは料金・特典が異なる。",
              "即割：加入時に2年間の利用を条件に申し込むと月額が割引になる制度（最低利用期間2年）。即割なしは最低利用期間1年。最低利用期間内の解約は所定の解約精算金（金額は公式で確認）。",
              "長割（3年目以降・申し込みが必要）：3年目〜5年目 10ギガ6,303円／5ギガ5,762円／1ギガ5,329円、6年目〜 10ギガ5,971円／5ギガ5,458円／1ギガ5,049円（長割ページ）。eo光シンプルプランは長割の対象外。",
              "1契約回線ごとにブロードバンドユニバーサルサービス料が別途必要。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "eo光ネット・シンプルプランとも",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "通常の3,300円",
                "status": "confirmed"
              }
            },
            {
              "item": "標準工事費（24回の分割払い）",
              "normal": {
                "amountYen": 29700,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "24回分割：2カ月目1,249円、3〜25カ月目1,237円",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事費割引：分割払い代金と同額を毎月割引（平日工事のみ）。分割払いの途中で解約すると残債を一括で支払う",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】標準工事費の工事費割引",
                "kind": "monthly_discount",
                "period": "終了日の記載なし",
                "conditions": [
                  "平日のみ",
                  "分割払いの途中で解約すると標準工事費の残債を一括で支払う",
                  "設備状況により追加工事費の場合あり"
                ]
              }
            },
            {
              "item": "土日祝日（年末年始含む）の工事",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "eo光ネット 3,300円。シンプルプランは5,500円（別途）",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "工事費割引は平日のみ",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】eoの10ギガ 選べるキャンペーン（はじめ割／つづく割）",
              "normal": {
                "amountYen": 6530,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "10ギガ 即割あり",
                "sourceIds": [
                  "eo-soku"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "はじめ割：最大6カ月間 0円/月（割引総額58,680円）／つづく割：最大30カ月間 3,980円/月（割引総額76,500円）。10ギガコース限定・条件あり",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】eoの10ギガはじめ割（eo暮らしスタート割・eoの10ギガ割・eoの10ギガトクトク割の総称）／eoの10ギガつづく割",
                "kind": "monthly_discount",
                "period": "終了日の記載なし",
                "conditions": [
                  "eo光ネット【ホームタイプ】【メゾンタイプ】10ギガコース限定",
                  "新規お申し込み・即割適用時",
                  "適用条件・期間の詳細は公式で確認"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】eo光シンプルプラン 1年目",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "月",
                "status": "official_check",
                "note": "1年目の通常料金（キャンペーン前）は公式ページに記載なし",
                "sourceIds": [
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "1〜6カ月目 0円/月、7〜12カ月目 500円/月、2年目以降 5,500円/月（1〜6カ月目はeoアプリ登録者限定スタートキャンペーン＋500円割引特典、7〜12カ月目は3,000円プレゼントの充当が条件）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】eoアプリ登録者限定！eo光シンプルプランスタートキャンペーン ほか",
                "kind": "monthly_discount",
                "conditions": [
                  "eoアプリ登録者限定",
                  "7〜12カ月目は3,000円プレゼントを月額料金の支払いに充てた場合"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】他社違約金補填",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "status": "confirmed",
                "note": "他社で発生した解約金・撤去費用を補填する特典（初期費用ではない）",
                "sourceIds": [
                  "eo-penalty"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "他社の解約金・撤去費用を最大60,000円還元（開通後に別途申請）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】他社違約金補填",
                "kind": "cashback",
                "period": "終了日の記載なし",
                "timing": "開通月を1カ月目として6カ月目の末日までに申請",
                "conditions": [
                  "他社の解約金・撤去費用が発生しない場合は対象外",
                  "端末残債は最大10,000円が上限（eo光ネット）",
                  "2026/7/1以降の手続きで条件が変わっている"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "キャンペーンは取次（トスアップ・ぐるポ経由）でも対象（りくさん確認、2026/12/3）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "auスマホ・auタブレット・auケータイの対象プラン（auバリューリンクプラン、使い放題MAX＋ 5G など）1,100円/月割引",
              "U18バリュープランは550円/月割引"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "翌月から 1,100円/月割引（対象プラン）",
              "sourceIds": [
                "eo-au"
              ],
              "checkedDate": "2026-12-05"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "eo光（ネット＋電話）の契約が必要",
              "eo光シンプルプラン・eo光ネット100Mライトコース・eo光ネット(type N)は対象外",
              "1グループに登録できるau・UQ回線は合わせて10回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "eo × mineoセット割",
            "targetMobiles": [
              "mineo（マイそく スーパーライトは対象外）"
            ],
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "セット割期間中",
              "sourceIds": [
                "eo-mineo"
              ],
              "checkedDate": "2026-12-05"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "割引の適用には「eo × mineoセット割」の申請が必要",
              "eoのネットサービス1回線あたりmineo1回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQ mobile 自宅セット割",
            "targetMobiles": [
              "UQ mobile：トクトクプラン2・トクトクプラン・ミニミニプラン・くりこしプラン +5G（S／M／L）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "UQ公式：トクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。申し込み翌月から割引",
              "sourceIds": [
                "eo-net",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "eo光ネットとeo光電話の契約が必要（eo光ネットのページ。UQ公式も「ネット＋電話」が条件）",
              "UQ公式の対象サービス一覧にeo光が載っている（2026/12/15確認）",
              "申し込みが必要。eo光の場合はMy UQ mobileでは申し込めず、au Style／auショップ・UQスポット・電話で手続き（UQ公式）"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "Step.1 お申し込みの前に必要な情報の確認：お支払い情報（クレジットカード番号・口座番号など）、ご契約者さま情報（氏名・住所・電話番号・メールアドレス）。",
            "Step.2 お申し込み：Webまたはお電話。お申し込み前に電話・対面での相談も可能。",
            "Step.3 調査：新築・引っ越しの場合は遠隔宅外調査（お客さまは20分程度立ち会い）。今のお住まいで利用の場合は宅内調査と宅内工事を同日に実施。",
            "Step.4 宅内工事：委託会社から日程調整の電話。工事日に1〜2時間程度立ち会い。",
            "Step.5 ご利用開始。"
          ],
          "title": "公式のご利用の流れ（戸建て・eo光ネット）"
        },
        {
          "type": "bullets",
          "items": [
            "Web限定お申し込み → eoアプリ登録 → 宅内外の調査 → 開通工事 → ご利用開始。"
          ],
          "title": "シンプルプランの流れ（公式）"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "光回線はご利用開始まで約1〜2カ月程度。ご利用開始まで、今お使いのサービスは解約しないよう案内する（公式）。借家・公共住宅などは建物所有者などの承諾が必要な場合あり。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "eo光ネット（戸建て向け）料金・特長（確認日 2026-12-05） https://eonet.jp/home/service/net/",
            "即割について（eo光ネット 戸建て 月額料金表）（確認日 2026-12-05） https://eonet.jp/share/modal/sokuwari.html",
            "長割（eo光ネット 戸建て）（確認日 2026-12-05） https://eonet.jp/home/service/net/longplan/",
            "eo光シンプルプラン（戸建て向け）特長・料金プラン（確認日 2026-12-05） https://eonet.jp/home/service/simple/",
            "ご利用の流れ（戸建て向け）（確認日 2026-12-05） https://eonet.jp/home/flow/",
            "eoの10ギガはキャンペーンが選べる！（確認日 2026-12-05） https://eonet.jp/sp/select-cp/",
            "「他社違約金補填」申請手順について（確認日 2026-12-05） https://eonet.jp/sp/misc/penalty-cover.html",
            "eo光 × au「auスマートバリュー」（確認日 2026-12-05） https://eonet.jp/service/set/eoxau/",
            "eo × mineoセット割（確認日 2026-12-05） https://eonet.jp/service/set/eoxmineo/"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（eo公式ページを再取得して確認）。キャンペーンの印は既存の対応表にあわせて【キャンペーン・2026/12/3】。",
            "eo光シンプルプランの1年目の通常料金、解約精算金の金額：公式で確認。UQ mobile 自宅セット割はトクトクプラン2などで1,100円/月（UQ公式・2026/12/15確認）。",
            "ぐるポ側の取次の社内手順：社内確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "近畿2府4県＋福井県の一部にあるお店",
            "戸建てタイプのお店で、ネットとあわせて電話・テレビもまとめたいお店",
            "開通まで約1〜2カ月待てるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "エリアの外にあるお店",
            "開業までの日数が短く、開通を待てないお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「お店の住所は、eo光のエリアに入っているかご存じですか。」",
            "「ネットのほかに、電話やテレビもまとめて使いたいですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「eo光は、eo独自の光回線とプロバイダーが一体になったサービスです。戸建ては、電話・テレビも組める『eo光ネット』と、ネットだけの『eo光シンプルプラン（10ギガ）』の2つがあります。」"
        },
        {
          "type": "talk",
          "body": "「開通までは約1〜2カ月です。それまで今の回線は解約しないようにお伝えしています。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "他社と共用しない独自回線で、混雑状況を見て自社で回線を増強している、と公式に記載。",
            "エリアは近畿2府4県＋福井県の一部。速度はプランにより異なり、ベストエフォート。",
            "【通常】eo光ネット（即割・2年条件）：10ギガ6,530円／5ギガ5,960円／1ギガ5,500円/月（即割ありは毎年同じ金額。即割なしは1〜2年目が高い）。シンプルプランは2年目以降5,500円/月。",
            "ほかの回線を「混雑する」と悪く言わない。「独自回線」という特徴だけを伝える。",
            "セット割：あり（リサーチ資料）。auスマートバリュー（対象プランは1,100円/月割引・スマホ側）、eo×mineoセット割（330円/月・回線側）。UQ mobile自宅セット割もあり、トクトクプラン2などは1,100円/月割引（UQ公式）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で困っていない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「開通まで待てない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「開通までは約1〜2カ月です。お店を開ける日や、今の回線の契約の時期をお聞きして、無理がないか一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事費が気になる」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「工事費は29,700円（24回払い）で、同額の割引があります（平日のみ）。途中でやめたときは残りを一括でのお支払いです。手数料3,300円は別にかかります。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①Webか電話で手続き②調査③宅内工事④利用開始。開通まで約1〜2カ月、それまで今の回線は解約しない。",
            "【キャンペーン・2026/12/3】工事費29,700円（24回払い）を同額割引（平日のみ。途中でやめたときは残りを一括）。手数料3,300円別。",
            "【キャンペーン・2026/12/3】10ギガは「はじめ割」か「つづく割」を選ぶ（条件あり）。",
            "【キャンペーン・2026/12/3】他社の違約金・撤去費用を最大60,000円還元。開通後に別途申請。終了日は公式に記載なし。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "eo-net",
        "label": "eo光ネット（戸建て向け）料金・特長",
        "url": "https://eonet.jp/home/service/net/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-soku",
        "label": "即割について（eo光ネット 戸建て 月額料金表）",
        "url": "https://eonet.jp/share/modal/sokuwari.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-long",
        "label": "長割（eo光ネット 戸建て）",
        "url": "https://eonet.jp/home/service/net/longplan/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-simple",
        "label": "eo光シンプルプラン（戸建て向け）特長・料金プラン",
        "url": "https://eonet.jp/home/service/simple/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-flow",
        "label": "ご利用の流れ（戸建て向け）",
        "url": "https://eonet.jp/home/flow/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-select",
        "label": "eoの10ギガはキャンペーンが選べる！",
        "url": "https://eonet.jp/sp/select-cp/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-penalty",
        "label": "「他社違約金補填」申請手順について",
        "url": "https://eonet.jp/sp/misc/penalty-cover.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-au",
        "label": "eo光 × au「auスマートバリュー」",
        "url": "https://eonet.jp/service/set/eoxau/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-mineo",
        "label": "eo × mineoセット割",
        "url": "https://eonet.jp/service/set/eoxmineo/",
        "checkedDate": "2026-12-05"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店の住所がeo光のエリアか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "今の回線と、お店を開ける日を聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "eo光ネットとシンプルプランの違いを説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "工事費29,700円（24回払い）の同額割引（平日のみ、途中でやめたときは残りを一括）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "開通まで約1〜2カ月、それまで今の回線は解約しない、と伝えた",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-7",
        "label": "違約金・撤去費用の還元（最大60,000円、開通後に別途申請）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-18-q1",
        "aspect": "問1",
        "question": "eo光の提供エリアはどこですか。",
        "choices": [
          "全国",
          "近畿2府4県＋福井県の一部",
          "九州7県",
          "中部5県"
        ],
        "answerIndex": 1,
        "explanation": "eo光のエリアは近畿2府4県＋福井県の一部です。"
      },
      {
        "id": "prod-4-18-q2",
        "aspect": "問2",
        "question": "eo光の開通までの目安と、その間の注意はどれですか。",
        "choices": [
          "当日開通",
          "約1〜2カ月。それまで今の回線は解約しない",
          "約1〜2カ月。先に今の回線を解約する",
          "半年以上"
        ],
        "answerIndex": 1,
        "explanation": "開通まで約1〜2カ月で、それまで今の回線は解約しません。お店のネットが使えない期間を作らないためです。"
      },
      {
        "id": "prod-4-18-q3",
        "aspect": "問3",
        "question": "eo光の工事費割引について、正しく伝えるのはどれですか。",
        "choices": [
          "「工事費は無料です」",
          "「工事費29,700円（24回払い）を同額割引で、途中でやめたときは残りを一括です（平日のみ）」",
          "「いつやめても払うものはありません」",
          "何も言わない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】工事費29,700円（24回払い）を同額割引（平日のみ。途中でやめたときは残りを一括）。手数料3,300円は別です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "近畿2府4県＋福井県の一部にあるお店",
        "戸建てタイプのお店で、ネットとあわせて電話・テレビもまとめたいお店",
        "開通まで約1〜2カ月待てるお店"
      ],
      "notRecommendedFor": [
        "エリアの外にあるお店",
        "開業までの日数が短く、開通を待てないお店"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で困っていない」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「開通まで待てない」",
        "counterTalk": "「開通までは約1〜2カ月です。お店を開ける日や、今の回線の契約の時期をお聞きして、無理がないか一緒に見てみませんか。」"
      },
      {
        "question": "「工事費が気になる」",
        "counterTalk": "「工事費は29,700円（24回払い）で、同額の割引があります（平日のみ）。途中でやめたときは残りを一括でのお支払いです。手数料3,300円は別にかかります。」"
      }
    ]
  },
  "prod-4-11": {
    "productName": "eo光（トスアップ）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "eo光＝eo独自の光回線＋プロバイダー一体型（戸建て向け）。電話・テレビも組める「eo光ネット」と、ネットのみの「eo光シンプルプラン（10ギガ）」がある。「トスアップ」＝取次。どちらも取次で案内できる（りくさん回答、2026/12/5）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "course",
                "label": "コース"
              },
              {
                "key": "soku",
                "label": "即割あり（円/月）",
                "align": "right"
              },
              {
                "key": "n1",
                "label": "即割なし 1年目（円/月）",
                "align": "right"
              },
              {
                "key": "n2",
                "label": "即割なし 2年目（円/月）",
                "align": "right"
              },
              {
                "key": "n3",
                "label": "即割なし 3年目以降（円/月）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "eo光ネット【ホームタイプ】【メゾンタイプ】（戸建て）",
                "rows": [
                  {
                    "cells": {
                      "course": "10ギガコース（最大概ね10Gbps）",
                      "soku": {
                        "amountYen": 6530,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 6635,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 6582,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 6530,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "course": "5ギガコース（最大概ね5Gbps）",
                      "soku": {
                        "amountYen": 5960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 6065,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 6012,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 5960,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "course": "1ギガコース（最大概ね1Gbps）",
                      "soku": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1年目〜3年目以降とも同額",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n1": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n2": {
                        "amountYen": 5555,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "n3": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "eo-soku"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "eo光シンプルプラン（戸建て・ネットのみ）",
                "rows": [
                  {
                    "cells": {
                      "course": "eo光シンプルプラン 10ギガコース",
                      "soku": "公式で確認（1年目の通常料金は公式ページに記載なし）",
                      "n1": "—",
                      "n2": "—",
                      "n3": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "2年目以降",
                        "sourceIds": [
                          "eo-simple"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。戸建て向け（eo光ネット【ホームタイプ】【メゾンタイプ】）。マンション向けは料金・特典が異なる。",
              "即割：加入時に2年間の利用を条件に申し込むと月額が割引になる制度（最低利用期間2年）。即割なしは最低利用期間1年。最低利用期間内の解約は所定の解約精算金（金額は公式で確認）。",
              "長割（3年目以降・申し込みが必要）：3年目〜5年目 10ギガ6,303円／5ギガ5,762円／1ギガ5,329円、6年目〜 10ギガ5,971円／5ギガ5,458円／1ギガ5,049円（長割ページ）。eo光シンプルプランは長割の対象外。",
              "1契約回線ごとにブロードバンドユニバーサルサービス料が別途必要。",
              "「トスアップ」＝取次。eo光ネット・eo光シンプルプランのどちらも取次で案内できる（りくさん回答、2026/12/5）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "eo光ネット・シンプルプランとも",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "通常の3,300円",
                "status": "confirmed"
              }
            },
            {
              "item": "標準工事費（24回の分割払い）",
              "normal": {
                "amountYen": 29700,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "24回分割：2カ月目1,249円、3〜25カ月目1,237円",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事費割引：分割払い代金と同額を毎月割引（平日工事のみ）。分割払いの途中で解約すると残債を一括で支払う",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】標準工事費の工事費割引",
                "kind": "monthly_discount",
                "period": "終了日の記載なし",
                "conditions": [
                  "平日のみ",
                  "分割払いの途中で解約すると標準工事費の残債を一括で支払う",
                  "設備状況により追加工事費の場合あり"
                ]
              }
            },
            {
              "item": "土日祝日（年末年始含む）の工事",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "eo光ネット 3,300円。シンプルプランは5,500円（別途）",
                "sourceIds": [
                  "eo-net",
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "工事費割引は平日のみ",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】eoの10ギガ 選べるキャンペーン（はじめ割／つづく割）",
              "normal": {
                "amountYen": 6530,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "10ギガ 即割あり",
                "sourceIds": [
                  "eo-soku"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "はじめ割：最大6カ月間 0円/月（割引総額58,680円）／つづく割：最大30カ月間 3,980円/月（割引総額76,500円）。10ギガコース限定・条件あり",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】eoの10ギガはじめ割（eo暮らしスタート割・eoの10ギガ割・eoの10ギガトクトク割の総称）／eoの10ギガつづく割",
                "kind": "monthly_discount",
                "period": "終了日の記載なし",
                "conditions": [
                  "eo光ネット【ホームタイプ】【メゾンタイプ】10ギガコース限定",
                  "新規お申し込み・即割適用時",
                  "適用条件・期間の詳細は公式で確認"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】eo光シンプルプラン 1年目",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "月",
                "status": "official_check",
                "note": "1年目の通常料金（キャンペーン前）は公式ページに記載なし",
                "sourceIds": [
                  "eo-simple"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "1〜6カ月目 0円/月、7〜12カ月目 500円/月、2年目以降 5,500円/月（1〜6カ月目はeoアプリ登録者限定スタートキャンペーン＋500円割引特典、7〜12カ月目は3,000円プレゼントの充当が条件）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】eoアプリ登録者限定！eo光シンプルプランスタートキャンペーン ほか",
                "kind": "monthly_discount",
                "conditions": [
                  "eoアプリ登録者限定",
                  "7〜12カ月目は3,000円プレゼントを月額料金の支払いに充てた場合"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】他社違約金補填",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "status": "confirmed",
                "note": "他社で発生した解約金・撤去費用を補填する特典（初期費用ではない）",
                "sourceIds": [
                  "eo-penalty"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "他社の解約金・撤去費用を最大60,000円還元（開通後に別途申請）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】他社違約金補填",
                "kind": "cashback",
                "period": "終了日の記載なし",
                "timing": "開通月を1カ月目として6カ月目の末日までに申請",
                "conditions": [
                  "他社の解約金・撤去費用が発生しない場合は対象外",
                  "端末残債は最大10,000円が上限（eo光ネット）",
                  "2026/7/1以降の手続きで条件が変わっている"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "キャンペーンは取次（トスアップ・ぐるポ経由）でも対象（りくさん確認、2026/12/3）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー",
            "targetMobiles": [
              "auスマホ・auタブレット・auケータイの対象プラン（auバリューリンクプラン、使い放題MAX＋ 5G など）1,100円/月割引",
              "U18バリュープランは550円/月割引"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "翌月から 1,100円/月割引（対象プラン）",
              "sourceIds": [
                "eo-au"
              ],
              "checkedDate": "2026-12-05"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "eo光（ネット＋電話）の契約が必要",
              "eo光シンプルプラン・eo光ネット100Mライトコース・eo光ネット(type N)は対象外",
              "1グループに登録できるau・UQ回線は合わせて10回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "eo × mineoセット割",
            "targetMobiles": [
              "mineo（マイそく スーパーライトは対象外）"
            ],
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "セット割期間中",
              "sourceIds": [
                "eo-mineo"
              ],
              "checkedDate": "2026-12-05"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "割引の適用には「eo × mineoセット割」の申請が必要",
              "eoのネットサービス1回線あたりmineo1回線まで"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "UQ mobile 自宅セット割",
            "targetMobiles": [
              "UQ mobile：トクトクプラン2・トクトクプラン・ミニミニプラン・くりこしプラン +5G（S／M／L）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "UQ公式：トクトクプラン2・トクトクプラン・ミニミニプランは1,100円/月、くりこしプランS/M +5Gは638円/月、L +5Gは858円/月（税込）。申し込み翌月から割引",
              "sourceIds": [
                "eo-net",
                "s-uq-jitaku"
              ],
              "checkedDate": "2026-12-15"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "eo光ネットとeo光電話の契約が必要（eo光ネットのページ。UQ公式も「ネット＋電話」が条件）",
              "UQ公式の対象サービス一覧にeo光が載っている（2026/12/15確認）",
              "申し込みが必要。eo光の場合はMy UQ mobileでは申し込めず、au Style／auショップ・UQスポット・電話で手続き（UQ公式）"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。",
            "「トスアップ」＝取次。eo光シンプルプランも取次で利用できる（りくさん回答、2026/12/5）。公式ページは「Web限定お申し込み」と記載しているため、取次での手順は社内の案内に従う（社内確認）。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "Step.1 お申し込みの前に必要な情報の確認：お支払い情報（クレジットカード番号・口座番号など）、ご契約者さま情報（氏名・住所・電話番号・メールアドレス）。",
            "Step.2 お申し込み：Webまたはお電話。お申し込み前に電話・対面での相談も可能。",
            "Step.3 調査：新築・引っ越しの場合は遠隔宅外調査（お客さまは20分程度立ち会い）。今のお住まいで利用の場合は宅内調査と宅内工事を同日に実施。",
            "Step.4 宅内工事：委託会社から日程調整の電話。工事日に1〜2時間程度立ち会い。",
            "Step.5 ご利用開始。"
          ],
          "title": "公式のご利用の流れ（戸建て・eo光ネット）"
        },
        {
          "type": "bullets",
          "items": [
            "Web限定お申し込み → eoアプリ登録 → 宅内外の調査 → 開通工事 → ご利用開始。"
          ],
          "title": "シンプルプランの流れ（公式）"
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "光回線はご利用開始まで約1〜2カ月程度。ご利用開始まで、今お使いのサービスは解約しないよう案内する（公式）。借家・公共住宅などは建物所有者などの承諾が必要な場合あり。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "eo光ネット（戸建て向け）料金・特長（確認日 2026-12-05） https://eonet.jp/home/service/net/",
            "即割について（eo光ネット 戸建て 月額料金表）（確認日 2026-12-05） https://eonet.jp/share/modal/sokuwari.html",
            "長割（eo光ネット 戸建て）（確認日 2026-12-05） https://eonet.jp/home/service/net/longplan/",
            "eo光シンプルプラン（戸建て向け）特長・料金プラン（確認日 2026-12-05） https://eonet.jp/home/service/simple/",
            "ご利用の流れ（戸建て向け）（確認日 2026-12-05） https://eonet.jp/home/flow/",
            "eoの10ギガはキャンペーンが選べる！（確認日 2026-12-05） https://eonet.jp/sp/select-cp/",
            "「他社違約金補填」申請手順について（確認日 2026-12-05） https://eonet.jp/sp/misc/penalty-cover.html",
            "eo光 × au「auスマートバリュー」（確認日 2026-12-05） https://eonet.jp/service/set/eoxau/",
            "eo × mineoセット割（確認日 2026-12-05） https://eonet.jp/service/set/eoxmineo/"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（eo公式ページを再取得して確認）。キャンペーンの印は既存の対応表にあわせて【キャンペーン・2026/12/3】。",
            "eo光シンプルプランの1年目の通常料金、解約精算金の金額：公式で確認。UQ mobile 自宅セット割はトクトクプラン2などで1,100円/月（UQ公式・2026/12/15確認）。",
            "ぐるポ側の取次の社内手順：社内確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "近畿2府4県＋福井県の一部にあるお店",
            "お店で話を聞いて、関心があればあとで手続きを考えたいお店",
            "戸建てタイプのお店で、ネットとあわせて電話・テレビもまとめたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "エリアの外にあるお店",
            "開業までの日数が短く、開通（約1〜2カ月）を待てないお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」",
            "「お店の住所は、eo光のエリアに入っているかご存じですか。」",
            "「手続きは、Webと電話のどちらがやりやすいですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「お忙しいところすみません。今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「eo光は、eo独自の光回線とプロバイダーが一体になったサービスです。戸建ては『eo光ネット』と、ネットだけの『eo光シンプルプラン（10ギガ）』の2つがあり、どちらもこちらのご案内でお伝えできます。」"
        },
        {
          "type": "talk",
          "body": "「公式の手続きはWebか電話で、電話相談の予約もできます。ご興味があれば、流れだけご説明しますね。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "他社と共用しない独自回線で、混雑状況を見て自社で回線を増強している、と公式に記載。",
            "エリアは近畿2府4県＋福井県の一部。速度はプランにより異なり、ベストエフォート。",
            "【通常】eo光ネット（即割・2年条件）：10ギガ6,530円／5ギガ5,960円／1ギガ5,500円/月（即割ありは毎年同じ金額。即割なしは1〜2年目が高い）。シンプルプランは2年目以降5,500円/月。",
            "eo光（通常）との中身の違いは、対応表では5枚目の手続きの記載だけ。お店に話す内容（プラン・料金・工事）は同じ。",
            "セット割：あり（リサーチ資料）。auスマートバリュー（対象プランは1,100円/月割引・スマホ側）、eo×mineoセット割（330円/月・回線側）。UQ mobile自宅セット割もあり、トクトクプラン2などは1,100円/月割引（UQ公式）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「急に声をかけられても困る」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「すみません、お時間を取らせてしまいました。聞くだけでも大丈夫ですし、また日を改めても大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「手続きが面倒そう」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「公式の手続きはWebか電話です。電話で相談したい場合は、予約もできます。どちらがやりやすいか、一緒に考えましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線の違約金が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「他社の違約金・撤去費用を最大60,000円還元する特典があります。開通後に別途申請が必要です。今の契約の条件とあわせて確かめてみませんか。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "開通まで約1〜2カ月。",
            "【キャンペーン・2026/12/3】工事費29,700円（24回払い）を同額割引（平日のみ。途中でやめたときは残りを一括）。手数料3,300円別。",
            "【キャンペーン・2026/12/3】10ギガは「はじめ割」か「つづく割」を選ぶ（条件あり）。",
            "【キャンペーン・2026/12/3】他社の違約金・撤去費用を最大60,000円還元。開通後に別途申請。終了日は公式に記載なし。",
            "公式ページの「Web手続き限定」の記載と異なる点があるため、手続きの手順は社内の案内に従う（確認メモ）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "eo-net",
        "label": "eo光ネット（戸建て向け）料金・特長",
        "url": "https://eonet.jp/home/service/net/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-soku",
        "label": "即割について（eo光ネット 戸建て 月額料金表）",
        "url": "https://eonet.jp/share/modal/sokuwari.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-long",
        "label": "長割（eo光ネット 戸建て）",
        "url": "https://eonet.jp/home/service/net/longplan/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-simple",
        "label": "eo光シンプルプラン（戸建て向け）特長・料金プラン",
        "url": "https://eonet.jp/home/service/simple/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-flow",
        "label": "ご利用の流れ（戸建て向け）",
        "url": "https://eonet.jp/home/flow/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-select",
        "label": "eoの10ギガはキャンペーンが選べる！",
        "url": "https://eonet.jp/sp/select-cp/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-penalty",
        "label": "「他社違約金補填」申請手順について",
        "url": "https://eonet.jp/sp/misc/penalty-cover.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-au",
        "label": "eo光 × au「auスマートバリュー」",
        "url": "https://eonet.jp/service/set/eoxau/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-mineo",
        "label": "eo × mineoセット割",
        "url": "https://eonet.jp/service/set/eoxmineo/",
        "checkedDate": "2026-12-05"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店の住所がeo光のエリアか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "最初に「聞くだけでも大丈夫です」と伝えた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "eo光ネットとシンプルプランの違いを説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "工事費29,700円（24回払い）の同額割引（平日のみ、途中でやめたときは残りを一括）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "手続きの手順は社内の案内に従うことを知っている",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-7",
        "label": "違約金・撤去費用の還元（最大60,000円、開通後に別途申請）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-11-q1",
        "aspect": "問1",
        "question": "eo光（トスアップ）で案内できるプランはどれですか。",
        "choices": [
          "eo光ネットだけ",
          "シンプルプランだけ",
          "どちらも案内できる",
          "どちらも案内できない"
        ],
        "answerIndex": 2,
        "explanation": "eo光ネットとeo光シンプルプラン（10ギガ）のどちらも案内できます。"
      },
      {
        "id": "prod-4-11-q2",
        "aspect": "問2",
        "question": "eo光の公式の手続きの方法はどれですか。",
        "choices": [
          "Webか電話（電話相談の予約も可）",
          "店頭だけ",
          "郵送だけ",
          "手続きはいらない"
        ],
        "answerIndex": 0,
        "explanation": "公式の手続きはWebか電話で、電話相談の予約もできます。トスアップでの手順は社内の案内に従います。"
      },
      {
        "id": "prod-4-11-q3",
        "aspect": "問3",
        "question": "他社の違約金・撤去費用の還元について、正しいのはどれですか。",
        "choices": [
          "手続きのときに自動で戻る",
          "最大60,000円還元で、開通後に別途申請",
          "還元はない",
          "開通前に申請する"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】他社の違約金・撤去費用を最大60,000円還元。開通後に別途申請。終了日は公式に記載なし。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "近畿2府4県＋福井県の一部にあるお店",
        "お店で話を聞いて、関心があればあとで手続きを考えたいお店",
        "戸建てタイプのお店で、ネットとあわせて電話・テレビもまとめたいお店"
      ],
      "notRecommendedFor": [
        "エリアの外にあるお店",
        "開業までの日数が短く、開通（約1〜2カ月）を待てないお店"
      ]
    },
    "faqs": [
      {
        "question": "「急に声をかけられても困る」",
        "counterTalk": "「すみません、お時間を取らせてしまいました。聞くだけでも大丈夫ですし、また日を改めても大丈夫です。」"
      },
      {
        "question": "「手続きが面倒そう」",
        "counterTalk": "「公式の手続きはWebか電話です。電話で相談したい場合は、予約もできます。どちらがやりやすいか、一緒に考えましょう。」"
      },
      {
        "question": "「今の回線の違約金が心配」",
        "counterTalk": "「他社の違約金・撤去費用を最大60,000円還元する特典があります。開通後に別途申請が必要です。今の契約の条件とあわせて確かめてみませんか。」"
      }
    ]
  },
  "prod-4-19": {
    "productName": "コミファホームwifi",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "コミュファじたくWi-Fi by au 5G＝au 5G回線のホームルーター（Wi-Fi 7）。工事不要でコンセントに挿すだけ。端末はレンタル。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "menu",
                "label": "メニュー"
              },
              {
                "key": "price",
                "label": "月額料金（円/月・税込、端末レンタル858円込み）",
                "align": "right"
              },
              {
                "key": "disc",
                "label": "U29割引 または 光セット割引 適用時",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "コミュファじたくWi-Fi by au 5G",
                "rows": [
                  {
                    "cells": {
                      "menu": "自動更新あり（3年）",
                      "price": {
                        "amountYen": 5170,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "cf-jitaku"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "disc": {
                        "amountYen": 4840,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "計算：5,170−330",
                        "sourceIds": [
                          "cf-jitaku"
                        ],
                        "checkedDate": "2026-12-03"
                      }
                    }
                  },
                  {
                    "cells": {
                      "menu": "自動更新なし",
                      "price": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "cf-jitaku"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "disc": "対象外（自動更新ありが対象）"
                    }
                  }
                ]
              },
              {
                "label": "Netflixパック（Netflixパック割引適用後の料金）",
                "rows": [
                  {
                    "cells": {
                      "menu": "自動更新あり（3年）",
                      "price": {
                        "amountYen": 6705,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "3年目以降",
                        "sourceIds": [
                          "cf-jitaku"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "disc": "上記金額より330円割引"
                    }
                  },
                  {
                    "cells": {
                      "menu": "自動更新なし",
                      "price": {
                        "amountYen": 7035,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "cf-jitaku"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "disc": "対象外"
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。ポータル表記「コミファホームwifi」＝コミュファ「じたくWi-Fi by au 5G」（りくさん確認済み、2026/12/3）。",
              "自動更新ありメニューは3年単位で自動更新。更新期間（満了月とその翌月・翌々月）以外の解約は契約解除料として月額料金1カ月分。自動更新なしは解除料なし。",
              "【キャンペーン・2026/12/3】自動更新ありの「2年間 3,580円/月」は、じたくWi-Fi2年間割引キャンペーン適用の料金（次の章）。",
              "対象エリア：au 5G対応エリアかつ中部5県（愛知・岐阜・三重・静岡・長野）。契約した住所でのみ利用可。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 5500,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "cf-jitaku"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】じたくWi-Fi事務手数料24カ月割：230円/月×24カ月＝最大5,520円を月額料金から割引",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】じたくWi-Fi事務手数料24カ月割",
                "kind": "monthly_discount",
                "period": "2026/12/1〜終了日未定",
                "timing": "サービス開始月の翌月を1カ月目として24カ月目まで",
                "conditions": [
                  "適用条件は公式で確認"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】じたくWi-Fi2年間割引キャンペーン（自動更新あり）",
              "normal": {
                "amountYen": 5170,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "自動更新あり 月額",
                "sourceIds": [
                  "cf-jitaku"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 3580,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "2年間。3年目以降5,170円",
                "sourceIds": [
                  "cf-jitaku"
                ],
                "checkedDate": "2026-12-03"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】じたくWi-Fi2年間割引キャンペーン",
                "kind": "monthly_discount",
                "period": "終了日の記載なし"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】じたくWi-Fi乗りかえキャンペーン2",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "status": "official_check",
                "note": "他社で発生した契約解除料・撤去工事費（額は他社による）",
                "sourceIds": [
                  "cf-jitaku"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "他社の契約解除料・撤去工事費相当分を最大50,000円分還元",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】じたくWi-Fi乗りかえキャンペーン2",
                "kind": "cashback",
                "period": "2026/5/1〜終了日未定"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "開始時のキャンペーン（事務手数料無料、スタートキャンペーン最大30,000円）は2026/3/1〜4/30の期間限定で、現在は対象外（ニュースリリース）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "光セット割引（コミュファ光とのセット）",
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "月額料金より330円割引",
              "sourceIds": [
                "cf-jitaku"
              ],
              "checkedDate": "2026-12-03"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "自動更新ありメニューが対象",
              "お客さま自身で別途申し込みが必要",
              "U29割引とは併用不可（両方満たす場合は光セット割引）"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "U29割引（29歳以下）",
            "discount": {
              "amountYen": 330,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "月額料金より330円割引",
              "sourceIds": [
                "cf-jitaku"
              ],
              "checkedDate": "2026-12-03"
            },
            "appliesTo": "line_bill",
            "conditions": [
              "ご利用月の末日に契約者が満29歳以下",
              "自動更新ありメニューが対象",
              "利用開始月・終了月は適用されない"
            ]
          }
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "auスマートバリュー・UQ mobile 自宅セット割",
            "targetMobiles": [
              "au（今のプランは1,100円/月、U18バリュープランは550円/月）",
              "UQ mobile（トクトクプラン2などは1,100円/月。じたくWi-Fiが対象かは要確認）"
            ],
            "discount": {
              "amountYen": 1100,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-au-smartvalue"
              ],
              "checkedDate": "2026-12-15",
              "note": "auスマートバリューの額。auの今のプラン（auバリューリンクプランなど）で1,100円/月、U18バリュープランは550円/月。au公式の対象に「コミュファじたくWi-Fi by au 5G」がある。UQ mobile 自宅セット割の額はUQ公式でトクトクプラン2などが1,100円/月（税込）。ただしUQ公式の対象一覧（2026/12/15確認）に「コミュファじたくWi-Fi」の名前はない"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "ニュースリリース（2026/2/27）に対象と記載",
              "au公式のauスマートバリューの対象に「コミュファじたくWi-Fi by au 5G」が載っている（2026/12/15確認）",
              "UQ mobile 自宅セット割：UQ公式の対象一覧（2026/12/15確認）にコミュファ光はあるが「コミュファじたくWi-Fi」の名前はない。対象かは要確認（公式に記載なし）"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "STEP 1 お申し込み：「自動更新あり」または「自動更新なし」を申し込む（Webか電話）。",
            "STEP 2 ルーター受け取り：申し込み完了後、自宅に配送。",
            "STEP 3 コンセントに挿して利用開始。Wi-Fiに接続して利用。"
          ],
          "title": "公式のご利用までの流れ"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "申し込み前に提供エリアを確認。利用開始にはクレジットカードの登録が必要。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "お店・法人名義（要確認）：公式はじたくWi-Fiを住まい向け（戸建住宅の案内の中、「中部5県にお住まいのお客さま」）として紹介している。お店に置いて使う場合や法人名義で契約できるかは、申し込み前にコミュファに確かめる。"
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "コミュファじたくWi-Fi by au 5G（コミュファ光公式）（確認日 2026-12-15） https://www.commufa.jp/services/information_jitakuwifi/",
            "ctcニュースリリース「コミュファじたくWi-Fi by au 5Gを3月1日より提供開始」（2026/2/27）（確認日 2026-12-15） https://www.ctc.co.jp/news/2026/20260227-2/"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：既存の対応表の2026/12/3。",
            "auスマートバリューの割引額：auの今のプランで1,100円/月、U18バリュープランは550円/月（au公式、2026/12/15確認）。UQ mobile 自宅セット割の割引額はトクトクプラン2などで1,100円/月（UQ公式、2026/12/15確認）。ただしUQ公式の対象一覧に「コミュファじたくWi-Fi」の名前はなく、対象かは要確認。",
            "事務手数料24カ月割の適用条件：公式で確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "中部5県（愛知・岐阜・三重・静岡・長野）で、au 5Gの対応エリアにあるお店",
            "工事ができない、または工事の許可がもらえない建物のお店",
            "ルーターが届いたら、コンセントに挿してすぐ使いたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "中部5県の外、またはau 5Gの対応エリアの外にあるお店",
            "契約した住所の外へ持ち出して使いたい場合",
            "たくさんの端末をつなぎ続ける使い方で、光回線を希望するお店"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店は、中部5県の中にありますか。」",
            "「お店の建物で、回線を引く工事はできそうですか。」",
            "「お店では、ネットに何台くらいの機器をつなぎますか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「コミュファじたくWi-Fiは、au 5Gの回線を使うホームルーターです。工事はいらず、コンセントに挿すだけで使えます。端末はレンタルです。」"
        },
        {
          "type": "talk",
          "body": "「対象は、au 5Gの対応エリアで、かつ中部5県です。お店の住所が対象か、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "光回線は工事で光ファイバーを引く。じたくWi-Fiは工事不要で、コンセントに挿すだけ。",
            "コミュファの公式も、超低遅延のゲームや、たくさんの端末をつなぎ続ける使い方なら光回線をすすめている。用途で選ぶ。",
            "【通常】自動更新あり（3年）5,170円/月、自動更新なし5,500円/月（端末レンタル858円込み）。事務手数料5,500円。",
            "ふだん使うスタンダードモードは月間容量の上限なし（混雑時は速度制限の場合あり・ベストエフォート）。プラスエリアモードは月30GBを超えると、月末まで送受信最大128kbpsになる。"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "データ量の決まり（公式・2026/12/15確認）：上限がないのはスタンダードモードのとき。プラスエリアモードは、月間データ容量30GBを超えると当月末まで送受信最大128kbpsに制限される。"
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事がないのは助かるけど、速度が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ご心配ですよね。ふだん使うスタンダードモードなら月間容量の上限はありませんが、混雑時は速度が制限される場合があります（ベストエフォート）。お店の使い方をお聞きして、光回線と比べてみるだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「2年たったら高くなるの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「2年間割引は、自動更新ありで2年間3,580円/月、3年目以降は5,170円/月です。先にお伝えしておきますね。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「割引は重ねられる？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「29歳以下の『U29割引』か、コミュファ光とセットの『光セット割引』で月330円引きですが、2つは併用できません。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "住所によって使えない場合があるので、手続きの前に提供エリアを確かめる。契約した住所でのみ使える。",
            "流れ：①Webか電話で手続き②ルーターが自宅に届く③コンセントに挿してWi-Fi接続。",
            "【キャンペーン・2026/12/3】2年間割引：自動更新ありで2年間3,580円/月、3年目以降5,170円/月。",
            "【キャンペーン・2026/12/3】乗りかえで他社解除料などを最大5万円分還元／事務手数料24カ月割（最大5,520円）。",
            "プラスエリアモードは月30GBを超えると月末まで送受信最大128kbps。上限がないのはスタンダードモードのとき。",
            "お店に置いて使う場合・法人名義で契約できるかは、申し込み前にコミュファに確かめる（公式は住まい向けとして紹介）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "cf-jitaku",
        "label": "コミュファじたくWi-Fi by au 5G（コミュファ光公式）",
        "url": "https://www.commufa.jp/services/information_jitakuwifi/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "cf-news",
        "label": "ctcニュースリリース「コミュファじたくWi-Fi by au 5Gを3月1日より提供開始」（2026/2/27）",
        "url": "https://www.ctc.co.jp/news/2026/20260227-2/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-au-smartvalue",
        "label": "au公式 auスマートバリュー",
        "url": "https://www.au.com/mobile/charge/charge-discount/smartvalue/",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店が中部5県で、au 5Gの対応エリアか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "お店で工事ができるか聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "月額（自動更新あり5,170円／なし5,500円、端末レンタル込み）を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "2年間割引（2年間3,580円、3年目以降5,170円）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "U29割引と光セット割引は併用できない、と伝えた",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "契約した住所でのみ使えることを伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-19-q1",
        "aspect": "問1",
        "question": "コミュファじたくWi-Fiの対象エリアはどこですか。",
        "choices": [
          "全国",
          "au 5G対応エリアかつ中部5県（愛知・岐阜・三重・静岡・長野）",
          "九州7県",
          "近畿2府4県"
        ],
        "answerIndex": 1,
        "explanation": "対象はau 5G対応エリアかつ中部5県です。契約した住所でのみ使えます。"
      },
      {
        "id": "prod-4-19-q2",
        "aspect": "問2",
        "question": "じたくWi-Fiの端末はどうなりますか。",
        "choices": [
          "購入",
          "レンタル",
          "持ち込み",
          "端末はいらない"
        ],
        "answerIndex": 1,
        "explanation": "端末はレンタルで、月額に端末レンタル858円が含まれています。"
      },
      {
        "id": "prod-4-19-q3",
        "aspect": "問3",
        "question": "U29割引と光セット割引について、正しいのはどれですか。",
        "choices": [
          "両方使える",
          "どちらか一方で月330円引き（併用不可）",
          "どちらもない",
          "法人だけ対象"
        ],
        "answerIndex": 1,
        "explanation": "【通常】29歳以下の「U29割引」か、コミュファ光とセットの「光セット割引」で月330円引き。併用はできません。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "中部5県（愛知・岐阜・三重・静岡・長野）で、au 5Gの対応エリアにあるお店",
        "工事ができない、または工事の許可がもらえない建物のお店",
        "ルーターが届いたら、コンセントに挿してすぐ使いたいお店"
      ],
      "notRecommendedFor": [
        "中部5県の外、またはau 5Gの対応エリアの外にあるお店",
        "契約した住所の外へ持ち出して使いたい場合",
        "たくさんの端末をつなぎ続ける使い方で、光回線を希望するお店"
      ]
    },
    "faqs": [
      {
        "question": "「工事がないのは助かるけど、速度が心配」",
        "counterTalk": "「ご心配ですよね。ふだん使うスタンダードモードなら月間容量の上限はありませんが、混雑時は速度が制限される場合があります（ベストエフォート）。お店の使い方をお聞きして、光回線と比べてみるだけでも大丈夫です。」"
      },
      {
        "question": "「2年たったら高くなるの？」",
        "counterTalk": "「2年間割引は、自動更新ありで2年間3,580円/月、3年目以降は5,170円/月です。先にお伝えしておきますね。」"
      },
      {
        "question": "「割引は重ねられる？」",
        "counterTalk": "「29歳以下の『U29割引』か、コミュファ光とセットの『光セット割引』で月330円引きですが、2つは併用できません。」"
      }
    ]
  },
  "prod-4-10": {
    "productName": "ドコモ光（T）事業者変更（ISP：GMO）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です。事業者変更は、他社の光コラボ（フレッツ設備のサービス）から工事なしでドコモ光へ切り替える手続きです。ISPはGMOとくとくBB（タイプA）。月額は新規と同じ提供条件書の区分です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "provider",
                "label": "プロバイダ区分",
                "align": "left"
              },
              {
                "key": "y2",
                "label": "2年定期あり",
                "align": "right"
              },
              {
                "key": "no",
                "label": "定期契約なし",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大概ね1Gbps）。OCN インターネット・GMOとくとくBBはタイプA（月額はタイプAの行）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 4950,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 4620,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5280,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 3630,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 4730,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "10ギガ（戸建・マンションとも同額。提供条件書のNTT提供分）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8250,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "単独タイプ",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7260,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "提携CATV タイプC（提供条件書に記載）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション（10ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "この項目の案内対象：ドコモ光（取次）事業者変更、ISPはGMOとくとくBB（タイプA）",
              "月額基本料はペア回線の有無で変わらない（提供条件書の料金表はペアで区別していない）。",
              "旧OCN（タイプB）・ドコモnet・plalaは2024年3月1日から新規受付停止。OCN インターネットはドコモ提供のタイプA。",
              "『ドコモ光ミニからの移行割引中』の行は、配置図の方針に合わせ表の本体から省略。詳細は提供条件書で確認。",
              "2年定期の更新期間外の解約金（2022年7月以降の手続き）：戸建5,500円／マンション4,180円。2022年6月30日以前の手続きは14,300円／8,800円。"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "GMOとくとくBB独自の特典は、りくさん回答（2026/12/5）により『公式で確認』とします。https://gmobb.jp/service/docomohikari/ は箱からHTTP 403で未確認です。"
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "事業者変更は工事が原則なく、かかるのは事務手数料4,950円です。初期費用の合計は、速度変更などで工事料がかかる場合があるため『公式で確認』です。新規の工事料（2026/6/1以降の手続き：屋内配線あり28,600円、なし18,260円）と、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与する特典は、新規／光回線再利用向けで、事業者変更は対象外です。乗り換え特典（最大100,000pt）は事業者変更も対象、転用は対象外です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-collabo"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "工事料（速度変更等を伴わない事業者変更）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "工事は原則なし（公式）。0円は『工事なし』の意味。速度変更等は工事料（額は公式で確認）"
              },
              "afterCampaign": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-koji"
                ],
                "checkedDate": "2026-12-03",
                "note": "新規工事料特典は新規／光回線再利用が対象で、事業者変更は対象外（公式）。特典は円での値引きではなく、dポイント（期間・用途限定）の24か月付与。事業者変更は対象外。"
              }
            },
            {
              "item": "初期費用の合計",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-collabo",
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-15",
                "note": "工事がいらない事業者変更の場合（事務手数料4,950円だけ）。速度変更やオプションで工事がいるときは別に工事料がかかる（額は公式ページに記載なし）"
              },
              "afterCampaign": {
                "text": "工事なしなら4,950円（事務手数料）。新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）は事業者変更は対象外。",
                "status": "confirmed"
              }
            },
            {
              "item": "変更前事業者の解約金・工事費残債",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-docomo-collabo"
                ],
                "checkedDate": "2026-12-03",
                "note": "ドコモ公式ページに記載なし。変更前事業者の条件による"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】乗り換え特典は事業者変更も対象。解約金・撤去工事費等の相当分を最大100,000pt。新規工事料特典（dポイント（期間・用途限定）の24か月付与。円での値引きではない）は対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 乗り換え特典",
                "kind": "point_refund",
                "period": "現行条件で掲載中。終了日の記載なし（2026/12/3確認）",
                "conditions": [
                  "事業者変更は対象、転用は対象外",
                  "証明書の提出・dポイントクラブ会員等が条件",
                  "ぐるポ経由の扱いの細部は公式で確認"
                ]
              }
            },
            {
              "item": "GMOとくとくBB独自の特典",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-gmo"
                ],
                "checkedDate": "2026-12-05",
                "note": "りくさん回答（2026/12/5）：GMO独自特典は分からないため『公式で確認』。gmobb.jpは箱から403"
              },
              "afterCampaign": {
                "text": "GMO独自の特典（キャッシュバック・ルーター等）は公式で確認。",
                "status": "official_check"
              }
            }
          ]
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "事業者変更でも、ペア回線を同一名義で設定する場合の条件は新規と同じ（公式）。ペアなしでセット割が適用されるかは公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "ドコモ光セット割",
            "targetMobiles": [
              "ドコモ光契約と同一ファミリー割引グループ内の対象プランの携帯電話",
              "対象プランの一覧はドコモ公式で確認（この対応表にはプラン名の全リストはない）"
            ],
            "discount": {
              "amountYen": 1210,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-docomo-charge",
                "s-docomo-kihon"
              ],
              "checkedDate": "2026-12-03",
              "note": "公式の図・提供条件書：スマホ料金から永年最大1,210円/月。実際の額はプランによる"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "ペア回線を設定する場合は、ドコモ光と携帯の名義を同一にする必要がある（提供条件書）",
              "ペアなし契約での適用可否は公式で確認",
              "ドコモ光とペア回線の契約期間は別（対応表）"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です（りくさん回答・2026/12/5）。案内はぐるポの取次経由が一般です。取次・代理店独自の報酬や手順は公式に記載がなく、社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "現在の事業者で事業者変更承諾番号を取得する（有効15日）",
            "電話／Web／ショップで手続きする。ぐるポ取次の窓口扱いは社内確認／公式で確認",
            "書類を受け取る",
            "接続設定する（工事は原則なし。速度変更等は工事料）",
            "NTT直契約のオプションは、手続き前に情報開示の同意が必要",
            "変更前のプロバイダへ切替日を連絡する（公式）",
            "変更前事業者の解約条件は、ドコモ公式に記載がないため各社で確認"
          ],
          "title": "公式の事業者変更の流れ"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "対象は光コラボ（ドコモ以外のフレッツ設備サービス）を利用中の方。フレッツ光（NTT直契約）からは転用、回線がない場合は新規。"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "料金は提供条件書と公式ページ（2026/12/3確認）です。GMO公式は未取得です。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "ドコモ光 料金 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/charge/",
            "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）（確認日 2026-12-03） https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
            "ドコモ光 事業者変更 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/collabo_change/",
            "ドコモ光 乗り換え特典 公式（確認日 2026-12-03） https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
            "ドコモ光 プロバイダ一覧 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/provider_list/",
            "ドコモ光 1ギガ対応プロバイダ一覧（2026年9月2日版）（確認日 2026-12-03） https://www.docomo.ne.jp/binary/pdf/internet/hikari/common/docomo_hikari_provider.pdf",
            "GMOとくとくBB ドコモ光（箱からHTTP 403のため未確認）（確認日 2026-12-03） https://gmobb.jp/service/docomohikari/"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：GMO独自特典（ブラウザ要）／速度変更時の工事料の額／変更前の解約金／ペアなしでのセット割／乗り換え特典の期間。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "今、他社の光コラボ（フレッツの設備を使うサービス）をお使いのお店",
            "工事なしで、ドコモ光に切り替えたいお店",
            "お店でドコモのスマホをお使いで、スマホとのセット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光をお使いの場合（転用の商材で案内）",
            "これから新しく回線を引く場合（新規の商材で案内）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今のお店の回線は、どこの会社の名前になっていますか。」",
            "「今の契約に、解約の条件や更新の時期はありますか。」",
            "「お店でお使いのスマホは、ドコモですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「他社の光コラボをお使いなら、工事なしでドコモ光に切り替えられる場合があります。これを『事業者変更』といいます。」"
        },
        {
          "type": "talk",
          "body": "「今の契約の解約条件も、あわせて確かめておきたいですね。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "事業者変更＝他社の光コラボから工事なしでドコモ光へ切り替える形。転用（フレッツ光から）とは、今の回線が違う。",
            "プロバイダ：GMOとくとくBB（タイプA）。個人・法人名義とも契約できると一覧に記載。GMO独自の特典は公式で確認。",
            "【通常】タイプA 2年定期：戸建5,720円／マンション4,400円。定期なし：7,370円／5,500円。",
            "セット割は、同一ファミリー割引グループの対象プランが月最大1,210円引き（ペア回線は同一名義）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の会社に不満はない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「番号を取るのが面倒」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「事業者変更承諾番号は、今の事業者から取ります。有効は15日です。取る時期を一緒に考えましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の解約金が心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「乗り換え特典で、解約金相当を最大10万pt進呈するものがあります（事業者変更も対象）。今の解約条件とあわせて確かめてみませんか。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①今の事業者で事業者変更承諾番号を取る（有効15日）②電話／Web／ショップで手続き③書類を受け取る④接続設定。事務手数料4,950円。",
            "NTTと直接契約しているオプションは、手続きの前に情報開示の同意が必要。",
            "速度変更などは工事料がかかる。変更前の事業者の解約条件も確かめる。",
            "【キャンペーン・2026/12/3】乗り換え特典は事業者変更も対象：解約金相当を最大10万pt。新規工事料の特典は対象外。",
            "新規の工事料（2026/6/1以降の手続き：屋内配線あり28,600円、なし18,260円）と、dポイント（期間・用途限定）を24か月に分けて付与する特典は新規向けで、事業者変更は対象外。円での値引きではない。初期費用の合計は、速度変更などで工事料がかかる場合があるため公式で確認。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-docomo-charge",
        "label": "ドコモ光 料金 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/charge/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-kihon",
        "label": "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）",
        "url": "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-subscribe",
        "label": "ドコモ光 新規申し込み 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/subscribe/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-collabo",
        "label": "ドコモ光 事業者変更 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-koji",
        "label": "ドコモ光 新規工事料特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-docomo-norikae",
        "label": "ドコモ光 乗り換え特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider",
        "label": "ドコモ光 プロバイダ一覧 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/provider_list/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider-pdf",
        "label": "ドコモ光 1ギガ対応プロバイダ一覧（2026年9月2日版）",
        "url": "https://www.docomo.ne.jp/binary/pdf/internet/hikari/common/docomo_hikari_provider.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-ocn-tokuten",
        "label": "OCN インターネット ドコモ光 特典 公式",
        "url": "https://service.ocn.ne.jp/hikari/ocn-internet/docomohikari/tokuten/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-gmo",
        "label": "GMOとくとくBB ドコモ光（箱からHTTP 403のため未確認）",
        "url": "https://gmobb.jp/service/docomohikari/",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線が光コラボか確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "今の事業者の解約条件を聞いた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-4",
        "label": "事業者変更承諾番号の取り方と有効15日を説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "事務手数料4,950円を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "乗り換え特典（最大10万pt）は事業者変更も対象、新規工事料特典（dポイントの24か月付与。円の値引きではない）は対象外、初期費用の合計は公式で確認、と言える",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "NTTと直接契約のオプションは情報開示の同意が必要なことを知っている",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-10-q1",
        "aspect": "問1",
        "question": "ドコモ光の事業者変更で、工事はどうなりますか。",
        "choices": [
          "いつも必要",
          "なしで切り替えられる",
          "2回必要",
          "立ち会いが必要"
        ],
        "answerIndex": 1,
        "explanation": "事業者変更は、他社の光コラボから工事なしでドコモ光へ切り替えられます。速度変更などは工事料がかかります。"
      },
      {
        "id": "prod-4-10-q2",
        "aspect": "問2",
        "question": "事業者変更で使える特典はどれですか。",
        "choices": [
          "新規工事料の特典",
          "乗り換え特典（解約金相当を最大10万pt）",
          "どちらも使える",
          "どちらも使えない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】乗り換え特典は事業者変更も対象です。新規工事料の特典は対象外です。"
      },
      {
        "id": "prod-4-10-q3",
        "aspect": "問3",
        "question": "事業者変更の手続きの前に、同意が必要になることがあるのはどれですか。",
        "choices": [
          "NTTと直接契約しているオプションの情報開示",
          "スマホの乗り換え",
          "建物の引き込み許可",
          "何もいらない"
        ],
        "answerIndex": 0,
        "explanation": "NTTと直接契約しているオプションは、手続きの前に情報開示の同意が必要です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "今、他社の光コラボ（フレッツの設備を使うサービス）をお使いのお店",
        "工事なしで、ドコモ光に切り替えたいお店",
        "お店でドコモのスマホをお使いで、スマホとのセット割も気になるお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光をお使いの場合（転用の商材で案内）",
        "これから新しく回線を引く場合（新規の商材で案内）"
      ]
    },
    "faqs": [
      {
        "question": "「今の会社に不満はない」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「番号を取るのが面倒」",
        "counterTalk": "「事業者変更承諾番号は、今の事業者から取ります。有効は15日です。取る時期を一緒に考えましょう。」"
      },
      {
        "question": "「今の解約金が心配」",
        "counterTalk": "「乗り換え特典で、解約金相当を最大10万pt進呈するものがあります（事業者変更も対象）。今の解約条件とあわせて確かめてみませんか。」"
      }
    ]
  },
  "prod-4-7": {
    "productName": "ドコモ光（T）新規・ペアあり（ISP：GMO）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です。この項目は新規・ペアありで、ISPはGMOとくとくBB（タイプA）。月額はOCN インターネット（同じくタイプA）と同額で、ペアの有無でも変わりません。下表は提供条件書の全区分です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "provider",
                "label": "プロバイダ区分",
                "align": "left"
              },
              {
                "key": "y2",
                "label": "2年定期あり",
                "align": "right"
              },
              {
                "key": "no",
                "label": "定期契約なし",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大概ね1Gbps）。OCN インターネット・GMOとくとくBBはタイプA（月額はタイプAの行）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 4950,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 4620,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5280,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 3630,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 4730,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "10ギガ（戸建・マンションとも同額。提供条件書のNTT提供分）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8250,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "単独タイプ",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7260,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "提携CATV タイプC（提供条件書に記載）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション（10ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "この項目の案内対象：ドコモ光（取次）新規・ペアあり、ISPはGMOとくとくBB（タイプA）",
              "月額基本料はペア回線の有無で変わらない（提供条件書の料金表はペアで区別していない）。",
              "旧OCN（タイプB）・ドコモnet・plalaは2024年3月1日から新規受付停止。OCN インターネットはドコモ提供のタイプA。",
              "『ドコモ光ミニからの移行割引中』の行は、配置図の方針に合わせ表の本体から省略。詳細は提供条件書で確認。",
              "2年定期の更新期間外の解約金（2022年7月以降の手続き）：戸建5,500円／マンション4,180円。2022年6月30日以前の手続きは14,300円／8,800円。"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "GMOとくとくBB独自の特典は、りくさん回答（2026/12/5）により『公式で確認』とします。https://gmobb.jp/service/docomohikari/ は箱からHTTP 403で未確認です。"
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は契約事務手数料4,950円に、工事料が加わります。工事料は2026/6/1以降の手続きで、屋内配線あり28,600円、屋内配線なし18,260円、派遣工事なし3,300円です（税込）。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。【キャンペーン・2026/12/3】は円での値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します。ペア回線がある場合、dポイントはペア回線に付与されます。GMO独自の特典は公式で確認です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "工事料（2026/6/1以降の手続き・屋内配線あり）",
              "normal": {
                "amountYen": 28600,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "2026/6/1以降の手続き。古い資料の22,000円と混同しない",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事料相当をdポイント（期間・用途限定）で、利用開始月の7か月後から24か月に分けて付与する。円での値引きではない。1か月あたりの付与ポイント数は公式に明記がないため計算して書いていない（公式で確認）。屋内配線あり28,600円相当が対象。フレッツ光・CATVからの切り替えは対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペア回線がある場合はペア回線にポイントを付与。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "工事料（2026/6/1以降の手続き・屋内配線なし）",
              "normal": {
                "amountYen": 18260,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "2026/6/1以降の手続き",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事料相当をdポイント（期間・用途限定）で、利用開始月の7か月後から24か月に分けて付与する。円での値引きではない。屋内配線なし18,260円相当が対象。1か月あたりの付与ポイント数は公式に明記がないため計算して書いていない（公式で確認）。フレッツ光・CATVからの切り替えは対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペア回線がある場合はペア回線にポイントを付与。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "初期費用の合計",
              "normal": {
                "amountYen": 33550,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "代表例（派遣工事・屋内配線あり）：事務手数料4,950円＋工事料28,600円＝33,550円。屋内配線がないときは工事料18,260円で合計23,210円。派遣工事がないときは工事料3,300円で合計8,250円。該当する場合は土日休日の派遣工事割増3,300円が別途かかる。キャンペーンは円での値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与する。事務手数料4,950円は別途現金。",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "代表例の合計33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。キャンペーンは円での値引きではなく、工事料相当のdポイント（期間・用途限定）を、利用開始月の7か月後から24か月に分けて付与する。事務手数料4,950円は別途現金。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペア回線がある場合はペア回線にポイントを付与。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "土日休日の派遣工事の割増",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-koji",
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-15",
                "note": "新規工事料特典の対象外（公式：土日・祝日工事の追加工事料は特典対象外）。現金で別にかかる"
              }
            },
            {
              "item": "他社の解約金・撤去工事費等（乗り換え）",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-docomo-norikae"
                ],
                "checkedDate": "2026-12-03",
                "note": "他社条件による。額は公式で確認"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】ドコモ光 乗り換え特典：他社の解約金・撤去工事費等の相当分を最大100,000pt進呈（2025年12月12日以前の手続きは最大25,000pt）。実際の進呈は証明書の金額と上限の小さい方。転用は対象外。新規・光回線再利用・事業者変更が対象。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 乗り換え特典",
                "kind": "point_refund",
                "period": "現行条件で掲載中。終了日の記載なし（2026/12/3確認）。期間の細部は公式で確認",
                "timing": "証明書の提出・dポイントクラブ会員等が条件（公式）",
                "conditions": [
                  "新規・光回線再利用・事業者変更が対象。転用は対象外",
                  "ぐるポ経由の扱いの細部は公式で確認（ドコモ側特典は2026/12/3のりくさん確認では対象）"
                ]
              }
            },
            {
              "item": "GMOとくとくBB独自の特典",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "unit": "回",
                "status": "official_check",
                "sourceIds": [
                  "s-gmo"
                ],
                "checkedDate": "2026-12-05",
                "note": "不明のため公式で確認（りくさん回答・2026/12/5）。gmobb.jpは箱から403"
              },
              "afterCampaign": {
                "text": "公式で確認。",
                "status": "official_check"
              }
            }
          ]
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "ペアあり（同一名義のドコモ携帯をペア回線に指定）の案内。セット割の対象は『同一ファミリー割引グループ内の対象プランの携帯』（公式）。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "ドコモ光セット割",
            "targetMobiles": [
              "ドコモ光契約と同一ファミリー割引グループ内の対象プランの携帯電話",
              "対象プランの一覧はドコモ公式で確認（この対応表にはプラン名の全リストはない）"
            ],
            "discount": {
              "amountYen": 1210,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-docomo-charge",
                "s-docomo-kihon"
              ],
              "checkedDate": "2026-12-03",
              "note": "公式の図・提供条件書：スマホ料金から永年最大1,210円/月。実際の額はプランによる"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "ペア回線を設定する場合は、ドコモ光と携帯の名義を同一にする必要がある（提供条件書）",
              "ペアなし契約での適用可否は公式で確認",
              "ドコモ光とペア回線の契約期間は別（対応表）"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です（りくさん回答・2026/12/5）。案内はぐるポの取次経由が一般です。取次・代理店独自の報酬や手順は公式に記載がなく、社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "電話／Web／ショップで手続きする。ぐるポ取次の窓口扱いは社内確認／公式で確認",
            "書類を受け取る",
            "開通工事（立会い）",
            "接続設定",
            "開始まで2週間〜1カ月程度（公式）"
          ],
          "title": "公式の新規の流れ"
        },
        {
          "type": "bullets",
          "items": [
            "ドコモ光とペア回線（ドコモ携帯）を同一名義にする",
            "セット割は同一ファミリー割引グループ内の対象プラン",
            "ドコモ光とペア回線の契約期間は別。ペア満了時に光を解約すると解約金（戸建5,500円／マンション4,180円）がかかることがある",
            "新規工事料特典のポイントはペア回線に進呈"
          ],
          "title": "ペアありで確認すること"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "料金は提供条件書と公式料金ページ（2026/12/3確認）です。GMO公式は未取得です。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "ドコモ光 料金 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/charge/",
            "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）（確認日 2026-12-03） https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
            "ドコモ光 新規申し込み 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/subscribe/",
            "ドコモ光 新規工事料特典 公式（確認日 2026-12-05） https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
            "ドコモ光 工事費 公式（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/construction_costs/",
            "ドコモ光 乗り換え特典 公式（確認日 2026-12-03） https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
            "ドコモ光 プロバイダ一覧 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/provider_list/",
            "ドコモ光 1ギガ対応プロバイダ一覧（2026年9月2日版）（確認日 2026-12-03） https://www.docomo.ne.jp/binary/pdf/internet/hikari/common/docomo_hikari_provider.pdf",
            "GMOとくとくBB ドコモ光（箱からHTTP 403のため未確認）（確認日 2026-12-03） https://gmobb.jp/service/docomohikari/"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：GMO独自特典（https://gmobb.jp/service/docomohikari/ はブラウザ要）／乗り換え特典の期間／土日割増が工事料特典の対象か。初期費用の合計は代表例33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "新しくお店を開く、または引っ越して、これから回線を引くお店",
            "お店のオーナーや同じ名義の方がドコモのスマホをお使いで、スマホとのセット割も気になるお店",
            "プロバイダにGMOとくとくBB（タイプA）を選びたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（転用・事業者変更の商材で案内）",
            "ドコモのスマホを持っていない場合（ペアなしの商材で案内）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店にネットの回線はありますか。」",
            "「お店でお使いのスマホは、ドコモですか。」「契約の名義は同じですか。」",
            "「お店を開ける日は、いつごろですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「ドコモ光の『ペアあり』は、同じ名義のドコモのスマホを『ペア回線』に指定する契約です。セット割は、家族の対象プランが月最大1,210円引きです。」"
        },
        {
          "type": "talk",
          "body": "「お使いのスマホがセット割の対象プランか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "ペアあり＝同一名義のドコモ携帯を「ペア回線」に指定。ペアなしとの違いはここ。",
            "プロバイダ：GMOとくとくBB（タイプA）。個人・法人名義とも契約できると一覧に記載。GMO独自の特典は公式で確認。",
            "【通常】タイプA 2年定期：戸建5,720円／マンション4,400円。定期なし：7,370円／5,500円。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で困っていない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「初期費用が気になる」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「工事料は、2026年6月1日以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円です。事務手数料は4,950円です。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。キャンペーンは円の値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します（ペア回線に付与）。条件を一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「スマホの契約も縛られるの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ドコモ光とペア回線の契約期間は別々です。ただ、ペアの満了のときに光を解約すると解約金がかかることがあります。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "ドコモ光とペア回線の契約期間は別。ペア満了時に光を解約すると解約金（戸建5,500円／マンション4,180円）。",
            "流れ：①電話／Web／ショップで手続き②書類を受け取る③開通工事（立ち会い）④接続設定。開始まで2週間〜1か月程度。",
            "【キャンペーン・2026/12/3】2025/4/1〜（終了日の記載なし）工事料相当をdポイント（期間・用途限定）で24か月に分けて付与（円での値引きではない。ペア回線に付与）。工事料は2026/6/1以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円。初期費用の合計は代表例33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。",
            "【キャンペーン・2026/12/3】解約金相当を最大10万pt進呈（新規・事業者変更が対象、転用は除く）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-docomo-charge",
        "label": "ドコモ光 料金 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/charge/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-kihon",
        "label": "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）",
        "url": "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-subscribe",
        "label": "ドコモ光 新規申し込み 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/subscribe/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-collabo",
        "label": "ドコモ光 事業者変更 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-koji",
        "label": "ドコモ光 新規工事料特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-docomo-construction",
        "label": "ドコモ光 工事費 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/construction_costs/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-docomo-norikae",
        "label": "ドコモ光 乗り換え特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider",
        "label": "ドコモ光 プロバイダ一覧 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/provider_list/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider-pdf",
        "label": "ドコモ光 1ギガ対応プロバイダ一覧（2026年9月2日版）",
        "url": "https://www.docomo.ne.jp/binary/pdf/internet/hikari/common/docomo_hikari_provider.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-ocn-tokuten",
        "label": "OCN インターネット ドコモ光 特典 公式",
        "url": "https://service.ocn.ne.jp/hikari/ocn-internet/docomohikari/tokuten/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-gmo",
        "label": "GMOとくとくBB ドコモ光（箱からHTTP 403のため未確認）",
        "url": "https://gmobb.jp/service/docomohikari/",
        "checkedDate": "2026-12-03"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線の有無と、新規かどうかを確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "同じ名義のドコモのスマホがあるか聞いた",
        "relatedChapterId": "ch-bundle_discount"
      },
      {
        "id": "talk-4",
        "label": "セット割（家族の対象プランが月最大1,210円引き）を説明できる",
        "relatedChapterId": "ch-bundle_discount"
      },
      {
        "id": "talk-5",
        "label": "工事料（屋内配線あり28,600円・なし18,260円・派遣工事なし3,300円）と初期費用の合計（代表例33,550円、屋内配線なし23,210円、派遣工事なし8,250円）を説明でき、キャンペーンはdポイント（期間・用途限定）の24か月付与（円の値引きではない）と伝えられる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "ペア満了時に光を解約すると解約金がかかることを伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "乗り換え特典（最大10万pt、転用は除く）の対象を言える",
        "relatedChapterId": "ch-initial_campaign"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-7-q1",
        "aspect": "問1",
        "question": "ドコモ光の「ペアあり」とは、どういう契約ですか。",
        "choices": [
          "同じ名義のドコモ携帯を「ペア回線」に指定する契約",
          "2つの回線を引く契約",
          "プロバイダを2つ契約する",
          "法人だけの契約"
        ],
        "answerIndex": 0,
        "explanation": "ペアありは、同一名義のドコモ携帯を「ペア回線」に指定する契約です。"
      },
      {
        "id": "prod-4-7-q2",
        "aspect": "問2",
        "question": "ペアありの注意点として、正しいのはどれですか。",
        "choices": [
          "ドコモ光とペア回線の契約期間は同じ",
          "ドコモ光とペア回線の契約期間は別で、ペア満了時に光を解約すると解約金がかかることがある",
          "解約金はかからない",
          "スマホも同時に解約しないといけない"
        ],
        "answerIndex": 1,
        "explanation": "契約期間は別々です。ペア満了時に光を解約すると、解約金（戸建5,500円／マンション4,180円）がかかります。"
      },
      {
        "id": "prod-4-7-q3",
        "aspect": "問3",
        "question": "ドコモ光の乗り換え特典（解約金相当を最大10万pt）で、対象外なのはどれですか。",
        "choices": [
          "新規",
          "事業者変更",
          "転用",
          "どれも対象"
        ],
        "answerIndex": 2,
        "explanation": "【キャンペーン・2026/12/3】乗り換え特典は新規・事業者変更が対象で、転用は除きます。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "新しくお店を開く、または引っ越して、これから回線を引くお店",
        "お店のオーナーや同じ名義の方がドコモのスマホをお使いで、スマホとのセット割も気になるお店",
        "プロバイダにGMOとくとくBB（タイプA）を選びたいお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（転用・事業者変更の商材で案内）",
        "ドコモのスマホを持っていない場合（ペアなしの商材で案内）"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で困っていない」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「初期費用が気になる」",
        "counterTalk": "「工事料は、2026年6月1日以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円です。事務手数料は4,950円です。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。キャンペーンは円の値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します（ペア回線に付与）。条件を一緒に見てみませんか。」"
      },
      {
        "question": "「スマホの契約も縛られるの？」",
        "counterTalk": "「ドコモ光とペア回線の契約期間は別々です。ただ、ペアの満了のときに光を解約すると解約金がかかることがあります。」"
      }
    ]
  },
  "prod-4-5": {
    "productName": "ドコモ光（T）新規・ペアなし（ISP：OCN）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "ドコモ光はNTTドコモの光回線です。「（T）」は取次（トスアップ）経由の案内です。この項目は新規・ペアなしで、ISPはOCN インターネット（タイプA）。月額はペアの有無で変わりません。下表は提供条件書の全区分です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "housing",
                "label": "住居",
                "align": "left"
              },
              {
                "key": "provider",
                "label": "プロバイダ区分",
                "align": "left"
              },
              {
                "key": "y2",
                "label": "2年定期あり",
                "align": "right"
              },
              {
                "key": "no",
                "label": "定期契約なし",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "1ギガ（最大概ね1Gbps）。OCN インターネット・GMOとくとくBBはタイプA（月額はタイプAの行）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 4950,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 4620,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "単独タイプ（プロバイダは別契約・別料金）",
                      "y2": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 5280,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 3630,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 4730,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "10ギガ（戸建・マンションとも同額。提供条件書のNTT提供分）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプA",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "タイプB",
                      "y2": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 8250,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "単独タイプ",
                      "y2": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション",
                      "provider": "ahamo光",
                      "y2": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      },
                      "no": {
                        "amountYen": 7260,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "税込。提供条件書（最終更新2026年12月1日）・公式料金図。NTT東西のこの区分は同額"
                      }
                    }
                  }
                ]
              },
              {
                "label": "提携CATV タイプC（提供条件書に記載）",
                "rows": [
                  {
                    "cells": {
                      "housing": "戸建（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "マンション（1ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  },
                  {
                    "cells": {
                      "housing": "戸建／マンション（10ギガ）",
                      "provider": "タイプC",
                      "y2": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon",
                          "s-docomo-charge"
                        ],
                        "checkedDate": "2026-12-03",
                        "note": "提供条件書"
                      },
                      "no": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "s-docomo-kihon"
                        ],
                        "checkedDate": "2026-12-15",
                        "note": "税込。提供条件書「ドコモ光基本プラン」のタイプC／定期契約なしの欄"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "この項目の案内対象：ドコモ光（取次）新規・ペアなし、ISPはOCN インターネット（タイプA）",
              "月額基本料はペア回線の有無で変わらない（提供条件書の料金表はペアで区別していない）。",
              "旧OCN（タイプB）・ドコモnet・plalaは2024年3月1日から新規受付停止。OCN インターネットはドコモ提供のタイプA。",
              "『ドコモ光ミニからの移行割引中』の行は、配置図の方針に合わせ表の本体から省略。詳細は提供条件書で確認。",
              "2年定期の更新期間外の解約金（2022年7月以降の手続き）：戸建5,500円／マンション4,180円。2022年6月30日以前の手続きは14,300円／8,800円。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "初期費用は契約事務手数料4,950円に、工事料が加わります。工事料は2026/6/1以降の手続きで、屋内配線あり28,600円、屋内配線なし18,260円、派遣工事なし3,300円です（税込）。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。【キャンペーン・2026/12/3】は円での値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します。OCNの現金還元は公式サイト・自社窓口の手続きが対象（ぐるポ経由は公式で確認）です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03",
                "note": "手数料を直接ゼロにする公式特典は確認していない"
              }
            },
            {
              "item": "工事料（2026/6/1以降の手続き・屋内配線あり）",
              "normal": {
                "amountYen": 28600,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "2026/6/1以降の手続き。古い資料の22,000円と混同しない",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事料相当をdポイント（期間・用途限定）で、利用開始月の7か月後から24か月に分けて付与する。円での値引きではない。1か月あたりの付与ポイント数は公式に明記がないため計算して書いていない（公式で確認）。屋内配線あり28,600円相当が対象。フレッツ光・CATVからの切り替えは対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペアなしはドコモ光のdアカウント登録で付与対象。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "工事料（2026/6/1以降の手続き・屋内配線なし）",
              "normal": {
                "amountYen": 18260,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "2026/6/1以降の手続き",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】工事料相当をdポイント（期間・用途限定）で、利用開始月の7か月後から24か月に分けて付与する。円での値引きではない。屋内配線なし18,260円相当が対象。1か月あたりの付与ポイント数は公式に明記がないため計算して書いていない（公式で確認）。フレッツ光・CATVからの切り替えは対象外。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペアなしはドコモ光のdアカウント登録で付与対象。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "初期費用の合計",
              "normal": {
                "amountYen": 33550,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "代表例（派遣工事・屋内配線あり）：事務手数料4,950円＋工事料28,600円＝33,550円。屋内配線がないときは工事料18,260円で合計23,210円。派遣工事がないときは工事料3,300円で合計8,250円。該当する場合は土日休日の派遣工事割増3,300円が別途かかる。キャンペーンは円での値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与する。事務手数料4,950円は別途現金。",
                "sourceIds": [
                  "s-docomo-charge",
                  "s-docomo-koji",
                  "s-docomo-construction"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "代表例の合計33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。キャンペーンは円での値引きではなく、工事料相当のdポイント（期間・用途限定）を、利用開始月の7か月後から24か月に分けて付与する。事務手数料4,950円は別途現金。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025年4月1日〜。終了日の記載なし（2026/12/3確認）。工事料の額は2026/6/1以降の手続きが対象（2026/12/5確認）",
                "timing": "手続き月を含む7か月以内の利用開始が条件。利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与",
                "conditions": [
                  "対象は新規／光回線再利用。事業者変更・フレッツ光・CATVからの切り替えは対象外",
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "ペアなしはドコモ光のdアカウント登録で付与対象。ぐるポ経由のドコモ側特典の細部は公式で確認"
                ]
              }
            },
            {
              "item": "土日休日の派遣工事の割増",
              "normal": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "amountYen": 3300,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-docomo-koji",
                  "s-docomo-charge"
                ],
                "checkedDate": "2026-12-15",
                "note": "新規工事料特典の対象外（公式：土日・祝日工事の追加工事料は特典対象外）。現金で別にかかる"
              }
            },
            {
              "item": "OCN インターネットの現金還元",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "s-ocn-tokuten"
                ],
                "checkedDate": "2026-12-03",
                "note": "通常はこの還元なし"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】OCN 37,000円還元。公式サイトのフォームまたは電話（0120-506506）経由で『ドコモ光（2年定期）＋OCN インターネット』を同時手続きした場合。適用条件に『ドコモ携帯契約者（OCN モバイル ONEは対象外）』とあり、ペアなし（ドコモ携帯を持たない等）では対象外となる可能性があり公式で確認。公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）。受取手続きの案内メールは配信延期中と公式に記載。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】OCN 現金還元（37,000円）",
                "kind": "cashback",
                "period": "公式で確認。1年まるっと割（10ギガ、2026年12月1日〜終了時期未定）も同ページに掲載",
                "timing": "案内メール配信延期中（公式）",
                "conditions": [
                  "公式サイトまたは電話（0120-506506）限定",
                  "ドコモ光（2年定期）＋OCN インターネットの同時手続き",
                  "ドコモ携帯契約者（OCN モバイル ONEは対象外）",
                  "公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答・2026/12/5）"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "他社光・ホームルーターからの乗り換えには『ドコモ光 乗り換え特典』（最大100,000pt、転用は対象外）もあるが、この項目のスライド本文では割愛（ペアあり・事業者変更の項目に掲載）。案内が必要な場合は公式で確認。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "OCNの現金還元の条件（OCN公式・2026/12/15確認）：OCNのWebサイトのフォームか電話で「ドコモ光」と「OCN インターネット」を申し込んだ場合だけが対象（このWebサイト経由の申し込み限定）。ドコモの携帯の契約が条件で、OCN モバイル ONEは対象外。転用も対象外。ペアなしのお店や、ぐるポ経由の申し込みでは条件に合わないことがあるので、特典を前提に話さない。"
        }
      ],
      "bundle_discount": [
        {
          "type": "text",
          "body": "ペアなし（携帯をペア回線に指定しない契約）の案内。月額は同じ。ペアなしでセット割が適用されるかは公式ページに明記がなく公式で確認。"
        },
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "ドコモ光セット割",
            "targetMobiles": [
              "ドコモ光契約と同一ファミリー割引グループ内の対象プランの携帯電話",
              "対象プランの一覧はドコモ公式で確認（この対応表にはプラン名の全リストはない）"
            ],
            "discount": {
              "amountYen": 1210,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "sourceIds": [
                "s-docomo-charge",
                "s-docomo-kihon"
              ],
              "checkedDate": "2026-12-03",
              "note": "公式の図・提供条件書：スマホ料金から永年最大1,210円/月。実際の額はプランによる"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "ペア回線を設定する場合は、ドコモ光と携帯の名義を同一にする必要がある（提供条件書）",
              "ペアなし契約での適用可否は公式で確認",
              "ドコモ光とペア回線の契約期間は別（対応表）",
              "ahamo・ahamo光はドコモ光セット割の対象外（ドコモ公式・2026/12/15確認）"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "flow": [
        {
          "type": "text",
          "body": "「（T）」は取次（トスアップ）経由の案内です（りくさん回答・2026/12/5）。案内はぐるポの取次経由が一般です。取次・代理店独自の報酬や手順は公式に記載がなく、社内確認です。"
        },
        {
          "type": "bullets",
          "items": [
            "電話／Web／ショップで手続きする。ぐるポ取次の場合、どの窓口扱いになるかは社内確認／公式で確認",
            "書類を受け取る",
            "開通工事（立会い）",
            "接続設定",
            "開始まで2週間〜1カ月程度（公式）"
          ],
          "title": "公式の新規の流れ"
        },
        {
          "type": "bullets",
          "items": [
            "支払い方法を別途設定する（請求書払いは紙、口座・カードはeビリング）（公式）",
            "新規工事料特典は、ドコモ光のdアカウント登録で進呈対象（公式）",
            "OCN現金還元はドコモ携帯契約が条件に含まれるため、ペアなしでは対象外の可能性があり公式で確認"
          ],
          "title": "ペアなしで確認すること"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "text",
          "body": "料金は提供条件書（最終更新2026年12月1日）と公式料金ページ（対応表2026/12/3確認）です。確認クイズは既存の実践チェックを使います。"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "ドコモ光 料金 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/charge/",
            "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）（確認日 2026-12-03） https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
            "ドコモ光 新規申し込み 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/subscribe/",
            "ドコモ光 新規工事料特典 公式（確認日 2026-12-05） https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
            "ドコモ光 工事費 公式（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/construction_costs/",
            "ドコモ光 プロバイダ一覧 公式（確認日 2026-12-03） https://www.docomo.ne.jp/internet/hikari/provider_list/",
            "OCN インターネット ドコモ光 特典 公式（確認日 2026-12-15） https://service.ocn.ne.jp/hikari/ocn-internet/docomohikari/tokuten/",
            "ドコモ光セット割 公式（確認日 2026-12-15） https://www.docomo.ne.jp/charge/hikari_set/"
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "残っている確認事項：ペアなしでのセット割適用可否／OCN現金還元のぐるポ経由とペアなしの対象可否／案内メール延期の現状／土日割増が工事料特典の対象か／乗り換え特典の期間。初期費用の合計は代表例33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "新しくお店を開く、または引っ越して、これから回線を引くお店",
            "ドコモのスマホを持っていない、または携帯を回線とセットにしないお店",
            "プロバイダに「OCN インターネット」（ドコモ提供・タイプA）を選びたいお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（転用・事業者変更の商材で案内）",
            "工事の立ち会いが難しい場合（開始まで2週間〜1か月程度）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店にネットの回線はありますか。」",
            "「お店でお使いのスマホは、どこの会社ですか。」",
            "「お店を開ける日は、いつごろですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「ドコモ光の『ペアなし』は、携帯をペア回線に指定しない契約です。月額はペアありと同じです。」"
        },
        {
          "type": "talk",
          "body": "「新しく引く場合は、工事の立ち会いがあります。開始まで2週間〜1か月程度です。お店を開ける日に間に合うか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "ペアなし＝携帯をペア回線に指定しない契約。月額は同じ。セット割が使えるかは公式で確認。",
            "プロバイダ：OCN インターネット（ドコモ提供・タイプA）。旧「OCN」（タイプB）は新規受付停止。",
            "【通常】タイプA 2年定期：戸建5,720円／マンション4,400円。定期なし：7,370円／5,500円。",
            "ペアあり（ISP：GMO）との違い：ペアありは同一名義のドコモ携帯を「ペア回線」に指定する契約。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「ドコモのスマホじゃないから関係ない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ペアなしは、携帯をペア回線に指定しない契約です。月額はペアありと同じです。まずはお店の使い方をお聞きしてもいいですか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「初期費用が気になる」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「工事料は、2026年6月1日以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円です。事務手数料は4,950円です。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。キャンペーンは円の値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します。条件を一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「支払い方法が分からない」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ペアなしは、支払い方法を別に設定します。請求書払いは紙、口座・カードはeビリングです。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "2年定期の更新期間外の解約金：戸建5,500円／マンション4,180円。",
            "【キャンペーン・2026/12/3】工事料相当をdポイント（期間・用途限定）で24か月に分けて付与（円での値引きではない。ペアなしはdアカウント登録で対象）。工事料は2026/6/1以降の手続きで、屋内配線あり28,600円、なし18,260円。",
            "【キャンペーン・2026/12/3】OCN 37,000円還元（ドコモの携帯の契約が条件）。公式・自社窓口の手続きが対象（ぐるポ経由は公式で確認）。",
            "キャンペーンを伝えるときは、円の値引きや無料に聞こえる言い方をせず、「dポイント（期間・用途限定）を24か月に分けて付与する」と伝える。初期費用の合計は代表例33,550円（屋内配線なし23,210円、派遣工事なし8,250円）。",
            "OCNの現金還元は、OCNのWebサイト・電話からの申し込み限定で、ドコモの携帯の契約が条件（OCN モバイル ONEは対象外）。ペアなし・ぐるポ経由では対象にならないことがある。",
            "ahamo・ahamo光は、ドコモ光セット割の対象外（ドコモ公式・2026/12/15確認）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-docomo-charge",
        "label": "ドコモ光 料金 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/charge/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-kihon",
        "label": "提供条件書『ドコモ光基本プラン』（最終更新2026年12月1日）",
        "url": "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-subscribe",
        "label": "ドコモ光 新規申し込み 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/subscribe/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-collabo",
        "label": "ドコモ光 事業者変更 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/collabo_change/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-koji",
        "label": "ドコモ光 新規工事料特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-docomo-construction",
        "label": "ドコモ光 工事費 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/construction_costs/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "s-docomo-norikae",
        "label": "ドコモ光 乗り換え特典 公式",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider",
        "label": "ドコモ光 プロバイダ一覧 公式",
        "url": "https://www.docomo.ne.jp/internet/hikari/provider_list/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-provider-pdf",
        "label": "ドコモ光 1ギガ対応プロバイダ一覧（2026年9月2日版）",
        "url": "https://www.docomo.ne.jp/binary/pdf/internet/hikari/common/docomo_hikari_provider.pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-ocn-tokuten",
        "label": "OCN インターネット ドコモ光 特典 公式",
        "url": "https://service.ocn.ne.jp/hikari/ocn-internet/docomohikari/tokuten/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "s-gmo",
        "label": "GMOとくとくBB ドコモ光（箱からHTTP 403のため未確認）",
        "url": "https://gmobb.jp/service/docomohikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "s-docomo-hikariset",
        "label": "ドコモ光セット割 公式",
        "url": "https://www.docomo.ne.jp/charge/hikari_set/",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線の有無と、新規かどうかを確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "お店のスマホの会社を聞いた",
        "relatedChapterId": "ch-bundle_discount"
      },
      {
        "id": "talk-4",
        "label": "「ペアなし」の意味（携帯をペア回線に指定しない）を説明できる",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-5",
        "label": "月額（2年定期：戸建5,720円／マンション4,400円）を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-6",
        "label": "工事料（屋内配線あり28,600円・なし18,260円・派遣工事なし3,300円）と初期費用の合計（代表例33,550円、屋内配線なし23,210円、派遣工事なし8,250円）を説明でき、キャンペーンはdポイント（期間・用途限定）の24か月付与（円の値引きではない）と伝えられる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "更新期間外の解約金を伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-5-q1",
        "aspect": "問1",
        "question": "ドコモ光の「ペアなし」とは、どういう契約ですか。",
        "choices": [
          "携帯をペア回線に指定しない契約",
          "プロバイダを契約しない",
          "工事をしない契約",
          "月額が安くなる契約"
        ],
        "answerIndex": 0,
        "explanation": "ペアなしは携帯をペア回線に指定しない契約で、月額は同じです。セット割が使えるかは公式で確認です。"
      },
      {
        "id": "prod-4-5-q2",
        "aspect": "問2",
        "question": "ドコモ光の新規の工事料と初期費用の合計について、正しいのはどれですか。",
        "choices": [
          "事務手数料4,950円だけ",
          "2026/6/1以降の手続きで、代表例（派遣工事・屋内配線あり）の初期費用合計は33,550円（事務手数料4,950円＋工事料28,600円）。屋内配線がないときは23,210円、派遣工事がないときは8,250円",
          "工事料28,600円だけ",
          "初期費用はない"
        ],
        "answerIndex": 1,
        "explanation": "工事料は2026/6/1以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円です。事務手数料は4,950円。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円、屋内配線がないときは23,210円、派遣工事がないときは8,250円です。キャンペーンは円の値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与します。土日休日の派遣工事割増は別途3,300円です。"
      },
      {
        "id": "prod-4-5-q3",
        "aspect": "問3",
        "question": "OCNの37,000円還元について、正しいのはどれですか。",
        "choices": [
          "条件なしで対象",
          "ドコモの携帯の契約が条件で、公式・自社窓口の手続きが対象（ぐるポ経由は公式で確認）",
          "ペアなしなら条件なしで対象",
          "期限はない"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】OCN 37,000円還元は、ドコモの携帯の契約が条件です。対象の窓口は「公式・自社窓口の手続きが対象（ぐるポ経由は公式で確認）」です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "新しくお店を開く、または引っ越して、これから回線を引くお店",
        "ドコモのスマホを持っていない、または携帯を回線とセットにしないお店",
        "プロバイダに「OCN インターネット」（ドコモ提供・タイプA）を選びたいお店"
      ],
      "notRecommendedFor": [
        "今フレッツ光や光コラボをお使いで、工事なしで切り替えたい場合（転用・事業者変更の商材で案内）",
        "工事の立ち会いが難しい場合（開始まで2週間〜1か月程度）"
      ]
    },
    "faqs": [
      {
        "question": "「ドコモのスマホじゃないから関係ない」",
        "counterTalk": "「ペアなしは、携帯をペア回線に指定しない契約です。月額はペアありと同じです。まずはお店の使い方をお聞きしてもいいですか。」"
      },
      {
        "question": "「初期費用が気になる」",
        "counterTalk": "「工事料は、2026年6月1日以降の手続きで、屋内配線あり28,600円、なし18,260円、派遣工事なし3,300円です。事務手数料は4,950円です。初期費用の合計は、派遣工事・屋内配線ありの代表例で33,550円（事務手数料4,950円＋工事料28,600円）です。屋内配線がないときは23,210円、派遣工事がないときは8,250円です。キャンペーンは円の値引きではなく、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与します。条件を一緒に見てみませんか。」"
      },
      {
        "question": "「支払い方法が分からない」",
        "counterTalk": "「ペアなしは、支払い方法を別に設定します。請求書払いは紙、口座・カードはeビリングです。」"
      }
    ]
  },
  "prod-4-14": {
    "productName": "ドコモ光（T）転用（ISP：GMO）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "ドコモ光（転用・ISP：GMOとくとくBB）の月額です。転用は、NTT東西の「フレッツ光」からドコモ光へ工事なしで切り替えること。（T）＝取次（トスアップ）での案内です。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "house",
                "label": "住居"
              },
              {
                "key": "provider",
                "label": "プロバイダ"
              },
              {
                "key": "teiki",
                "label": "2年定期契約あり（円/月・税込）",
                "align": "right"
              },
              {
                "key": "nashi",
                "label": "定期契約なし（円/月・税込）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "ドコモ光 1ギガ",
                "rows": [
                  {
                    "cells": {
                      "house": "戸建",
                      "provider": "タイプA・C（GMOとくとくBBはタイプA）",
                      "teiki": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 7370,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "戸建",
                      "provider": "タイプB",
                      "teiki": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "戸建",
                      "provider": "単独タイプ（プロバイダは別に契約・別料金）",
                      "teiki": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 7150,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "マンション",
                      "provider": "タイプA・C（GMOとくとくBBはタイプA）",
                      "teiki": {
                        "amountYen": 4400,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 5500,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "マンション",
                      "provider": "タイプB",
                      "teiki": {
                        "amountYen": 4620,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 5720,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "マンション",
                      "provider": "単独タイプ（プロバイダは別に契約・別料金）",
                      "teiki": {
                        "amountYen": 4180,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 5280,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "ドコモ光 10ギガ（戸建・マンション共通）",
                "rows": [
                  {
                    "cells": {
                      "house": "戸建・マンション共通",
                      "provider": "タイプA・C（GMOとくとくBBはタイプA）",
                      "teiki": {
                        "amountYen": 6380,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 8030,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "戸建・マンション共通",
                      "provider": "タイプB",
                      "teiki": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 8250,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "戸建・マンション共通",
                      "provider": "単独タイプ（プロバイダは別に契約・別料金）",
                      "teiki": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 7590,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "ahamo光（ahamoユーザー専用）",
                "rows": [
                  {
                    "cells": {
                      "house": "戸建",
                      "provider": "ahamo光 1ギガ",
                      "teiki": {
                        "amountYen": 4950,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 6600,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "マンション",
                      "provider": "ahamo光 1ギガ",
                      "teiki": {
                        "amountYen": 3630,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 4730,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "house": "戸建・マンション共通",
                      "provider": "ahamo光 10ギガ",
                      "teiki": {
                        "amountYen": 5610,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "nashi": {
                        "amountYen": 7260,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "docomo-charge",
                          "docomo-kihon"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。ドコモ光の公式料金ページ（2026/12/5取得）と提供条件書「ドコモ光基本プラン」の料金表で確認。",
              "GMOとくとくBBはタイプA（公式プロバイダ一覧）。月額はペア回線の有無で変わらない（提供条件書の料金表はペアで区別していない）。",
              "NTT東日本・西日本どちらの提供分も、上の月額は同じ（提供条件書）。",
              "月額のほかに、1回線ごとにブロードバンドユニバーサルサービス料が必要。",
              "2年定期契約：更新期間（契約満了月の当月・翌月・翌々月）以外の解約・定期契約なしへの変更は解約金 戸建5,500円／マンション4,180円（提供条件書）。"
            ]
          }
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "この項目で案内するISPはGMOとくとくBB（タイプA）。GMOとくとくBB独自の特典は公式で確認。"
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "text",
          "body": "転用で速度をそのままにする代表例では、工事料はかからず契約事務手数料4,950円です。初期費用の合計は、速度変更時の工事料や土日割増の有無で変わるため『公式で確認』です。新規の工事料（2026/6/1以降の手続き：屋内配線あり28,600円、なし18,260円）と、工事料相当のdポイント（期間・用途限定）を24か月に分けて付与する特典は、転用（フレッツ光からのきりかえ）は対象外です。"
        },
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約事務手数料（転用）",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "docomo-charge"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "転用で使えるキャンペーンは公式に記載なし（通常の4,950円）",
                "status": "confirmed"
              }
            },
            {
              "item": "工事料（転用・速度そのままの代表例）",
              "normal": {
                "amountYen": 0,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "代表例。転用と同時に速度変更などをすると工事料がかかる",
                "sourceIds": [
                  "docomo-charge"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "0円（代表例）",
                "status": "confirmed"
              }
            },
            {
              "item": "初期費用の合計",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "sourceIds": [
                  "docomo-charge"
                ],
                "checkedDate": "2026-12-15",
                "note": "代表例（速度そのまま・工事料0円）：事務手数料4,950円だけ。1ギガから10ギガに変えると工事料22,000円（代表例）、土日休日の派遣工事は3,300円が加わる"
              },
              "afterCampaign": {
                "text": "代表例で4,950円。転用で使える初期費用のキャンペーンは公式に記載なし。新規工事料特典（dポイント（期間・用途限定）の24か月付与。円での値引きではない）は転用は対象外。",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】ドコモ光 乗り換え特典（解約金相当のdポイント）",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "status": "official_check",
                "note": "他社の解約金など",
                "sourceIds": [
                  "docomo-norikae"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "転用は対象外（公式に記載）",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】「ドコモ光」乗り換え特典",
                "kind": "point_refund",
                "period": "現行条件（最大100,000ポイント）で掲載中、終了日の記載なし（対応表 2026/12/3）",
                "conditions": [
                  "対象は新規・光回線再利用・事業者変更",
                  "転用は対象外"
                ]
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（参考：新規向け。転用は対象外）",
              "normal": {
                "amountYen": 28600,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "新規手続きの工事料（2026/6/1以降）。屋内配線あり28,600円、なし18,260円。この行は新規向けの参考で、転用は特典対象外。",
                "sourceIds": [
                  "docomo-kojiryo",
                  "docomo-charge"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "転用（フレッツ光からのきりかえ）は対象外（公式）。新規向けの特典は、工事料相当をdポイント（期間・用途限定）で24か月に分けて付与するもので、円での値引きではない。",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
                "kind": "point_refund",
                "period": "2025/4/1〜（終了日の記載なし）",
                "conditions": [
                  "円での値引きではなく、dポイント（期間・用途限定）を24か月に分けて付与する",
                  "新規／光回線再利用が対象",
                  "フレッツ光からのきりかえ（転用）は対象外"
                ],
                "timing": "新規の場合：利用開始月の7か月後から24か月に分けてdポイント（期間・用途限定）を付与。転用は対象外"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "フレッツ光の初期工事料の分割払いの残債がある場合は、その残債相当額をドコモから毎月分割で請求（請求開始は転用月の翌々月）。フレッツ光の割引サービスの中途解約金はかからない（ドコモ公式）。"
        },
        {
          "type": "bullets",
          "items": [
            "転用と同時に速度変更などをすると工事料がかかる（代表例は速度そのままの場合）。",
            "土日休日に派遣工事をする場合は別途3,300円（税込）。",
            "GMOとくとくBB独自の特典（キャッシュバック・ルーターなど）は公式で確認。"
          ],
          "title": "注意"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "ドコモ光セット割",
            "targetMobiles": [
              "「ドコモ光」のご契約と同一「ファミリー割引」グループ内の「ドコモ MAX」「ドコモ ポイ活 MAX」「ドコモ ポイ活 20」「ドコモ mini2」「ドコモ mini」",
              "「eximo」「eximo ポイ活」「irumo（0.5GBを除く）」「5Gギガホ プレミア」「5Gギガホ」「5Gギガライト」「ギガホ プレミア」「ギガホ」「ギガライト」は最大1,100円／月（税込）割引"
            ],
            "discount": {
              "amountYen": 1210,
              "tax": "税込",
              "unit": "月",
              "status": "confirmed",
              "note": "永年 最大1,210円/月（スマホ1回線ごと）",
              "sourceIds": [
                "docomo-charge"
              ],
              "checkedDate": "2026-12-05"
            },
            "appliesTo": "mobile_bill",
            "conditions": [
              "家族内（同一「ファミリー割引」グループ内）に「ドコモ光」をご契約の方がいること",
              "プラン・利用データ量により割引額は変わる",
              "ペア回線を設定する場合は、ドコモ光と携帯の名義を同じにする必要がある（提供条件書）"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順（入力画面・連絡の順番など）は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "事前準備：NTT東日本／NTT西日本から「転用承諾番号」をWebまたは電話で取得する。番号と一緒に「有効期限」と「ご利用中のフレッツ光サービス・オプションサービス・プロバイダ」を確認する。有効期間は取得日を含む15日間。",
            "番号申請前の確認：①フレッツ光のお客さまID・ひかり電話番号・連絡先電話番号のいずれか ②ご契約者名 ③ご利用場所住所 ④ご利用料金のお支払い方法。",
            "STEP1 ドコモ光のお申込み（ISP：GMOとくとくBB）。",
            "STEP2 必要な書類のお受け取り（プロバイダからプロバイダID／パスワードなど）。",
            "STEP3 ドコモ光へきりかえ。切り替え前と違うプロバイダを契約する場合のみ、お客さま自身で接続・設定。",
            "STEP4 ご利用開始。"
          ],
          "title": "公式の転用の流れ（ドコモ光）"
        },
        {
          "type": "bullets",
          "items": [
            "転用承諾番号（有効15日）。",
            "お客さま自身で、変更前のプロバイダに工事日（切替日）を連絡する。",
            "お申込み日の確定からご利用開始まで2週間から1か月程度（設備状況・繁忙期などで1か月以上の場合あり）。"
          ],
          "title": "必要物・注意"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "ドコモ光 料金（月額料金・初期費用・ドコモ光セット割）（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/charge/",
            "提供条件書「ドコモ光基本プラン」（料金表・解約金）（確認日 2026-12-05） https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
            "ドコモ光 転用（フレッツ光からのきりかえ）（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/tenyou/",
            "ドコモ光 プロバイダ一覧（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/provider_list/",
            "「ドコモ光」乗り換え特典（確認日 2026-12-05） https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
            "ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）（確認日 2026-12-05） https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（公式ページ・提供条件書を再取得して確認）。キャンペーンの印は既存の対応表にあわせて【キャンペーン・2026/12/3】。",
            "GMOとくとくBB独自の特典：公式で確認（GMOの公式ページは自動取得が403で未確認）。",
            "ぐるポ側の取次の社内手順：社内確認。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "今、NTT東西の「フレッツ光」をお使いのお店",
            "工事なしで、ドコモ光に切り替えたいお店",
            "お店でドコモのスマホをお使いで、スマホとのセット割も気になるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "今、他社の光コラボをお使いの場合（事業者変更の商材で案内）",
            "これから新しく回線を引く場合（新規の商材で案内）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今のお店の回線は、フレッツ光ですか。」",
            "「プロバイダは、回線とは別に契約していますか。」",
            "「お店でお使いのスマホは、ドコモですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「フレッツ光をお使いなら、工事なしでドコモ光に切り替えられる場合があります。これを『転用』といいます。」"
        },
        {
          "type": "talk",
          "body": "「速度をそのままにする場合、工事料はかかりません。事務手数料は4,950円です。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "転用＝NTT東西のフレッツ光からドコモ光へ工事なしで切り替える形。事業者変更（光コラボから）とは、今の回線が違う。",
            "新規との違い：転用は、速度そのままの代表例で工事料がかからない。新規は開通工事がある。",
            "プロバイダ：GMOとくとくBB（タイプA）。個人・法人名義とも契約できると一覧に記載。GMO独自の特典は公式で確認。",
            "【通常】タイプA 2年定期：戸建5,720円／マンション4,400円。定期なし：7,370円／5,500円。",
            "セット割は、同一ファミリー割引グループの対象プランが月最大1,210円引き（ペア回線は同一名義）。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今のままでいい」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。回線とプロバイダの請求は、別々になっていますか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「フレッツの割引が途中で終わるのが心配」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「フレッツの割引の中途解約金はかかりません、と公式に記載があります。ご安心ください、とお伝えする前に、今の割引の内容を一緒に確かめてみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「特典はあるの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「乗り換え特典と新規工事料の特典は、どちらも転用は対象外、と公式に記載があります。正直にお伝えしますね。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：①NTT東西で転用承諾番号を取る（Web／電話、有効15日）②手続き③書類を受け取る④切り替え・設定。2週間〜1か月程度。",
            "番号を申請する前に、フレッツのお客さまIDなど4点を確かめる。",
            "初期費用：速度そのままの代表例では事務手数料4,950円で、工事料はかからない。初期費用の合計は、速度変更や土日割増の有無で変わるため公式で確認。",
            "転用のあと、古いプロバイダの解約を忘れると二重の請求になることがある。",
            "【キャンペーン・2026/12/3】乗り換え特典・新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）は、いずれも転用は対象外と公式に記載。新規の工事料は2026/6/1以降の手続きで屋内配線あり28,600円、なし18,260円（転用の特典対象外の参考）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "docomo-charge",
        "label": "ドコモ光 料金（月額料金・初期費用・ドコモ光セット割）",
        "url": "https://www.docomo.ne.jp/internet/hikari/charge/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "docomo-kihon",
        "label": "提供条件書「ドコモ光基本プラン」（料金表・解約金）",
        "url": "https://www.docomo.ne.jp/binary/pdf/support/utilization_notice/document/docomohikari_kihon_plan.pdf",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "docomo-tenyou",
        "label": "ドコモ光 転用（フレッツ光からのきりかえ）",
        "url": "https://www.docomo.ne.jp/internet/hikari/tenyou/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "docomo-provider",
        "label": "ドコモ光 プロバイダ一覧",
        "url": "https://www.docomo.ne.jp/internet/hikari/provider_list/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "docomo-norikae",
        "label": "「ドコモ光」乗り換え特典",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_norikae/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "docomo-kojiryo",
        "label": "ドコモ光 新規工事料特典（dポイント（期間・用途限定）を24か月に分けて付与。円での値引きではない）",
        "url": "https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/",
        "checkedDate": "2026-12-05"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線がフレッツ光か確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "転用承諾番号の取り方と有効15日を説明できる",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-4",
        "label": "番号申請前に確かめる4点（フレッツのお客さまIDなど）を知っている",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "初期費用の合計は公式で確認と伝えられ、速度そのままの代表例（事務手数料4,950円・工事料はかからない）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "転用は乗り換え特典・新規工事料の特典の対象外、と正直に伝えた",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "古いプロバイダの解約忘れに気をつけるよう伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-14-q1",
        "aspect": "問1",
        "question": "ドコモ光の転用の対象は、今どの回線をお使いの方ですか。",
        "choices": [
          "NTT東西のフレッツ光",
          "他社の光コラボ",
          "ホームルーター",
          "回線なし"
        ],
        "answerIndex": 0,
        "explanation": "転用は、NTT東西の「フレッツ光」からドコモ光へ工事なしで切り替える形です。"
      },
      {
        "id": "prod-4-14-q2",
        "aspect": "問2",
        "question": "転用の初期費用について、正しいのはどれですか。",
        "choices": [
          "速度そのままの代表例では事務手数料4,950円で工事料はかからない。初期費用の合計は公式で確認",
          "初期費用はまったくない",
          "工事料28,600円がかかる",
          "事務手数料もない"
        ],
        "answerIndex": 0,
        "explanation": "速度そのままの代表例では事務手数料4,950円で、工事料はかかりません。初期費用の合計は速度変更や割増の有無で変わるため公式で確認です。無料を強調する言い方は避けます。新規工事料特典（dポイント（期間・用途限定）の24か月付与。円での値引きではない）は転用は対象外です。"
      },
      {
        "id": "prod-4-14-q3",
        "aspect": "問3",
        "question": "転用で、乗り換え特典と新規工事料の特典はどうなりますか。",
        "choices": [
          "どちらも対象",
          "どちらも対象外",
          "乗り換え特典だけ対象",
          "新規工事料の特典だけ対象"
        ],
        "answerIndex": 1,
        "explanation": "【キャンペーン・2026/12/3】乗り換え特典・新規工事料の特典は、いずれも転用は対象外と公式に記載があります。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "今、NTT東西の「フレッツ光」をお使いのお店",
        "工事なしで、ドコモ光に切り替えたいお店",
        "お店でドコモのスマホをお使いで、スマホとのセット割も気になるお店"
      ],
      "notRecommendedFor": [
        "今、他社の光コラボをお使いの場合（事業者変更の商材で案内）",
        "これから新しく回線を引く場合（新規の商材で案内）"
      ]
    },
    "faqs": [
      {
        "question": "「今のままでいい」",
        "counterTalk": "「そうなんですね。回線とプロバイダの請求は、別々になっていますか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「フレッツの割引が途中で終わるのが心配」",
        "counterTalk": "「フレッツの割引の中途解約金はかかりません、と公式に記載があります。ご安心ください、とお伝えする前に、今の割引の内容を一緒に確かめてみませんか。」"
      },
      {
        "question": "「特典はあるの？」",
        "counterTalk": "「乗り換え特典と新規工事料の特典は、どちらも転用は対象外、と公式に記載があります。正直にお伝えしますね。」"
      }
    ]
  },
  "prod-4-13": {
    "productName": "ポケットWi-Fi（Go-Fi）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "Go-Fi＝株式会社TERASのポケットWi-Fi（モバイルWi-Fiルーター）。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "device",
                "label": "端末・資料"
              },
              {
                "key": "plan",
                "label": "プラン"
              },
              {
                "key": "price",
                "label": "月額（円/月・税込）",
                "align": "right"
              },
              {
                "key": "term",
                "label": "契約期間"
              },
              {
                "key": "cancel",
                "label": "契約解除料（円・税込）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "AIR-1（/wifi 掲載の料金表画像）",
                "rows": [
                  {
                    "cells": {
                      "device": "AIR-1",
                      "plan": "Go-Fi20",
                      "price": {
                        "amountYen": 3718,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通信料4,928＋端末割賦2,200−3年割3,410",
                        "sourceIds": [
                          "teras-air1-img"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "term": "3年契約",
                      "cancel": {
                        "amountYen": 3630,
                        "tax": "税込",
                        "status": "confirmed",
                        "sourceIds": [
                          "teras-air1-img"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "device": "AIR-1",
                      "plan": "Go-Fi100",
                      "price": {
                        "amountYen": 6578,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "通信料8,778＋端末割賦2,200−3年割4,400",
                        "sourceIds": [
                          "teras-air1-img"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "term": "3年契約",
                      "cancel": {
                        "amountYen": 6490,
                        "tax": "税込",
                        "status": "confirmed",
                        "sourceIds": [
                          "teras-air1-img"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "Air2（契約確認書PDF）",
                "rows": [
                  {
                    "cells": {
                      "device": "Air2",
                      "plan": "Go-Fi 20GB【3980】Air2(W500M)",
                      "price": {
                        "amountYen": 4381,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1〜36ヶ月目。通信料4,928＋ユニバーサル等3＋端末2,530−3年割/ずっと割3,080",
                        "sourceIds": [
                          "teras-air2-20"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "term": "開通月の翌月から3年間",
                      "cancel": {
                        "amountYen": 1760,
                        "tax": "税込",
                        "status": "confirmed",
                        "sourceIds": [
                          "teras-air2-20"
                        ],
                        "checkedDate": "2026-12-03"
                      }
                    }
                  },
                  {
                    "cells": {
                      "device": "Air2",
                      "plan": "Go-Fi 100GB【5980】Air2(W500M)",
                      "price": {
                        "amountYen": 6581,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "1〜36ヶ月目。通信料8,778＋ユニバーサル等3＋端末2,530−3年割/ずっと割4,730",
                        "sourceIds": [
                          "teras-air2-100"
                        ],
                        "checkedDate": "2026-12-03"
                      },
                      "term": "開通月の翌月から3年間",
                      "cancel": {
                        "amountYen": 3960,
                        "tax": "税込",
                        "status": "confirmed",
                        "sourceIds": [
                          "teras-air2-100"
                        ],
                        "checkedDate": "2026-12-03"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。AIR-1は2026/12/5に料金表画像を再取得して確認。Air2の契約確認書PDFは2026/12/3取得分で確認（2026/12/5はteras.incが箱から403で再取得できず）。",
              "AIR-1：ユニバーサルサービス料・電話リレーサービス料が別途。Air2：上記月額にユニバーサルサービス料等3円を含む。",
              "Air2：37ヶ月目以降も合計は同じ額（割引額が変わる）。3年以内の解約は端末の分割残額の支払いが必要。月間データ通信量（20GB／100GB）に達すると当月末まで利用不可。",
              "ぐるポが扱うプラン（AIR-1／Air2）は未定のため両方を掲載（りくさん回答、2026/12/5：公式の情報を調べて載せる）。",
              "契約確認書にはほかにT10・M3・Macaroon4・Mhome（無制限シェア）などのプランもあるが、研修で扱う対象ではないため載せていない。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "事務手数料（AIR-1・料金表画像）",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "公式の契約確認書はすべて4,950円。3,300円は別会社のAiR-WiFiの手数料か、SIM再発行手数料",
                "sourceIds": [
                  "teras-wifi",
                  "teras-air1-img",
                  "teras-air1-img2"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "通常の4,950円",
                "status": "confirmed"
              }
            },
            {
              "item": "事務手数料（Air2・契約確認書PDF）",
              "normal": {
                "amountYen": 4950,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "初回のみ",
                "sourceIds": [
                  "teras-air2-20",
                  "teras-air2-100"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "キャンペーンの記載なし（通常の4,950円）",
                "status": "confirmed"
              }
            },
            {
              "item": "端末代金",
              "normal": {
                "amountYen": 2200,
                "tax": "税込",
                "unit": "月",
                "status": "confirmed",
                "note": "AIR-1の端末割賦（月額に含む）。Air2は端末割賦2,530円/月（契約確認書PDF）",
                "sourceIds": [
                  "teras-air1-img"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "端末代そのものを割り引くキャンペーンの記載なし",
                "status": "confirmed"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "TERAS公式の「wifi」「wifi 契約確認書」ページ本文にキャンペーンの記載は見当たらない（2026/12/3確認）。"
        },
        {
          "type": "bullets",
          "items": [
            "支払いは本人名義のクレジットカードのみ（海外発行・デビット等は不可）。弊社規定の審査あり。",
            "契約書面を受け取った日から8日以内は初期契約解除・クーリングオフの対象（契約確認書）。",
            "公式の契約確認書はすべて4,950円。3,300円は別会社のAiR-WiFiの手数料か、SIM再発行手数料"
          ],
          "title": "注意"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "official_check",
            "appliesTo": "other",
            "conditions": [
              "確認したTERAS公式の資料にスマホとのセット割の記載は見当たらない。公式で確認。"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順、取次独自の条件（報酬など）は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "手続き → 審査（本人名義のクレジットカード払いのみ）→ 契約完了後に端末を発送 → セットアップが済めば利用開始。",
            "発送時期は資料で異なる（料金表画像：ご契約完了後、最短2営業日発送／契約確認書PDF：概ね14日以内に発送）。"
          ],
          "title": "公式の流れ（TERAS）"
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "株式会社TERAS ポケットWi-Fi「Go-Fi」（料金表画像を掲載）（確認日 2026-12-05） https://www.teras.inc/wifi",
            "Go-Fi 料金表画像（端末AIR-1）（確認日 2026-12-05） https://static.wixstatic.com/media/26bb7f_f2390a6528d14cecb426ffb49a90040d~mv2.jpg",
            "Go-Fi プラン紹介と特定商取引法に基づく表記の画像（端末AIR-1）（確認日 2026-12-05） https://static.wixstatic.com/media/26bb7f_2bb1624d9f8d45988c4b23cca33e8f31~mv2.jpg",
            "wifi 契約確認書（TERAS）（確認日 2026-12-03） https://www.teras.inc/wif-pdf",
            "契約確認書「Go-Fi 20GB【3980】Air2(W500M)」PDF（確認日 2026-12-15） https://www.teras.inc/_files/ugd/26bb7f_38f2415dd9c84a37b6d0cd6194bc0c4b.pdf",
            "契約確認書「Go-Fi 100GB【5980】Air2(W500M)」PDF（確認日 2026-12-15） https://www.teras.inc/_files/ugd/26bb7f_b992f11d37384e4399229d566eeb8481.pdf",
            "Go-Fi 約款PDF（確認日 2026-12-05） http://wificenter.jp/kiyaku/Go-Fi_kiyaku.pdf"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "AIR-1：2026/12/5確認。Air2：2026/12/3取得の契約確認書PDFで確認。",
            "公式の契約確認書はすべて4,950円。3,300円は別会社のAiR-WiFiの手数料か、SIM再発行手数料。問い合わせ電話、発送時期：公式資料で異なるため公式で確認。",
            "扱うプラン（AIR-1／Air2）：両方掲載。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "回線を引く工事ができない、または工事を待ちたくないお店",
            "持ち運べるネットがほしいお店（モバイルWi-Fiルーター）",
            "本人名義のクレジットカードで支払えるお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "クレジットカード以外で支払いたい場合（本人名義のクレジットカード払いのみ）",
            "月のデータ量をたくさん使うお店（月間の容量に達すると、その月末まで使えなくなる）"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店のネットは、持ち運んで使いたいですか。それとも、お店に置いて使いますか。」",
            "「お店では、1か月にどれくらいデータを使いますか。」",
            "「お支払いの方法は、クレジットカードで大丈夫ですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「Go-Fiは、株式会社TERASのポケットWi-Fiです。持ち運べるモバイルWi-Fiルーターです。」"
        },
        {
          "type": "talk",
          "body": "「手続きのあと審査があり、お支払いは本人名義のクレジットカードだけです。合っていますか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "光回線は工事で光ファイバーを引く。Go-Fiは工事不要のモバイルWi-Fiルーター。",
            "【通常】AIR-1（公式料金表）：Go-Fi20 3,718円／Go-Fi100 6,578円/月（3年割適用・3年契約）。解除料3,630円／6,490円。ユニバーサルサービス料などは別途。",
            "【通常】Air2（契約確認書）：20GB 4,381円／100GB 6,581円/月（1〜36ヶ月目）。解除料1,760円／3,960円。3年以内の解約は端末の分割残額も。",
            "Go-Fi AIR-1（3年契約）の事務手数料は4,950円。公式の契約確認書はすべて4,950円。3,300円は別会社のAiR-WiFiの手数料か、SIM再発行手数料"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「データ量を使い切りそう」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「月間の容量（20GBまたは100GB）に達すると、その月末まで使えなくなります。お店の使い方だと、どちらのプランが合いそうか、一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「縛りがあるのが不安」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「3年契約で、契約期間中に解約すると解除料がかかります。書面を受け取ってから8日以内は、初期契約解除・クーリングオフの対象です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「カード払いしかできないの？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「お支払いは本人名義のクレジットカードだけです。ほかの方法をご希望でしたら、正直にお伝えしますね。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "流れ：手続き→審査（本人名義のクレジットカード払いのみ）→契約完了後に端末を発送（時期は公式資料で異なる）→セットアップが済めば利用開始。",
            "書面の受領から8日以内は初期契約解除・クーリングオフの対象（契約確認書）。",
            "Air2は3年以内の解約で端末の分割残額も払う。",
            "プラン名（AIR-1／Air2）は確認中。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "teras-wifi",
        "label": "株式会社TERAS ポケットWi-Fi「Go-Fi」（料金表画像を掲載）",
        "url": "https://www.teras.inc/wifi",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "teras-air1-img",
        "label": "Go-Fi 料金表画像（端末AIR-1）",
        "url": "https://static.wixstatic.com/media/26bb7f_f2390a6528d14cecb426ffb49a90040d~mv2.jpg",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "teras-air1-img2",
        "label": "Go-Fi プラン紹介と特定商取引法に基づく表記の画像（端末AIR-1）",
        "url": "https://static.wixstatic.com/media/26bb7f_2bb1624d9f8d45988c4b23cca33e8f31~mv2.jpg",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "teras-pdf-list",
        "label": "wifi 契約確認書（TERAS）",
        "url": "https://www.teras.inc/wif-pdf",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "teras-air2-20",
        "label": "契約確認書「Go-Fi 20GB【3980】Air2(W500M)」PDF",
        "url": "https://www.teras.inc/_files/ugd/26bb7f_38f2415dd9c84a37b6d0cd6194bc0c4b.pdf",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "teras-air2-100",
        "label": "契約確認書「Go-Fi 100GB【5980】Air2(W500M)」PDF",
        "url": "https://www.teras.inc/_files/ugd/26bb7f_b992f11d37384e4399229d566eeb8481.pdf",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "gofi-kiyaku",
        "label": "Go-Fi 約款PDF",
        "url": "http://wificenter.jp/kiyaku/Go-Fi_kiyaku.pdf",
        "checkedDate": "2026-12-05"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "持ち運ぶか、お店に置いて使うかを聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-3",
        "label": "月に使うデータ量を聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "本人名義のクレジットカードで払えるか確かめた",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-5",
        "label": "AIR-1とAir2の両方の料金を、どちらかに決めつけずに説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-6",
        "label": "解除料と、3年以内の解約で端末の分割残額がかかることを伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-7",
        "label": "書面の受領から8日以内の初期契約解除・クーリングオフを伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-13-q1",
        "aspect": "問1",
        "question": "Go-Fiの支払い方法はどれですか。",
        "choices": [
          "口座振替",
          "本人名義のクレジットカードのみ",
          "請求書",
          "どれでも"
        ],
        "answerIndex": 1,
        "explanation": "支払いは本人名義のクレジットカードのみで、手続きのあと審査があります。"
      },
      {
        "id": "prod-4-13-q2",
        "aspect": "問2",
        "question": "月間の容量（20GBまたは100GB）に達すると、どうなりますか。",
        "choices": [
          "そのまま使える",
          "その月末まで使えなくなる",
          "自動で上のプランになる",
          "解約になる"
        ],
        "answerIndex": 1,
        "explanation": "月間の容量に達すると、その月末まで利用できなくなります。お店の使い方を聞いて、プランを一緒に考えます。"
      },
      {
        "id": "prod-4-13-q3",
        "aspect": "問3",
        "question": "書面を受け取ってから8日以内にできることはどれですか。",
        "choices": [
          "何もできない",
          "初期契約解除・クーリングオフ",
          "プランの変更",
          "端末の交換"
        ],
        "answerIndex": 1,
        "explanation": "書面の受領から8日以内は、初期契約解除・クーリングオフの対象です（契約確認書）。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "回線を引く工事ができない、または工事を待ちたくないお店",
        "持ち運べるネットがほしいお店（モバイルWi-Fiルーター）",
        "本人名義のクレジットカードで支払えるお店"
      ],
      "notRecommendedFor": [
        "クレジットカード以外で支払いたい場合（本人名義のクレジットカード払いのみ）",
        "月のデータ量をたくさん使うお店（月間の容量に達すると、その月末まで使えなくなる）"
      ]
    },
    "faqs": [
      {
        "question": "「データ量を使い切りそう」",
        "counterTalk": "「月間の容量（20GBまたは100GB）に達すると、その月末まで使えなくなります。お店の使い方だと、どちらのプランが合いそうか、一緒に見てみませんか。」"
      },
      {
        "question": "「縛りがあるのが不安」",
        "counterTalk": "「3年契約で、契約期間中に解約すると解除料がかかります。書面を受け取ってから8日以内は、初期契約解除・クーリングオフの対象です。」"
      },
      {
        "question": "「カード払いしかできないの？」",
        "counterTalk": "「お支払いは本人名義のクレジットカードだけです。ほかの方法をご希望でしたら、正直にお伝えしますね。」"
      }
    ]
  },
  "prod-4-16": {
    "productName": "光ネクスト（ファミリー）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "フレッツ 光ネクスト＝NTT東西の光回線。プロバイダーは別途契約・別料金。東西で料金・工事費が違うため並べて記載。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "region",
                "label": "エリア"
              },
              {
                "key": "plan",
                "label": "プラン"
              },
              {
                "key": "speed",
                "label": "通信速度（最大・ベストエフォート）"
              },
              {
                "key": "price",
                "label": "月額利用料（円/月・税込、＋プロバイダー料金）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "ファミリー（戸建て）向け",
                "rows": [
                  {
                    "cells": {
                      "region": "西日本",
                      "plan": "ファミリー・スーパーハイスピードタイプ 隼",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "region": "西日本",
                      "plan": "ファミリー・ハイスピードタイプ",
                      "speed": "200Mbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "region": "西日本",
                      "plan": "ファミリータイプ",
                      "speed": "100Mbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "region": "東日本",
                      "plan": "ファミリー・ギガラインタイプ",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-next"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "region": "東日本",
                      "plan": "ファミリー・ハイスピードタイプ／ファミリータイプ",
                      "speed": "受信200Mbps／100Mbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-next"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              },
              {
                "label": "参考：マンション（集合住宅）向け",
                "rows": [
                  {
                    "cells": {
                      "region": "西日本",
                      "plan": "マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 3520,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "〜4,950円/月（建物の契約数で変動）",
                        "sourceIds": [
                          "w-next",
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  },
                  {
                    "cells": {
                      "region": "東日本",
                      "plan": "マンション・ギガラインタイプ",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 3355,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "note": "〜4,455円/月（建物の契約数で変動）",
                        "sourceIds": [
                          "e-mn"
                        ],
                        "checkedDate": "2026-12-05"
                      }
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。月額はフレッツ光の回線料のみで、プロバイダー料金は別途（プロバイダーにより異なる）。1回線ごとにブロードバンドユニバーサルサービス料も必要。",
              "ファミリーは建物に関係なく一律。西日本はセキュリティ対策ツール1台分を標準装備（公式）。",
              "ポータルの「光ネクスト」が東日本・西日本のどちらかは不明のため、東西を並べて記載（りくさん確認済み、2026/12/3）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約料（西日本）",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "1契約ごと",
                "sourceIds": [
                  "w-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "光ネクスト向けの初期費用キャンペーンは公式に見当たらない（通常の880円）",
                "status": "confirmed"
              }
            },
            {
              "item": "工事費（西日本・公式サイトから・〜2027/3/31申込分）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "代表的な工事",
                "sourceIds": [
                  "w-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "公式サイト以外からは23,100円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期費用の合計（西日本・公式サイトから・〜2027/3/31申込分）",
              "normal": {
                "amountYen": 22880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "計算：契約料880円＋工事費22,000円",
                "sourceIds": [
                  "w-next"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "公式サイト以外からは23,980円",
                "status": "confirmed"
              }
            },
            {
              "item": "契約料（東日本）",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "1契約ごと",
                "sourceIds": [
                  "e-next",
                  "e-mn"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "対象が限られる移行施策を除き、通常の880円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期工事費（東日本・NTT東日本ホームページから・標準的な工事）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "分割：初回3,300円、2回目以降779円×23回、最終月783円",
                "sourceIds": [
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "NTT東日本ホームページ以外からは23,100円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期費用の合計（東日本・NTT東日本ホームページから）",
              "normal": {
                "amountYen": 22880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "計算：契約料880円＋初期工事費22,000円",
                "sourceIds": [
                  "e-next",
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "NTT東日本ホームページ以外からは23,980円（契約料880円＋工事費23,100円）",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】東日本：加入電話・INSネットからの移行（光ネクスト＋ひかり電話）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "初期工事費（標準的な工事）",
                "sourceIds": [
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "対象工事費を無償化。ただし移行前サービスが加入電話・INSネットの場合のみ",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】加入電話・INSネットから「フレッツ 光ネクスト」と「ひかり電話」への移行に伴う月額割引・工事費無償化",
                "kind": "fee_waiver",
                "period": "申込受付期間 2026/10/1〜終了時期未定",
                "conditions": [
                  "移行前サービスと同一設置場所で移行する場合など",
                  "1契約に対し1回限り",
                  "お客さま都合による派遣工事の場合は契約料のみ無償、工事費は有償"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "2027年4月1日申込分から東西とも工事費を改定（西日本は新規の初期費用 公式サイトから28,380円、公式サイト以外から29,480円）。土日休日の工事は別途3,300円。"
        },
        {
          "type": "bullets",
          "items": [
            "工事費の分割払いの途中で解約すると、残額を一括で支払う。",
            "東日本：派遣工事が必要な解約では撤去工事費（NTT東日本ホームページからの解約で戸建13,200円・集合住宅11,000円、それ以外からは戸建14,300円・集合住宅12,100円）。",
            "契約期間・解約金の定めは、割引サービス（終了済み）以外では公式ページで確認できず、公式で確認。"
          ],
          "title": "解約時の注意"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "申し込み先と時期で工事費が変わる（NTT東西の公式・2026/12/15確認）：公式サイト以外から申し込むと、分割の初回が3,300円ではなく4,400円になり、工事費は22,000円ではなく23,100円（2027年3月31日までの申し込み）。西日本は2027年4月1日の申し込み分から、公式サイトから27,500円、公式サイト以外から28,600円に変わる。NTT西日本の「光はじめ割ネクスト」は2026年9月30日で新規受付を終えたので、割引として案内しない。"
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "official_check",
            "appliesTo": "other",
            "conditions": [
              "確認したNTT東西の光ネクスト公式ページには、スマホとのセット割の記載が見当たらない（2026/12/5）。スマホとのセット割があるかは公式で確認。"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "01 お申し込み：Webで申し込み。受付後、メールまたはお電話で連絡。",
            "02 事前のご準備：パソコンやLANケーブルなどを準備。",
            "03 工事：工事業者が伺って工事、または開通日までに機器を送付。",
            "04 設定して利用開始。"
          ],
          "title": "公式のお申し込みの流れ（NTT西日本）"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "NTT東日本もWebで申し込める（フレッツ 光ネクストの公式ページに「Webでお申し込み」。ホームページからの申し込みは契約料880円・標準的な初期工事費22,000円、2026/12/15確認）。開通までの日数は要確認（公式ページに日数の記載なし）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "NTT西日本 フレッツ 光ネクスト（確認日 2026-12-05） https://flets-w.com/service/next/",
            "NTT西日本 フレッツ光 料金（契約料・工事費・マンションのプラン別月額）（確認日 2026-12-05） https://flets-w.com/price/",
            "NTT東日本 フレッツ 光ネクスト（戸建て向け）（確認日 2026-12-05） https://flets.com/flets-hikari/next/",
            "NTT東日本 フレッツ 光ネクスト（集合住宅向け）（確認日 2026-12-05） https://flets.com/flets-hikari/next/mn_index.html",
            "NTT東日本 フレッツ 光ネクスト 工事費（確認日 2026-12-05） https://flets.com/flets-hikari/next/const_fee.html",
            "NTT西日本 フレッツ 光ネクスト サービスメニュー（初期費用・受付終了の案内）（確認日 2026-12-15） https://flets-w.com/service/next/service_menu/",
            "NTT東日本 フレッツ 光ネクスト 工事費（公式ホームページ以外からの申し込み）（確認日 2026-12-15） https://flets.com/flets-hikari/next/const_fee.html"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（NTT東西の公式ページを再取得して確認）。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "戸建てタイプの建物にお店がある方",
            "NTTのフレッツ光を、プロバイダと分けて契約したいお店",
            "新しくお店を開く、または引っ越して、これから回線を引くお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "プロバイダを自分で選んで契約するのが手間に感じるお店（プロバイダは別途契約・別料金）",
            "建物に光回線を引き込めない場合"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店は、東日本と西日本のどちらのエリアですか。」",
            "「お店は戸建てタイプですか。」",
            "「プロバイダは、もうお決まりですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「フレッツ 光ネクストのファミリータイプは、戸建て向けのNTT東西の光回線です。最大概ね1Gbps（ベストエフォート）で、プロバイダは別に契約します。」"
        },
        {
          "type": "talk",
          "body": "「料金や工事費は、東日本と西日本で違います。お店がどちらのエリアか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "フレッツ 光ネクストはNTT東西の光回線（FTTH）。光コラボと違い、プロバイダは別途契約・別料金。",
            "【通常】ファミリー隼（西）・ファミリー・ギガライン（東）：最大概ね1Gbps（ベストエフォート）、どちらも5,940円/月＋プロバイダ料。",
            "西日本は、セキュリティ対策ツール1台分を標準装備、と公式に記載。",
            "マンションタイプとの違い：マンションは建物の契約数で月額が変わる。",
            "【参考】最大概ね10G（ベストエフォート）の「フレッツ 光クロス」もある（エリア限定・割引は条件付き）。",
            "セット割：公式で確認（リサーチ資料）。確認したNTT東西の光ネクスト公式ページには、スマホとのセット割の記載が見当たらない。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「プロバイダを別に選ぶのが面倒」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうですよね。プロバイダは別に契約して、料金も別にかかります。お店の使い方に合うものを、一緒に見てみませんか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事費はいくら？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「新規の工事費は、公式サイトから手続きすると西22,880円、東22,000円（屋内配線あり）です。土日休日は別途かかります。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「やめるときの費用は？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「東日本では、解約のときに派遣で撤去すると、戸建13,200円がかかります。先にお伝えしておきますね。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "東日本・西日本で料金・工事費・割引が違うので、設置先のエリアで確かめる。",
            "公式サイト以外からの手続きは工事費が高い（工事費は東西とも23,100円、公式サイトからは22,000円。西日本は契約料880円を足すと23,980円）。",
            "2027/4/1以降の受付分から工事費改定。",
            "オプション：Wi-Fi、ひかり電話、テレビ（マンションタイプなどは不可）、リモートサポートなど。",
            "NTT西日本の「光はじめ割ネクスト」は2026年9月30日で新規受付を終了。割引として案内しない。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "w-next",
        "label": "NTT西日本 フレッツ 光ネクスト",
        "url": "https://flets-w.com/service/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "w-price",
        "label": "NTT西日本 フレッツ光 料金（契約料・工事費・マンションのプラン別月額）",
        "url": "https://flets-w.com/price/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-next",
        "label": "NTT東日本 フレッツ 光ネクスト（戸建て向け）",
        "url": "https://flets.com/flets-hikari/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-mn",
        "label": "NTT東日本 フレッツ 光ネクスト（集合住宅向け）",
        "url": "https://flets.com/flets-hikari/next/mn_index.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-const",
        "label": "NTT東日本 フレッツ 光ネクスト 工事費",
        "url": "https://flets.com/flets-hikari/next/const_fee.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "w-next-menu",
        "label": "NTT西日本 フレッツ 光ネクスト サービスメニュー（初期費用・受付終了の案内）",
        "url": "https://flets-w.com/service/next/service_menu/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "e-const-1215",
        "label": "NTT東日本 フレッツ 光ネクスト 工事費（公式ホームページ以外からの申し込み）",
        "url": "https://flets.com/flets-hikari/next/const_fee.html",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店が東日本か西日本か確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "お店が戸建てタイプか確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "プロバイダが別途契約・別料金であることを伝えた",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "月額5,940円/月＋プロバイダ料を説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-6",
        "label": "新規工事費（公式サイト経由：西22,880円、東22,000円）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "東の解約時の派遣撤去（戸建13,200円）を伝えた",
        "relatedChapterId": "ch-objections"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-16-q1",
        "aspect": "問1",
        "question": "ファミリータイプの月額（プロバイダ料を除く）はいくらですか。",
        "choices": [
          "東西とも5,940円/月",
          "西3,520円/月",
          "東3,355円/月",
          "決まっていない"
        ],
        "answerIndex": 0,
        "explanation": "ファミリー隼（西）・ファミリー・ギガライン（東）は、どちらも5,940円/月＋プロバイダ料です。"
      },
      {
        "id": "prod-4-16-q2",
        "aspect": "問2",
        "question": "西日本のファミリータイプで、標準で付いているものはどれですか。",
        "choices": [
          "テレビ",
          "セキュリティ対策ツール1台分",
          "プロバイダ",
          "何もない"
        ],
        "answerIndex": 1,
        "explanation": "西日本は、セキュリティ対策ツール1台分を標準装備、と公式に記載があります。プロバイダは別途契約です。"
      },
      {
        "id": "prod-4-16-q3",
        "aspect": "問3",
        "question": "東日本で、解約のときに派遣で撤去するとかかる費用はどれですか。",
        "choices": [
          "かからない",
          "戸建13,200円",
          "22,000円",
          "880円"
        ],
        "answerIndex": 1,
        "explanation": "東の解約時の派遣撤去は戸建13,200円です。22,000円は東の新規工事費（公式サイト経由）です。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "戸建てタイプの建物にお店がある方",
        "NTTのフレッツ光を、プロバイダと分けて契約したいお店",
        "新しくお店を開く、または引っ越して、これから回線を引くお店"
      ],
      "notRecommendedFor": [
        "プロバイダを自分で選んで契約するのが手間に感じるお店（プロバイダは別途契約・別料金）",
        "建物に光回線を引き込めない場合"
      ]
    },
    "faqs": [
      {
        "question": "「プロバイダを別に選ぶのが面倒」",
        "counterTalk": "「そうですよね。プロバイダは別に契約して、料金も別にかかります。お店の使い方に合うものを、一緒に見てみませんか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「工事費はいくら？」",
        "counterTalk": "「新規の工事費は、公式サイトから手続きすると西22,880円、東22,000円（屋内配線あり）です。土日休日は別途かかります。」"
      },
      {
        "question": "「やめるときの費用は？」",
        "counterTalk": "「東日本では、解約のときに派遣で撤去すると、戸建13,200円がかかります。先にお伝えしておきますね。」"
      }
    ]
  },
  "prod-4-9": {
    "productName": "光ネクスト（マンション）",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "フレッツ 光ネクスト＝NTT東西の光回線。プロバイダーは別途契約・別料金。東西で料金・工事費が違うため並べて記載。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "plan",
                "label": "プラン"
              },
              {
                "key": "area",
                "label": "提供エリア"
              },
              {
                "key": "speed",
                "label": "通信速度（最大・ベストエフォート）"
              },
              {
                "key": "price",
                "label": "月額利用料（円/月・税込、＋プロバイダー料金）",
                "align": "right"
              }
            ],
            "groups": [
              {
                "label": "マンション（集合住宅）向け",
                "rows": [
                  {
                    "cells": {
                      "plan": "マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）プラン2",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 3520,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next",
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）プラン1",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 4070,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンション・スーパーハイスピードタイプ 隼（ひかり配線方式）ミニ",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 4950,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next",
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンションタイプ（LAN方式）プラン2",
                      "speed": "100Mbps",
                      "price": {
                        "amountYen": 2860,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next",
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンションタイプ（LAN方式）プラン1",
                      "speed": "100Mbps",
                      "price": {
                        "amountYen": 3410,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンションタイプ（LAN方式）ミニ",
                      "speed": "100Mbps",
                      "price": {
                        "amountYen": 4290,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next",
                          "w-price"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンション・ギガラインタイプ 16契約以上見込める場合（プラン2）",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 3355,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-mn"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "東日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンション・ギガラインタイプ 8契約以上見込める場合（プラン1）",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 3795,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-mn"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "東日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "マンション・ギガラインタイプ 4契約以上見込める場合（ミニ）",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 4455,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-mn"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "東日本"
                    }
                  }
                ]
              },
              {
                "label": "参考：ファミリー（戸建て）向け",
                "rows": [
                  {
                    "cells": {
                      "plan": "ファミリー・スーパーハイスピードタイプ 隼",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "w-next"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "西日本"
                    }
                  },
                  {
                    "cells": {
                      "plan": "ファミリー・ギガラインタイプ",
                      "speed": "概ね1Gbps",
                      "price": {
                        "amountYen": 5940,
                        "tax": "税込",
                        "unit": "月",
                        "status": "confirmed",
                        "sourceIds": [
                          "e-next"
                        ],
                        "checkedDate": "2026-12-05"
                      },
                      "area": "東日本"
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "金額は税込。月額はフレッツ光の回線料のみで、プロバイダー料金は別途（プロバイダーにより異なる）。1回線ごとにブロードバンドユニバーサルサービス料も必要。",
              "西日本の「〜」の幅は、建物の契約数による区分（プラン2・プラン1・ミニ）。どの料金になるかは建物の設備・契約数で変わるため個別に確認。",
              "ポータルの「光ネクスト」が東日本・西日本のどちらかは不明のため、東西を並べて記載（りくさん確認済み、2026/12/3）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "契約料（西日本）",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "1契約ごと",
                "sourceIds": [
                  "w-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "光ネクスト向けの初期費用キャンペーンは公式に見当たらない（通常の880円）",
                "status": "confirmed"
              }
            },
            {
              "item": "工事費（西日本・公式サイトから・〜2027/3/31申込分）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "代表的な工事",
                "sourceIds": [
                  "w-price"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "公式サイト以外からは23,100円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期費用の合計（西日本・公式サイトから・〜2027/3/31申込分）",
              "normal": {
                "amountYen": 22880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "計算：契約料880円＋工事費22,000円",
                "sourceIds": [
                  "w-next"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "公式サイト以外からは23,980円",
                "status": "confirmed"
              }
            },
            {
              "item": "契約料（東日本）",
              "normal": {
                "amountYen": 880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "1契約ごと",
                "sourceIds": [
                  "e-next",
                  "e-mn"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "対象が限られる移行施策を除き、通常の880円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期工事費（東日本・NTT東日本ホームページから・標準的な工事）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "分割：初回3,300円、2回目以降779円×23回、最終月783円",
                "sourceIds": [
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "NTT東日本ホームページ以外からは23,100円",
                "status": "confirmed"
              }
            },
            {
              "item": "初期費用の合計（東日本・NTT東日本ホームページから）",
              "normal": {
                "amountYen": 22880,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "計算：契約料880円＋初期工事費22,000円",
                "sourceIds": [
                  "e-next",
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "NTT東日本ホームページ以外からは23,980円（契約料880円＋工事費23,100円）",
                "status": "confirmed"
              }
            },
            {
              "item": "【キャンペーン・2026/12/3】東日本：加入電話・INSネットからの移行（光ネクスト＋ひかり電話）",
              "normal": {
                "amountYen": 22000,
                "tax": "税込",
                "unit": "回",
                "status": "confirmed",
                "note": "初期工事費（標準的な工事）",
                "sourceIds": [
                  "e-const"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "対象工事費を無償化。ただし移行前サービスが加入電話・INSネットの場合のみ",
                "status": "confirmed"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】加入電話・INSネットから「フレッツ 光ネクスト」と「ひかり電話」への移行に伴う月額割引・工事費無償化",
                "kind": "fee_waiver",
                "period": "申込受付期間 2026/10/1〜終了時期未定",
                "conditions": [
                  "移行前サービスと同一設置場所で移行する場合など",
                  "1契約に対し1回限り",
                  "お客さま都合による派遣工事の場合は契約料のみ無償、工事費は有償"
                ]
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "2027年4月1日申込分から東西とも工事費を改定（西日本は新規の初期費用 公式サイトから28,380円、公式サイト以外から29,480円）。土日休日の工事は別途3,300円。"
        },
        {
          "type": "bullets",
          "items": [
            "工事費の分割払いの途中で解約すると、残額を一括で支払う。",
            "東日本：派遣工事が必要な解約では撤去工事費（NTT東日本ホームページからの解約で戸建13,200円・集合住宅11,000円、それ以外からは戸建14,300円・集合住宅12,100円）。",
            "契約期間・解約金の定めは、割引サービス（終了済み）以外では公式ページで確認できず、公式で確認。"
          ],
          "title": "解約時の注意"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "callout",
          "tone": "warning",
          "body": "申し込み先と時期で工事費が変わる（NTT東西の公式・2026/12/15確認）：公式サイト以外から申し込むと、分割の初回が3,300円ではなく4,400円になり、工事費は22,000円ではなく23,100円（2027年3月31日までの申し込み）。西日本は2027年4月1日の申し込み分から、公式サイトから27,500円、公式サイト以外から28,600円に変わる。NTT西日本の「光はじめ割ネクスト」は2026年9月30日で新規受付を終えたので、割引として案内しない。"
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "official_check",
            "appliesTo": "other",
            "conditions": [
              "確認したNTT東西の光ネクスト公式ページには、スマホとのセット割の記載が見当たらない（2026/12/5）。スマホとのセット割があるかは公式で確認。"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "01 お申し込み：Webで申し込み。受付後、メールまたはお電話で連絡。",
            "02 事前のご準備：パソコンやLANケーブルなどを準備。",
            "03 工事：工事業者が伺って工事、または開通日までに機器を送付。",
            "04 設定して利用開始。"
          ],
          "title": "公式のお申し込みの流れ（NTT西日本）"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "NTT東日本もWebで申し込める（フレッツ 光ネクストの公式ページに「Webでお申し込み」。ホームページからの申し込みは契約料880円・標準的な初期工事費22,000円、2026/12/15確認）。開通までの日数は要確認（公式ページに日数の記載なし）。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "NTT西日本 フレッツ 光ネクスト（確認日 2026-12-05） https://flets-w.com/service/next/",
            "NTT西日本 フレッツ光 料金（契約料・工事費・マンションのプラン別月額）（確認日 2026-12-05） https://flets-w.com/price/",
            "NTT東日本 フレッツ 光ネクスト（戸建て向け）（確認日 2026-12-05） https://flets.com/flets-hikari/next/",
            "NTT東日本 フレッツ 光ネクスト（集合住宅向け）（確認日 2026-12-05） https://flets.com/flets-hikari/next/mn_index.html",
            "NTT東日本 フレッツ 光ネクスト 工事費（確認日 2026-12-05） https://flets.com/flets-hikari/next/const_fee.html",
            "NTT西日本 フレッツ 光ネクスト サービスメニュー（初期費用・受付終了の案内）（確認日 2026-12-15） https://flets-w.com/service/next/service_menu/",
            "NTT東日本 フレッツ 光ネクスト 工事費（公式ホームページ以外からの申し込み）（確認日 2026-12-15） https://flets.com/flets-hikari/next/const_fee.html"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "収集日：2026/12/5（NTT東西の公式ページを再取得して確認）。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "マンションやビルの中にお店がある方",
            "NTTのフレッツ光を、プロバイダと分けて契約したいお店",
            "新しくお店を開く、または引っ越して、これから回線を引くお店"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "プロバイダを自分で選んで契約するのが手間に感じるお店（プロバイダは別途契約・別料金）",
            "建物に光回線を引き込めない場合"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「お店は、東日本と西日本のどちらのエリアですか。」",
            "「今、建物にネットの回線は入っていますか。」",
            "「プロバイダは、もうお決まりですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネットについて少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「フレッツ 光ネクストは、NTT東西の光回線です。プロバイダは別に契約して、料金も別にかかります。」"
        },
        {
          "type": "talk",
          "body": "「料金や工事費は、東日本と西日本で違います。お店がどちらのエリアか、一緒に確かめてみませんか。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "フレッツ 光ネクストはNTT東西の光回線（FTTH）。光コラボと違い、プロバイダは別途契約・別料金。",
            "【通常】マンション隼（最大概ね1Gbps・ベストエフォート）：西3,520〜4,950円/月、東ギガライン3,355〜4,455円/月（建物の契約数で変動）＋プロバイダ料。",
            "オプション：Wi-Fi、ひかり電話、テレビ（マンションタイプなどは不可）、リモートサポートなど。",
            "【参考】最大概ね10G（ベストエフォート）の「フレッツ 光クロス」もある（エリア限定・割引は条件付き）。",
            "セット割：公式で確認（リサーチ資料）。確認したNTT東西の光ネクスト公式ページには、スマホとのセット割の記載が見当たらない。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「プロバイダを別に選ぶのが面倒」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうですよね。プロバイダは別に契約して、料金も別にかかります。お店の使い方に合うものを、一緒に見てみませんか。今日は聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「月額が幅で書いてあるのはなぜ？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「マンションは、建物の契約数で月額が変わります。お店の建物だとどのくらいか、一緒に確かめてみましょう。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事費はいくら？」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「新規の工事費は、公式サイトから手続きすると西22,880円、東22,000円（屋内配線あり）です。土日休日は別途かかります。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "東日本・西日本で料金・工事費・割引が違うので、設置先のエリアで確かめる。",
            "公式サイト以外からの手続きは工事費が高い（工事費は東西とも23,100円、公式サイトからは22,000円。西日本は契約料880円を足すと23,980円）。",
            "2027/4/1以降の受付分から工事費改定（西は新規28,380円）。",
            "NTT西日本の「光はじめ割ネクスト」は2026年9月30日で新規受付を終了。割引として案内しない。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "s-uq-jitaku",
        "label": "UQ mobile 自宅セット割 公式",
        "url": "https://www.uqwimax.jp/mobile/newplan/setwari/jitaku/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "w-next",
        "label": "NTT西日本 フレッツ 光ネクスト",
        "url": "https://flets-w.com/service/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "w-price",
        "label": "NTT西日本 フレッツ光 料金（契約料・工事費・マンションのプラン別月額）",
        "url": "https://flets-w.com/price/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-next",
        "label": "NTT東日本 フレッツ 光ネクスト（戸建て向け）",
        "url": "https://flets.com/flets-hikari/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-mn",
        "label": "NTT東日本 フレッツ 光ネクスト（集合住宅向け）",
        "url": "https://flets.com/flets-hikari/next/mn_index.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-const",
        "label": "NTT東日本 フレッツ 光ネクスト 工事費",
        "url": "https://flets.com/flets-hikari/next/const_fee.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "w-next-menu",
        "label": "NTT西日本 フレッツ 光ネクスト サービスメニュー（初期費用・受付終了の案内）",
        "url": "https://flets-w.com/service/next/service_menu/",
        "checkedDate": "2026-12-15"
      },
      {
        "id": "e-const-1215",
        "label": "NTT東日本 フレッツ 光ネクスト 工事費（公式ホームページ以外からの申し込み）",
        "url": "https://flets.com/flets-hikari/next/const_fee.html",
        "checkedDate": "2026-12-15"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "お店が東日本か西日本か確かめた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "プロバイダが別途契約・別料金であることを伝えた",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-4",
        "label": "マンションの月額が建物の契約数で変わることを説明できる",
        "relatedChapterId": "ch-plans"
      },
      {
        "id": "talk-5",
        "label": "新規工事費（公式サイト経由：西22,880円、東22,000円）を説明できる",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-6",
        "label": "2027/4/1以降の受付分から工事費が変わることを知っている",
        "relatedChapterId": "ch-initial_campaign"
      },
      {
        "id": "talk-7",
        "label": "テレビのオプションはマンションタイプなどで使えないことを知っている",
        "relatedChapterId": "ch-comparison"
      }
    ],
    "quizzes": [
      {
        "id": "prod-4-9-q1",
        "aspect": "問1",
        "question": "フレッツ 光ネクストのプロバイダはどうなりますか。",
        "choices": [
          "料金に含まれている",
          "別途契約・別料金",
          "プロバイダはいらない",
          "NTTが決める"
        ],
        "answerIndex": 1,
        "explanation": "フレッツ 光ネクストは、プロバイダを別途契約し、料金も別にかかります。"
      },
      {
        "id": "prod-4-9-q2",
        "aspect": "問2",
        "question": "マンションの月額に幅があるのはなぜですか。",
        "choices": [
          "季節で変わるから",
          "建物の契約数で変わるから",
          "プロバイダ料込みだから",
          "キャンペーンだから"
        ],
        "answerIndex": 1,
        "explanation": "マンションは建物の契約数で月額が変わります。西3,520〜4,950円/月、東ギガライン3,355〜4,455円/月です。"
      },
      {
        "id": "prod-4-9-q3",
        "aspect": "問3",
        "question": "新規の工事費について、正しいのはどれですか。",
        "choices": [
          "どこから手続きしても同じ",
          "公式サイトから手続きすると西22,880円・東22,000円で、公式サイト以外からは高い",
          "工事費はかからない",
          "東西で同じ"
        ],
        "answerIndex": 1,
        "explanation": "公式サイト以外からの手続きは西23,980円・東23,100円です。2027/4/1以降の受付分からは工事費が改定されます。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "マンションやビルの中にお店がある方",
        "NTTのフレッツ光を、プロバイダと分けて契約したいお店",
        "新しくお店を開く、または引っ越して、これから回線を引くお店"
      ],
      "notRecommendedFor": [
        "プロバイダを自分で選んで契約するのが手間に感じるお店（プロバイダは別途契約・別料金）",
        "建物に光回線を引き込めない場合"
      ]
    },
    "faqs": [
      {
        "question": "「プロバイダを別に選ぶのが面倒」",
        "counterTalk": "「そうですよね。プロバイダは別に契約して、料金も別にかかります。お店の使い方に合うものを、一緒に見てみませんか。今日は聞くだけでも大丈夫です。」"
      },
      {
        "question": "「月額が幅で書いてあるのはなぜ？」",
        "counterTalk": "「マンションは、建物の契約数で月額が変わります。お店の建物だとどのくらいか、一緒に確かめてみましょう。」"
      },
      {
        "question": "「工事費はいくら？」",
        "counterTalk": "「新規の工事費は、公式サイトから手続きすると西22,880円、東22,000円（屋内配線あり）です。土日休日は別途かかります。」"
      }
    ]
  },
  "overview-fiber": {
    "productName": "光回線・インターネット全般",
    "chapters": {
      "plans": [
        {
          "type": "text",
          "body": "光回線・インターネット全般：光回線（工事で光ファイバーを引く）と、ホームルーター・ポケットWi-Fi（工事不要、コンセントに挿す・持ち運べる）がある。"
        },
        {
          "type": "planTable",
          "table": {
            "columns": [
              {
                "key": "item",
                "label": "商材"
              },
              {
                "key": "kind",
                "label": "種類"
              },
              {
                "key": "area",
                "label": "提供エリア"
              },
              {
                "key": "price",
                "label": "【通常】月額の例（税込）"
              },
              {
                "key": "init",
                "label": "初期費用の例（税込）"
              },
              {
                "key": "file",
                "label": "詳しい全プラン表"
              }
            ],
            "groups": [
              {
                "label": "光回線",
                "rows": [
                  {
                    "cells": {
                      "item": "au光（auひかりプラス）",
                      "kind": "5G通信＋光回線のハイブリッド",
                      "area": "公式で確認",
                      "price": "ホーム5,720円／マンション4,642円＋ルーター858円（BIGLOBE・2年契約の例、13カ月目〜）",
                      "init": "登録料4,950円＋工事費",
                      "file": "au光.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "@T COMヒカリ（旧表記 TCOM光）・TNC光",
                      "kind": "フレッツ光回線＋プロバイダ",
                      "area": "@T COMヒカリは全国（離島等一部除く）、TNC光は静岡県内のNTT西エリア",
                      "price": "2年バリューパック：ファミリー5,610円／マンション4,180円（TNC光も同額）。10ギガ 6,380円",
                      "init": "契約事務手数料3,300円、工事費（派遣・屋内配線新設）22,000円",
                      "file": "TCOM光・TNC光 新規（1G）.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "BBIQ",
                      "kind": "電力系の独自回線",
                      "area": "九州7県",
                      "price": "1ギガ 13カ月目以降5,500円/月（つづけて割等の割引適用後）",
                      "init": "標準工事費43,560円（分割）、事務手数料880円",
                      "file": "BBIQ.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "ドコモ光",
                      "kind": "光コラボ（フレッツ設備）",
                      "area": "NTT東西エリア",
                      "price": "1ギガ タイプA 2年定期：戸建5,720円／マンション4,400円",
                      "init": "契約事務手数料4,950円＋工事料28,600円（新規・代表例）",
                      "file": "ドコモ光（T）転用（ISP：GMO）.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "光ネクスト（フレッツ）",
                      "kind": "NTT東西の光回線（プロバイダー別契約）",
                      "area": "NTT東西",
                      "price": "ファミリー 東西とも5,940円/月＋プロバイダー料金",
                      "init": "契約料880円＋工事費",
                      "file": "光ネクスト（ファミリー）.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "eo光",
                      "kind": "関西の独自回線＋プロバイダー一体型",
                      "area": "近畿2府4県＋福井県の一部",
                      "price": "eo光ネット 即割あり：10ギガ6,530円／5ギガ5,960円／1ギガ5,500円",
                      "init": "契約事務手数料3,300円、標準工事費29,700円（24回）",
                      "file": "eo光.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "SB光（SoftBank 光＋）",
                      "kind": "光コラボ（フレッツ設備）",
                      "area": "NTT東西エリア",
                      "price": "ファミリー 2年自動更新：1ギガ・2.5ギガ6,050円／10ギガ6,380円",
                      "init": "契約事務手数料4,950円。2026/6/1以降の手続き：立ち会いあり47,520円（1,980円×24回）／立ち会いなし5,280円。転用など工事が不要な場合は0円",
                      "file": "SB光（ソフトバンク）.json"
                    }
                  }
                ]
              },
              {
                "label": "ホームルーター・ポケットWi-Fi",
                "rows": [
                  {
                    "cells": {
                      "item": "SBair（SoftBank Air）",
                      "kind": "ホームルーター",
                      "area": "公式で確認",
                      "price": "基本料金5,698円/月",
                      "init": "契約事務手数料4,950円",
                      "file": "SBair（ソフトバンク）.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "コミファホームwifi（コミュファじたくWi-Fi）",
                      "kind": "ホームルーター（au 5G）",
                      "area": "中部5県かつau 5Gエリア",
                      "price": "自動更新あり5,170円／自動更新なし5,500円（端末レンタル858円込み）",
                      "init": "契約事務手数料5,500円",
                      "file": "コミファホームwifi.json"
                    }
                  },
                  {
                    "cells": {
                      "item": "ポケットWi-Fi（Go-Fi）",
                      "kind": "ポケットWi-Fi",
                      "area": "携帯各社のエリアに準じる",
                      "price": "AIR-1：Go-Fi20 3,718円／Go-Fi100 6,578円。Air2：20GB 4,381円／100GB 6,581円",
                      "init": "事務手数料は公式で確認",
                      "file": "ポケットWi-Fi（Go-Fi）.json"
                    }
                  }
                ]
              }
            ],
            "footnotes": [
              "各商材の料金は、契約期間・プロバイダー料金の有無・税表記・キャンペーン条件が違うため、数字を単純に比べない。優劣・順位は付けない（対応表の確認メモ）。",
              "各商材の全プランは「詳しい全プラン表」のファイルを参照。",
              "「TCOM光」＝@T COMヒカリ（りくさん回答、2026/12/5）。"
            ]
          }
        },
        {
          "type": "image",
          "slideNo": 2
        },
        {
          "type": "image",
          "slideNo": 2
        }
      ],
      "initial_campaign": [
        {
          "type": "costCompare",
          "rows": [
            {
              "item": "工事費の分割割引（工事費割引）",
              "normal": {
                "amountYen": 29700,
                "tax": "税込",
                "unit": "一括",
                "status": "confirmed",
                "note": "例：eo光 標準工事費29,700円（24回）。@T COMヒカリは基本工事費（最大22,000円）を23回割引",
                "sourceIds": [
                  "zenpan-taio"
                ],
                "checkedDate": "2026-12-03"
              },
              "afterCampaign": {
                "text": "【キャンペーン・2026/12/3】分割した工事費と同額を毎月割引する形。途中解約は残りの分割分を一括で請求",
                "status": "confirmed"
              }
            },
            {
              "item": "BBIQ・OCN（ドコモ光）のキャンペーン",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "status": "official_check",
                "note": "キャンペーンの対象条件の話",
                "sourceIds": [
                  "zenpan-taio"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）",
                "status": "official_check"
              },
              "campaign": {
                "name": "【キャンペーン・2026/12/3】BBIQ 月額割引／OCN 現金還元",
                "kind": "other",
                "conditions": [
                  "公式サイト・自社窓口からの手続きが対象（ぐるポ経由は公式で確認）（りくさん回答、2026/12/5）"
                ]
              }
            },
            {
              "item": "転用・事業者変更のキャンペーン",
              "normal": {
                "amountYen": null,
                "tax": "不明",
                "status": "official_check",
                "note": "キャンペーンの対象条件の話",
                "sourceIds": [
                  "zenpan-taio"
                ],
                "checkedDate": "2026-12-05"
              },
              "afterCampaign": {
                "text": "転用・事業者変更が対象外のキャンペーンがある（ドコモ光・SoftBank 光＋の工事費特典など）",
                "status": "confirmed"
              }
            }
          ]
        },
        {
          "type": "callout",
          "tone": "info",
          "body": "各商材のキャンペーンの詳細は、各商材のファイルの章4を参照。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 5
        },
        {
          "type": "image",
          "slideNo": 5
        }
      ],
      "bundle_discount": [
        {
          "type": "bundle",
          "bundle": {
            "exists": "yes",
            "name": "スマホとのセット割（商材ごとに対象が違う）",
            "appliesTo": "other",
            "targetMobiles": [
              "ドコモ光：ドコモ光セット割（同一ファミリー割引グループの対象プラン、スマホ料金から永年最大1,210円/月）",
              "SB光・SBair：おうち割 光セット（ソフトバンクスマホ毎月1,100円、ワイモバイル1,650円）",
              "eo光：auスマートバリュー（au対象プラン1,100円/月、eo光ネット＋eo光電話が必要、シンプルプランは対象外）、eo × mineoセット割（eo側330円/月）",
              "@T COMヒカリ：auスマートバリュー・UQ自宅セット割・LIBMO×光セット割に対応、と公式",
              "コミファホームwifi：光セット割引・U29割引（330円/月）、auスマートバリュー・auスマートバリューの対象。UQ自宅セット割はトクトクプラン2などで1,100円/月だが、UQ公式の対象一覧に「コミュファじたくWi-Fi」の名前はなく要確認",
              "光ネクスト・Go-Fi：公式で確認"
            ]
          }
        }
      ],
      "flow": [
        {
          "type": "bullets",
          "items": [
            "ぐるポの取次：お客さまの基本情報を入力して、各商材元へ渡す（2026/12/3 りくさん確認）。",
            "ぐるポ側の社内の手順は社内確認。"
          ],
          "title": "ぐるポでの取次"
        },
        {
          "type": "bullets",
          "items": [
            "新規：手続き → 開通工事（立ち会い）→ 接続設定。開始まで2週間〜1か月程度（ドコモ光の例）。",
            "転用：フレッツ光から光コラボへ工事なしで切り替え。NTT東西で転用承諾番号を取得（有効15日）。",
            "事業者変更：光コラボ同士の乗り換え。現在の事業者で事業者変更承諾番号を取得（有効15日）。",
            "商材名の「（T）」や「トスアップ」は、転用・取次という意味（りくさん回答、2026/12/5）。例：BBIQ（T）取次、eo光（トスアップ）＝取次での案内。"
          ],
          "title": "新規・転用・事業者変更"
        },
        {
          "type": "callout",
          "tone": "check",
          "body": "まず提供エリアを確認：BBIQは九州、eo光は近畿2府4県＋福井の一部、コミュファは中部5県。"
        },
        {
          "type": "image",
          "slideNo": 3
        },
        {
          "type": "image",
          "slideNo": 3
        }
      ],
      "quiz_sources": [
        {
          "type": "quiz"
        },
        {
          "type": "bullets",
          "title": "出典",
          "items": [
            "光回線・インターネット全般 対応表（各商材フォルダの公式素材を再利用）（確認日 2026-12-03） /workspace/gurupo-training-visuals/光回線・インターネット全般/対応表.md",
            "@T COMヒカリ 公式（確認日 2026-12-03） https://www.t-com.ne.jp/promo/tcomhikari/",
            "au インターネット回線（確認日 2026-12-03） https://www.au.com/internet/",
            "BBIQ 公式（確認日 2026-12-03） https://www.bbiq.jp/",
            "ドコモ光 料金（確認日 2026-12-05） https://www.docomo.ne.jp/internet/hikari/charge/",
            "NTT西日本 フレッツ 光ネクスト（確認日 2026-12-05） https://flets-w.com/service/next/",
            "NTT東日本 フレッツ 光ネクスト（確認日 2026-12-05） https://flets.com/flets-hikari/next/",
            "eo光 即割について（確認日 2026-12-05） https://eonet.jp/share/modal/sokuwari.html",
            "SoftBank 光＋ 料金（確認日 2026-12-05） https://www.softbank.jp/internet/sbhikari/price/",
            "SoftBank Air 料金（確認日 2026-12-03） https://www.softbank.jp/internet/air/price/",
            "コミュファじたくWi-Fi by au 5G（確認日 2026-12-03） https://www.commufa.jp/services/information_jitakuwifi/",
            "Go-Fi（株式会社TERAS）（確認日 2026-12-05） https://www.teras.inc/wifi"
          ]
        },
        {
          "type": "bullets",
          "items": [
            "数字は各商材フォルダの対応表（2026/12/3、12/5更新）と、各商材のファイル（2026/12/5）から転記。",
            "BBIQ・OCNのキャンペーンのぐるポ経由の対象可否：公式で確認。SB光の回線工事費は確定（立ち会いあり47,520円＝1,980円×24回／立ち会いなし5,280円、転用など工事不要は0円。2026/6/1以降の手続き）。"
          ],
          "title": "確認日・公式で確認が残る点"
        }
      ],
      "fit_and_pitch": [
        {
          "type": "bullets",
          "title": "向いている人・お店",
          "items": [
            "引っ越しや新規開業で、お店のネット環境をこれから整える方",
            "今の回線の料金や使い勝手に、少し気になるところがある方",
            "スマホの会社を替えたあと、お店の回線はそのままにしている方"
          ]
        },
        {
          "type": "bullets",
          "title": "向いていない場合",
          "items": [
            "建物の管理会社から、回線を引き込む工事の許可が出ない場合（工事のいらないホームルーターなどを一緒に考える）",
            "近いうちにお店を閉める・移る予定があり、契約期間や解除料が重くなる場合"
          ]
        },
        {
          "type": "bullets",
          "title": "最初に聞くこと",
          "items": [
            "「今、お店のネットはどこの回線をお使いですか。」（フレッツ光／光コラボ／独自回線／ホームルーター）",
            "「お店の回線は、主に何にお使いですか。」（レジ・決済端末・予約・お客さま用Wi-Fi など）",
            "「困っていることや、気になっていることはありますか。」",
            "「お店は戸建てタイプですか、マンション・ビルの中ですか。」"
          ]
        },
        {
          "type": "text",
          "body": "提案トークの例"
        },
        {
          "type": "talk",
          "body": "「今日は、お店のネット環境について少しお話を聞かせていただけますか。聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "body": "「回線には、工事で光ファイバーを引く光回線と、コンセントに挿すだけで使えるホームルーターがあります。お店の使い方に合わせて、どちらが合いそうか一緒に見てみませんか。」"
        },
        {
          "type": "talk",
          "body": "「今の回線がフレッツ光なら、工事なしで切り替えられる場合もあります。まずは今の契約がどれかを確かめてからで大丈夫です。」"
        }
      ],
      "comparison": [
        {
          "type": "bullets",
          "title": "他の回線・商材との違い",
          "items": [
            "コミュファの公式も、超低遅延のゲームや、たくさんの端末をつなぎ続ける使い方なら光回線をすすめています。「用途で選ぶ」と添えると、押しつけになりません。",
            "各社で契約期間・プロバイダ料金の有無・キャンペーンの条件が違うので、料金の数字を並べて「こちらが安い」とは言わない。数字は各商材の章3・章4で見せる。"
          ]
        }
      ],
      "objections": [
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「今の回線で十分です」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日はお話を聞くだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「乗り換えは面倒そう」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「ごもっともです。今の契約がフレッツ光か光コラボかで、工事の有無や手間が変わります。今どちらをお使いか、一緒に確かめてみませんか。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「工事があるなら困る」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「お店を開けながらの工事が心配ですよね。工事のいらないホームルーターという選び方もあります。どちらがいいか、比べてみるだけでも大丈夫です。」"
        },
        {
          "type": "talk",
          "speaker": "お店の言葉",
          "body": "「忙しくて今は無理」"
        },
        {
          "type": "talk",
          "speaker": "返しの例",
          "body": "「かしこまりました。また落ち着いたときに声をかけますね。よければ、資料だけ置いていきます。」"
        },
        {
          "type": "bullets",
          "title": "注意点",
          "items": [
            "多くの商材に契約期間と解除料がある。例：@T COMヒカリは2年自動更新で、更新期間以外に解約すると解除料がかかる。",
            "工事費の分割割引は、途中でやめたときは残りを一括で請求される（eo光・@T COMヒカリの例）。「実質無料」とは言わず、「工事費割引」と言い、残りを一括で払う場合があることを添える。",
            "キャンペーンは、転用・事業者変更が対象外のことがある。",
            "転用のときは、古いプロバイダの解約を忘れると二重の請求になることがある。承諾番号には有効期限がある（期限は各商材の章で確かめる）。"
          ],
          "tone": "warning"
        }
      ]
    },
    "sources": [
      {
        "id": "zenpan-taio",
        "label": "光回線・インターネット全般 対応表（各商材フォルダの公式素材を再利用）",
        "url": "/workspace/gurupo-training-visuals/光回線・インターネット全般/対応表.md",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "tcom",
        "label": "@T COMヒカリ 公式",
        "url": "https://www.t-com.ne.jp/promo/tcomhikari/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "au",
        "label": "au インターネット回線",
        "url": "https://www.au.com/internet/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "bbiq",
        "label": "BBIQ 公式",
        "url": "https://www.bbiq.jp/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "docomo-charge",
        "label": "ドコモ光 料金",
        "url": "https://www.docomo.ne.jp/internet/hikari/charge/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "w-next",
        "label": "NTT西日本 フレッツ 光ネクスト",
        "url": "https://flets-w.com/service/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "e-next",
        "label": "NTT東日本 フレッツ 光ネクスト",
        "url": "https://flets.com/flets-hikari/next/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "eo-soku",
        "label": "eo光 即割について",
        "url": "https://eonet.jp/share/modal/sokuwari.html",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "sbh-price",
        "label": "SoftBank 光＋ 料金",
        "url": "https://www.softbank.jp/internet/sbhikari/price/",
        "checkedDate": "2026-12-05"
      },
      {
        "id": "air-price",
        "label": "SoftBank Air 料金",
        "url": "https://www.softbank.jp/internet/air/price/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "cf",
        "label": "コミュファじたくWi-Fi by au 5G",
        "url": "https://www.commufa.jp/services/information_jitakuwifi/",
        "checkedDate": "2026-12-03"
      },
      {
        "id": "teras",
        "label": "Go-Fi（株式会社TERAS）",
        "url": "https://www.teras.inc/wifi",
        "checkedDate": "2026-12-05"
      }
    ],
    "checklist": [
      {
        "id": "talk-2",
        "label": "今の回線（フレッツ光／光コラボ／独自回線／ホームルーター）を聞いた",
        "relatedChapterId": "ch-overview"
      },
      {
        "id": "talk-3",
        "label": "お店でネットを何に使っているかを聞いた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-4",
        "label": "お店の住所が提供エリア内か確かめた",
        "relatedChapterId": "ch-fit_and_pitch"
      },
      {
        "id": "talk-5",
        "label": "新規・転用・事業者変更のどれになるか言える",
        "relatedChapterId": "ch-flow"
      },
      {
        "id": "talk-6",
        "label": "光回線とホームルーターの違いを、お店の使い方に合わせて説明できる",
        "relatedChapterId": "ch-comparison"
      },
      {
        "id": "talk-7",
        "label": "契約期間・解除料・工事費の分割割引（途中でやめたときは残りを一括）を伝えた",
        "relatedChapterId": "ch-objections"
      },
      {
        "id": "talk-8",
        "label": "「聞くだけでも大丈夫です」と、断れる余地を残して話せた",
        "relatedChapterId": "ch-fit_and_pitch"
      }
    ],
    "quizzes": [
      {
        "id": "overview-fiber-q1",
        "aspect": "問1",
        "question": "「転用」とは、どういう切り替えですか。",
        "choices": [
          "新しく回線を引く工事をすること",
          "フレッツ光から光コラボへ、工事なしで切り替えること",
          "光コラボ同士の乗り換え",
          "光回線からホームルーターへ替えること"
        ],
        "answerIndex": 1,
        "explanation": "転用はフレッツ光から光コラボへの切り替え、事業者変更は光コラボ同士の乗り換えです（ドコモ光の例）。どちらも基本的に工事は不要です。"
      },
      {
        "id": "overview-fiber-q2",
        "aspect": "問2",
        "question": "お店から「工事があるなら困る」と言われたとき、最初にするのはどれですか。",
        "choices": [
          "すぐ工事の日程を決めてもらう",
          "心配な気持ちを受け止めてから、工事のいらないホームルーターも一緒に考える",
          "工事はすぐ終わると言い切る",
          "今日決めてもらうようにお願いする"
        ],
        "answerIndex": 1,
        "explanation": "先に気持ちを受け止めて、選び方を並べて見せます。ホームルーターは工事不要で、コンセントに挿すだけで使えます。決めるかどうかは、お店に任せます。"
      },
      {
        "id": "overview-fiber-q3",
        "aspect": "問3",
        "question": "工事費の分割割引について、お店に正しく伝えるのはどれですか。",
        "choices": [
          "「工事費は実質無料です」",
          "「工事費割引で、途中でやめたときは残りを一括でお支払いいただく場合があります」",
          "「途中でやめても払うものはありません」",
          "何も言わない"
        ],
        "answerIndex": 1,
        "explanation": "工事費の割引は、分割した分に同じ額の割引がかかる仕組みで、途中でやめると残りは一括で請求されます（eo光・@T COMヒカリの例）。無料に聞こえる言い方はしません。"
      }
    ],
    "fit": {
      "recommendedFor": [
        "引っ越しや新規開業で、お店のネット環境をこれから整える方",
        "今の回線の料金や使い勝手に、少し気になるところがある方",
        "スマホの会社を替えたあと、お店の回線はそのままにしている方"
      ],
      "notRecommendedFor": [
        "建物の管理会社から、回線を引き込む工事の許可が出ない場合（工事のいらないホームルーターなどを一緒に考える）",
        "近いうちにお店を閉める・移る予定があり、契約期間や解除料が重くなる場合"
      ]
    },
    "faqs": [
      {
        "question": "「今の回線で十分です」",
        "counterTalk": "「そうなんですね。今の回線で使いやすいところは、どんなところですか。今日はお話を聞くだけでも大丈夫です。」"
      },
      {
        "question": "「乗り換えは面倒そう」",
        "counterTalk": "「ごもっともです。今の契約がフレッツ光か光コラボかで、工事の有無や手間が変わります。今どちらをお使いか、一緒に確かめてみませんか。」"
      },
      {
        "question": "「工事があるなら困る」",
        "counterTalk": "「お店を開けながらの工事が心配ですよね。工事のいらないホームルーターという選び方もあります。どちらがいいか、比べてみるだけでも大丈夫です。」"
      },
      {
        "question": "「忙しくて今は無理」",
        "counterTalk": "「かしこまりました。また落ち着いたときに声をかけますね。よければ、資料だけ置いていきます。」"
      }
    ]
  }
};
