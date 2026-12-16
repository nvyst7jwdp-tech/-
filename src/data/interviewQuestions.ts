export interface InterviewQuestionItem {
  id: number;
  text: string;
}

export interface InterviewQuestionCategory {
  id: string;
  title: string;
  questions: InterviewQuestionItem[];
}

export const INTERVIEW_QUESTION_CATEGORIES: InterviewQuestionCategory[] = [
  {
    id: "history",
    title: "1. 歴史・沿革・開業のきっかけ",
    questions: [
      { id: 1, text: "このお店を始めようと思ったきっかけは何ですか？" },
      { id: 2, text: "以前はどのようなお仕事をされていましたか？飲食業との関わりはありましたか？" },
      { id: 3, text: "開業までに苦労したこと、準備で特に大変だったことは何ですか？" },
      { id: 4, text: "店名やコンセプトはどうやって決めましたか？" },
      { id: 5, text: "開業当初と今で一番変わったことは何ですか？" },
      { id: 6, text: "これまでの中で一番印象に残っている出来事や転機はありますか？" },
      { id: 7, text: "地域との関わりや、地元の方々からの反応はどうでしたか？" },
    ],
  },
  {
    id: "current",
    title: "2. 現状（コンセプト・メニュー・オペレーション）",
    questions: [
      { id: 8, text: "お店の一番の強み・こだわりは何だとお考えですか？" },
      { id: 9, text: "看板メニューや特に自信のある料理・サービスは何ですか？その理由も教えてください。" },
      { id: 10, text: "お客様の層や、よく来られる方の特徴はありますか？" },
      { id: 11, text: "食材の仕入れや仕入れ先へのこだわりはありますか？" },
      { id: 12, text: "スタッフ教育やチーム作りで意識していることは何ですか？" },
      { id: 13, text: "日々の営業で一番大切にしていることは何ですか？" },
      { id: 14, text: "SNSや情報発信はどのように活用していますか？" },
      { id: 15, text: "今、一番「これがうまくいっている」と感じることは何ですか？" },
    ],
  },
  {
    id: "challenges",
    title: "3. 課題・苦労していること",
    questions: [
      { id: 16, text: "今、一番大きな課題だと感じていることは何ですか？（人材、コスト、集客、競合など）" },
      { id: 17, text: "人手不足や採用・定着についてはいかがですか？" },
      { id: 18, text: "原材料費の高騰や物価上昇の影響は受けていますか？どう対応していますか？" },
      { id: 19, text: "近隣の競合店や市場の変化をどう捉えていますか？" },
      { id: 20, text: "お客様のニーズの変化で対応が難しくなったことはありますか？" },
      { id: 21, text: "これまでで一番大変だった時期はいつですか？どう乗り越えましたか？" },
      { id: 22, text: "行政や地域、業界団体からのサポートで役立ったものはありますか？" },
    ],
  },
  {
    id: "future",
    title: "4. 将来展望・今後の目標",
    questions: [
      { id: 23, text: "今後3〜5年で実現したいことは何ですか？" },
      { id: 24, text: "新メニューや新業態、多店舗展開などの構想はありますか？" },
      { id: 25, text: "地域や社会に対して、お店として貢献したいことはありますか？" },
      { id: 26, text: "後継者や次の世代に伝えたいことはありますか？" },
      { id: 27, text: "理想の「10年後の自分とお店」を教えてください。" },
      { id: 28, text: "これから飲食店を始めようとする人にアドバイスするとしたら何と言いますか？" },
    ],
  },
  {
    id: "episodes",
    title: "5. エピソード・メッセージ",
    questions: [
      { id: 29, text: "お客様との印象的なエピソードはありますか？" },
      { id: 30, text: "スタッフや家族から言われて嬉しかった言葉はありますか？" },
      { id: 31, text: "このお店で働いていて、一番やりがいを感じる瞬間はいつですか？" },
      { id: 32, text: "読者（お客様）に伝えたいメッセージはありますか？" },
      { id: 33, text: "取材を受けて、改めて感じたことや気づいたことはありますか？" },
    ],
  },
];

export const TOTAL_INTERVIEW_QUESTIONS = INTERVIEW_QUESTION_CATEGORIES.reduce(
  (sum, c) => sum + c.questions.length,
  0
);
