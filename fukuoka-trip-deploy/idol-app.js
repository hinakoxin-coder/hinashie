/* ============================================================
   PRODUCER'S NOTE — data & interactions
   ============================================================ */

const allCollabSongs = [
  {
    id: "reiris",
    memberKeys: ["saki", "temari", "kotone"],
    unitName: "Re;IRIS（リーリス）",
    membersDesc: "花海咲季 ＆ 月村手毬 ＆ 藤田ことね",
    icons: ["saki", "temari", "kotone"],
    songs: [
      {
        title: "雨上がりのアイリス",
        url: "https://youtu.be/SPXHpau0jJI?si=qcJRZGJehOw3G537",
        embed: "https://www.youtube.com/embed/SPXHpau0jJI?playsinline=1",
        spotifySearch: "雨上がりのアイリス",
        stars: 5,
        note: "作詞：こだまさおり／作曲・編曲：神前暁（MONACA）。Re;IRIS 1stユニット曲で、多幸感あふれるミドルテンポのディスコサウンド。"
      },
      {
        title: "がむしゃらに行こう！",
        url: "https://youtu.be/RVazZ92UGL8?si=VZRSl99uH3Y_3HBF",
        embed: "https://www.youtube.com/embed/RVazZ92UGL8?playsinline=1",
        spotifySearch: "がむしゃらに行こう！",
        stars: 4,
        note: "作詞：SHOW／作曲：SHOW・Mitsu.J／編曲：Mitsu.J。初星学園全体曲のソロ歌唱バージョンとして収録。"
      }
    ]
  },
  {
    id: "class1",
    memberKeys: ["saki", "temari", "kotone"],
    unitName: "1年1組（クラス楽曲）",
    membersDesc: "花海咲季・月村手毬・藤田ことね 他クラス全員",
    icons: ["saki", "temari", "kotone"],
    songs: [
      {
        title: "SUPREMACY",
        url: "https://youtu.be/9GELzbI-8F4?si=E9ggw_s6uNhxDM14",
        embed: "https://www.youtube.com/embed/9GELzbI-8F4?playsinline=1",
        spotifySearch: "SUPREMACY",
        stars: 5,
        note: "「クラス対抗初星大運動会」のために書き下ろされた1年1組の全体曲。"
      }
    ]
  },
  {
    id: "saki_kotone",
    memberKeys: ["saki", "kotone"],
    unitName: "花海咲季 ＆ 藤田ことね（本来3人曲ピックアップ）",
    membersDesc: "メンバーが揃っているため福岡での披露を期待してマーク。「冠菊」",
    icons: ["saki", "kotone"],
    songs: [
      {
        title: "冠菊",
        url: "https://youtu.be/E8G7BMd2a7g?si=F7pSExfx8kEu4xCW",
        embed: "https://www.youtube.com/embed/E8G7BMd2a7g?playsinline=1",
        spotifySearch: "冠菊",
        stars: 4,
        note: "作詞：大山恭子（Rebrast）／作曲：早川博隆・河原レオ（Rebrast）／編曲：河原レオ。本来は葛城リーリヤ・花海咲季・藤田ことねの3人曲。"
      }
    ]
  },
  {
    id: "temari_hiro",
    memberKeys: ["temari", "hiro"],
    unitName: "月村手毬 ＆ 篠澤広（本来3人曲ピックアップ）",
    membersDesc: "メンバーが揃っているため福岡での披露を期待してマーク。「仮装狂騒曲」",
    icons: ["temari", "hiro"],
    songs: [
      {
        title: "仮装狂騒曲",
        url: "https://youtu.be/8YNzp2vRS9I?si=Vj1-D4I-kL8Hls9g",
        embed: "https://www.youtube.com/embed/8YNzp2vRS9I?playsinline=1",
        spotifySearch: "仮装狂騒曲",
        stars: 4,
        note: "作詞：TOPHAMHAT-KYO（FAKE TYPE.）／作曲：FAKE TYPE.／編曲：DYES IWASAKI。本来は月村手毬・倉本千奈・篠澤広によるハロウィンテーマの3人曲。"
      }
    ]
  },
  {
    id: "tsubame_kanmuri",
    memberKeys: ["tsubame"],
    unitName: "雨夜 燕 ＆ 花海咲季 ＆ 藤田ことね（コラボ予想）",
    membersDesc: "「冠菊」のコラボレーション予想（雨夜燕、花海咲季、藤田ことね）",
    icons: ["tsubame", "saki", "kotone"],
    songs: [
      {
        title: "冠菊",
        url: "https://youtu.be/E8G7BMd2a7g?si=F7pSExfx8kEu4xCW",
        embed: "https://www.youtube.com/embed/E8G7BMd2a7g?playsinline=1",
        spotifySearch: "冠菊",
        stars: 4,
        note: "作詞：大山恭子（Rebrast）／作曲：早川博隆・河原レオ（Rebrast）。燕を加えた三者共演があれば、という予想枠でメモ。"
      }
    ]
  },
  {
    id: "tsubame_kasou",
    memberKeys: ["tsubame"],
    unitName: "雨夜 燕 ＆ 月村手毬 ＆ 篠澤広（コラボ予想）",
    membersDesc: "「仮装狂騒曲」のコラボレーション予想（雨夜燕、月村手毬、篠澤広）",
    icons: ["tsubame", "temari", "hiro"],
    songs: [
      {
        title: "仮装狂騒曲",
        url: "https://youtu.be/8YNzp2vRS9I?si=Vj1-D4I-kL8Hls9g",
        embed: "https://www.youtube.com/embed/8YNzp2vRS9I?playsinline=1",
        spotifySearch: "仮装狂騒曲",
        stars: 4,
        note: "作詞：TOPHAMHAT-KYO（FAKE TYPE.）／作曲：FAKE TYPE.。ハロウィンテーマのユニット曲、燕バージョンでの披露を期待してメモ。"
      }
    ]
  }
];

const idolImgMap = {
  saki: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_saki.jpg",
  temari: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_temari.jpg",
  kotone: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_kotone.jpg",
  hiro: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_hiro.jpg",
  tsubame: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/btn_tsubame.jpg"
};

const idolLargeImgMap = {
  saki: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/idol_saki.png",
  temari: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/idol_temari.png?ver001",
  kotone: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/idol_kotone.png",
  hiro: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/idol_hiro.png",
  tsubame: "https://shop.asobistore.jp/simages/feature/gkmas_livetourshirube_fukuoka/img/idol/idol_tsubame.png"
};

const allIdolData = {
  saki: {
    shortName: "咲季",
    nameJa: "花海 咲季",
    largeImg: idolLargeImgMap.saki,
    color: "#ff3b5c",
    profile: {
      cv: "長月あおい", age: "16歳", birthday: "4月2日（おひつじ座）", blood: "A型", height: "152cm／45kg",
      bwh: "84 / 55 / 80", hand: "左", origin: "愛知県", hobby: "勝負ごと全般", skill: "運動全般、家事全般、マッサージ"
    },
    desc: "入学試験首席の新入生。勝ち気で負けず嫌いな元アスリート気質を分析。幼少期からの高い学習能力と「神童」としてのポテンシャルを確認。妹の佑芽とのライバル関係も含め、ステージへの原動力に注目している。",
    hif: {
      summary: "【H.I.F編 考察メモ】初星学園の頂点やライバルたちとの激闘を振り返る。負けず嫌いなソウルが前面に出ており、圧倒的な成長をステージ上でどう昇華させるか要分析。",
      pvTitle: "【学マス】花海 咲季「H.I.F編」シナリオ告知PV",
      pvUrl: "https://youtu.be/rRm5QktaeaY",
      pvEmbed: "https://www.youtube.com/embed/rRm5QktaeaY?playsinline=1",
      mvTitle: "4K HDR「ガラクタロード」(花海咲季 フェスSSR) MV分析",
      mvUrl: "https://youtu.be/xJrsXTOMJHA?si=IEu4xknyORt3MHjE",
      mvEmbed: "https://www.youtube.com/embed/xJrsXTOMJHA?playsinline=1",
      gallery: [
        "https://anihonetwallpaper.com/image/2026/07/202600923-Gakuen_idolmaster-HanamiSaki.jpg",
        "https://anihonetwallpaper.com/image/2026/07/202600924-Gakuen_idolmaster-HanamiSaki.jpg"
      ]
    },
    songs: [
      { title: "Fighting My Way", stars: 5, embed: "https://www.youtube.com/embed/T1GK55fsIhw?playsinline=1", url: "https://youtu.be/T1GK55fsIhw", note: "作詞HIROMI／作曲Giga。1stソロ曲で、負けず嫌いな咲季の“外面”の強さを前面に押し出したナンバー。" },
      { title: "Boom Boom Pow", stars: 2, embed: "https://www.youtube.com/embed/MxUaUmZHKIo?playsinline=1", url: "https://youtu.be/MxUaUmZHKIo", note: "作詞・作曲KENTZ／ERECA。JO1やINIなど数多のヒット曲を手掛けるコンビによる2ndソロ曲。" },
      { title: "EGO", stars: 3, embed: "https://www.youtube.com/embed/-6ukHEaeBzU?playsinline=1", url: "https://youtu.be/I-6ukHEaeBzU", note: "咲季のソロ曲群の中でもエモーショナルな一面を強調した楽曲としてメモ。" },
      { title: "Wildest Flower", stars: 4, embed: "https://www.youtube.com/embed/iiiLtE4w2pE?playsinline=1", url: "https://youtu.be/iiiLtE4w2pE", note: "作詞HIROMI／作曲Giga。STEP3実装のEDMナンバーで、今回は咲季の“内面”に焦点を当てた構成。" },
      { title: "Try it now", stars: 2, embed: "https://www.youtube.com/embed/mm_Pq1uvzjc?playsinline=1", url: "https://youtu.be/mm_Pq1uvzjc", note: "作詞・作曲・編曲Kijibato。誕生日記念シングルで、K-POP色にEDM/Hi-Tech Fullon調のドロップを組み合わせた一曲。" }
    ],
    quizzes: [
      {
        q: "STEP4冒頭（28話）の回想で、既に咲季の限界を超えるものだったと語られる、彼女が突破していた壁は？",
        opts: ["VisuaL master", "トップアイドル", "一番星", "プリマステラ"],
        ans: 0,
        title: "分析記録：A. VisuaL master",
        exp: "STEP4冒頭の回想（24～27話の振り返り）にて、咲季がすでに\"VisuaL master\"を突破していたことが、既に彼女の限界を超えるものだったと語られる。"
      },
      {
        q: "星南が花海佑芽に敗れたことで学園No.2の座を失った雨夜燕。彼女に次の立ち位置として示されたのは？",
        opts: ["一番星", "星屑", "トップアイドル", "副会長代理"],
        ans: 1,
        title: "分析記録：B. 星屑",
        exp: "星南が佑芽に敗れたことでNo.2の座を失った燕に対し、新たな立ち位置として「星屑」が示された。"
      },
      {
        q: "咲季と燕の交渉バトルの末、2人が協力関係を結ぶ決め手となった考えは？",
        opts: ["利害が一致したから", "本戦前に本気でやり合えるライバルになれるから", "プロデューサー同士が知り合いだったから", "契約上の都合"],
        ans: 1,
        title: "分析記録：B. 本戦前に本気でやり合えるライバルになれるから",
        exp: "「本戦前に本気でやり合えるライバルになれる」という一点が咲季と燕の交渉のクリティカルとなり、無事協力関係を結ぶこととなった。"
      },
      {
        q: "STEP4実装にあわせて展開され、SNSでも話題になったキャッチコピーは？",
        opts: ["無敵の花海咲季に勝つ", "最強の花海咲季を超えろ", "伝説の花海咲季に挑む", "完璧な花海咲季を追い越せ"],
        ans: 0,
        title: "分析記録：A. 無敵の花海咲季に勝つ",
        exp: "STEP4実装にあわせて「無敵の花海咲季に勝つ」というキャッチコピーが展開され、ファンの間で拡散・話題となった。"
      },
      {
        q: "STEP4にて、冬のHIF優勝候補として名前が挙がった2人は？",
        opts: ["花海佑芽と十王星南", "月村手毬と秦谷美鈴", "藤田ことねと篠澤広", "有村麻央と紫雲清夏"],
        ans: 0,
        title: "分析記録：A. 花海佑芽と十王星南",
        exp: "現「一番星」の花海佑芽と、\"トップアイドル\"と呼ばれるようになった十王星南が、冬のH.I.F優勝候補として名前が挙がっている。"
      }
    ]
  },
  temari: {
    shortName: "手毬",
    nameJa: "月村 手毬",
    largeImg: idolLargeImgMap.temari,
    color: "#2f6fed",
    profile: {
      cv: "小鹿なお", age: "15歳", birthday: "6月3日（ふたご座）", blood: "AB型", height: "162cm／51kg",
      bwh: "82 / 58 / 86", hand: "右", origin: "京都府", hobby: "美味しいものを食べること（封印中）", skill: "歌"
    },
    desc: "中等部ナンバーワンアイドルだった元エリート。クールでストイックな皮肉屋の裏に隠された、甘えん坊でトラブルメーカーな一面を把握。ギャップを意識したプロデュースが必要。",
    hif: {
      summary: "【H.I.F編 考察メモ】月村手毬のH.I.F編シナリオ告知PVおよび「ガラクタロード」のMVデータを検証・記録。",
      pvTitle: "【学マス】月村 手毬「H.I.F編」シナリオ告知PV【アイドルマスター】",
      pvUrl: "https://youtu.be/cxYNPLvC53U?si=2hFrMHYvcLA1CU7h",
      pvEmbed: "https://www.youtube.com/embed/cxYNPLvC53U?playsinline=1",
      mvTitle: "4K HDR“ガラクタロード”(月村手毬 フェスSSR) MV分析",
      mvUrl: "https://youtu.be/Z9-eiFUM1tY?si=1hlpLVh6mrF4JY52",
      mvEmbed: "https://www.youtube.com/embed/Z9-eiFUM1tY?playsinline=1",
      gallery: [
        "https://anihonetwallpaper.com/image/2026/05/202600652-Gakuen_idolmaster-TsukimuraTemari.jpg",
        "https://anihonetwallpaper.com/image/2026/05/202600653-Gakuen_idolmaster-TsukimuraTemari.jpg"
      ]
    },
    songs: [
      { title: "Luna say maybe", stars: 5, embed: "https://www.youtube.com/embed/Sq5Dj0U06vQ?playsinline=1", url: "https://youtu.be/Sq5Dj0U06vQ?si=q9m5vqYdfqY8rbHX", note: "作詞・作曲：美波。1stソロ曲。手毬の“じれったい”本音が滲むミディアムナンバーとして記録。" },
      { title: "アイヴイ", stars: 4, embed: "https://www.youtube.com/embed/heLDPvSfJUE?playsinline=1", url: "https://youtu.be/heLDPvSfJUE?si=r8pfgzkNkdJyEAi3", note: "作詞・作曲・編曲：ツミキ。2ndソロ曲で、シニカルな皮肉屋の一面が色濃く出た一曲。" },
      { title: "叶えたい、ことばかり", stars: 4, embed: "https://www.youtube.com/embed/rIp3rYd4BzE?playsinline=1", url: "https://youtu.be/rIp3rYd4BzE?si=Dk107601y25AHpc4", note: "作詞・作曲・編曲：田中透真（Dream Monster）。素直になれない本心を綴ったナンバー。" },
      { title: "一体いつから", stars: 5, embed: "https://www.youtube.com/embed/PE_iyDsY5xM?playsinline=1", url: "https://youtu.be/PE_iyDsY5xM?si=VqmmcLaq7zuKK_Xy", note: "作詞・作曲：大橋ちっぽけ／編曲：岩崎隆一。手毬と美鈴の関係性を思わせる楽曲としてマーク。" },
      { title: "Unhappy Light", stars: 3, embed: "https://www.youtube.com/embed/QYgxhkq7Xos?playsinline=1", url: "https://youtu.be/QYgxhkq7Xos?si=OrYhnZO4De9q7xRo", note: "作詞・作曲・編曲：Aira（Dream Monster）。2nd「アイヴイ」のカップリング曲。ライブでサプライズ披露された実績あり。" }
    ],
    quizzes: [
      {
        q: "STEP4にて、特訓を終えた手毬が合流した相手は誰？",
        opts: ["秦谷美鈴", "十王星南", "花海咲季", "藤田ことね"],
        ans: 0,
        title: "分析記録：A. 秦谷美鈴",
        exp: "特訓を終えた手毬は秦谷美鈴と合流し、HIFに向けて動き出す。"
      },
      {
        q: "手毬と美鈴は星南と同じ形で「トップアイドルになる」ことを提案するが却下される。その根底にあった考え方は？",
        opts: ["まだ実力不足だから", "「一番星」は星南から直接奪い取ってこそ意味があるから", "プロデューサーが反対したから", "準備期間が足りないから"],
        ans: 1,
        title: "分析記録：B. 「一番星」は星南から直接奪い取ってこそ意味があるから",
        exp: "一番星の座は本人の手で直接奪い取るべきという考えに基づき、提案は却下された。"
      },
      {
        q: "却下の代わりに、手毬と美鈴が対決を選んだ相手は？",
        opts: ["中等部時代の後輩", "かつて十王星南のライバルで、現在は100プロ所属としてメジャーデビューしている愁佳", "初星学園の同級生", "海外の招待アイドル"],
        ans: 1,
        title: "分析記録：B. かつて星南のライバルで、100プロ所属としてメジャーデビューした愁佳",
        exp: "夏のHIFで星南に敗れた後、100プロからメジャーデビューし、星南よりも遥か高みに至っていた愁佳（しゅうか）が対決相手に選ばれた。"
      },
      {
        q: "愁佳との対決の結果は？",
        opts: ["手毬たちの圧勝だった", "愁佳側から見ても辛勝、手毬たち側から見れば完敗と言える内容だった", "引き分けに終わった", "対決は中止になった"],
        ans: 1,
        title: "分析記録：B. 愁佳側から見ても辛勝、手毬たち側から見れば完敗",
        exp: "愁佳側から見ても辛勝だったが、手毬たち側からすれば完敗。トップアイドルへの道はまだ遠いと感じさせる結果だった。"
      },
      {
        q: "対決の後、手毬と美鈴の絆を改めて確かめることになったのは、どんな事実の告白がきっかけだったでしょう？",
        opts: ["SyngUp!結成時の裏話", "中学入学当初、悔しくて泣く手毬をなだめていた美鈴も、実は隠れて泣いていたという事実", "初めて出会った日の記憶違い", "卒業式で交わした約束"],
        ans: 1,
        title: "分析記録：B. 美鈴も隠れて泣いていたという事実",
        exp: "中学入学当初、悔しがる手毬をなだめていた美鈴もまた、実は隠れて涙を流していたことが明かされ、2人の絆が改めて確かめられた。"
      }
    ]
  },
  kotone: {
    shortName: "ことね",
    nameJa: "藤田 ことね",
    color: "#ffc700",
    profile: {
      cv: "飯田ヒカル", age: "15歳", birthday: "4月29日（おうし座）", blood: "O型", height: "156cm／40kg",
      bwh: "75 / 55 / 75", hand: "右", origin: "埼玉県", hobby: "お金を稼ぐこと", skill: "ダンス、人の顔と名前を覚えること"
    },
    desc: "「お金を稼げるアイドル」を目指す合理主義な一面を分析。人生一発逆転の手段としての動機を持ちつつも、たしかなダンススキルと記憶力を持つ優秀なリソースとして把握。",
    hif: {
      summary: "【H.I.F編 考察メモ】H.I.F編はまだプロデュースが途中のため、代表曲「世界一可愛い私」に加えて「自己肯定感爆上げ↑↑しゅきしゅきソング」の動画をピックアップして進行中。",
      pvTitle: "初星学園 「世界一可愛い私」Official Music Video",
      pvUrl: "https://youtu.be/cHaEJgn4HYc?si=eCvuq6V6kkzMlGn1",
      pvEmbed: "https://www.youtube.com/embed/cHaEJgn4HYc?playsinline=1",
      mvTitle: "「自己肯定感爆上げ↑↑しゅきしゅきソング」ピックアップ動画",
      mvUrl: "https://youtu.be/WCDLyXJgbIo?si=wGS9_8W0Vipc2Hid",
      mvEmbed: "https://www.youtube.com/embed/WCDLyXJgbIo?playsinline=1",
      gallery: []
    },
    songs: [
      { title: "世界一可愛い私", stars: 5, embed: "https://www.youtube.com/embed/cHaEJgn4HYc?playsinline=1", url: "https://youtu.be/cHaEJgn4HYc?si=eCvuq6V6kkzMlGn1", note: "作詞・作曲・編曲：HoneyWorks。学マス楽曲の中で最も早い時期に録音された記念すべき1stソロ曲。" },
      { title: "Yellow Big Bang！", stars: 4, embed: "https://www.youtube.com/embed/xjqsnpsFQE4?si=n0p8x_t_tnymFSvO", url: "https://youtu.be/xjqsnpsFQE4?si=n0p8x_t_tnymFSvO", note: "作詞：やぎぬまかな／作曲・編曲：瀬尾祥太郎（MONACA）。2ndソロ曲、爆発的な多幸感が魅力。" },
      { title: "The Cute!!!", stars: 4, embed: "https://www.youtube.com/embed/nSo5Eqarg6M?si=QSYW2nmYenhL-hsr", url: "https://youtu.be/nSo5Eqarg6M?si=QSYW2nmYenhL-hsr", note: "タイトル通り“可愛さ”を全面に出したポップナンバーとして記録。" },
      { title: "自己肯定感爆上げ↑↑しゅきしゅきソング", stars: 5, embed: "https://www.youtube.com/embed/WCDLyXJgbIo?si=wGS9_8W0Vipc2Hid", url: "https://youtu.be/WCDLyXJgbIo?si=wGS9_8W0Vipc2Hid", note: "作詞・作曲・編曲：ヒゲドライバー。タイトル通りの前向きさが特徴のアップテンポ曲。" },
      { title: "ふわふわ", stars: 3, embed: "https://www.youtube.com/embed/yS-fsWrARw8?si=kFgTg34XcMiD298Q", url: "https://youtu.be/yS-fsWrARw8?si=kFgTg34XcMiD298Q", note: "作詞：品川樹／作曲：加藤弘也／編曲：須藤幽玄・加藤弘也。ライブでサプライズ披露された柔らかな一曲。" }
    ],
    quizzes: [
      {
        q: "花海姉（咲季）が相手の予備動作の癖を読むために練習していたものは？",
        opts: ["じゃんけん", "トランプ", "将棋", "あっち向いてホイ"],
        ans: 0,
        title: "分析記録：A. じゃんけん",
        exp: "「私じゃんけん練習したから、相手の予備動作をみて出す手を見切れる」と語る咲季が、じゃんけんでことねを打ち負かす場面が描かれた。"
      },
      {
        q: "ことねが古参ファンを公言し、心から慕っているトップアイドルは誰？",
        opts: ["十王星南", "月村手毬", "花海咲季", "篠澤広"],
        ans: 0,
        title: "分析記録：A. 十王星南",
        exp: "ことねは十王星南の古参ファンであり、星南がトップアイドルになったことを喜ぶ一方、H.I.Fでは自身が挑む相手として認識をすり合わせていく。"
      },
      {
        q: "ことねがアイドルを目指した根本的な動機は？",
        opts: ["有名になりたい", "お金を稼ぎたい", "星南に勝ちたい", "咲季に憧れている"],
        ans: 1,
        title: "分析記録：B. お金を稼ぎたい",
        exp: "一貫している「お金を稼ぐ」という動機がことねのモチベーションの源になっている。"
      },
      {
        q: "STEP3で、学Pの支えを得たことねがついに成し遂げたことは？",
        opts: ["全国模試で1位を取ること", "藤田家が抱えていた借金の全額返済", "生徒会役員への就任", "海外留学の実現"],
        ans: 1,
        title: "分析記録：B. 藤田家が抱えていた借金の全額返済",
        exp: "学費のために借金を重ねていた藤田家だったが、学Pの支えを受けたことねはついに借金の全額返済を成し遂げた。"
      },
      {
        q: "初星コミュにて、ことねが花海咲季・月村手毬とともに結成するユニットの名前は？",
        opts: ["Begrazia", "Re;IRIS", "ゆめぱしー", "RippleSign"],
        ans: 1,
        title: "分析記録：B. Re;IRIS",
        exp: "初星コミュにおいて、花海咲季・月村手毬・藤田ことねの3名でユニット「Re;IRIS」が結成される。"
      }
    ]
  },
  hiro: {
    shortName: "広",
    nameJa: "篠澤 広",
    color: "#22c3f5",
    profile: {
      cv: "川村玲奈", age: "15歳", birthday: "12月21日（いて座）", blood: "AB型", height: "159cm／41kg",
      bwh: "72 / 54 / 76", hand: "左", origin: "秋田県", hobby: "苦手分野に挑戦すること, 観葉植物を育てること", skill: "学業全般、物理、数学、パズル"
    },
    desc: "ミステリアスな天才少女。退屈な日常を嫌い、あえて苦手な分野に挑むためにアイドル活動を選んだ変人・秀才枠として分析。高い論理的思考力がパフォーマンスにどう影響するか注目。",
    hif: {
      summary: "【H.I.F編 考察メモ】篠澤広のH.I.F編シナリオ告知PVおよびMVデータを整理・検証。",
      pvTitle: "【学マス】篠澤広「H.I.F編」シナリオ告知PV【アイドルマスター】",
      pvUrl: "https://youtu.be/i7kBYR-eaiw?si=UbDyt3YPrsQX5U74",
      pvEmbed: "https://www.youtube.com/embed/i7kBYR-eaiw?playsinline=1",
      mvTitle: "4K HDR“ガラクタロード”(篠澤広フェスSSR) MV分析",
      mvUrl: "https://youtu.be/D8UJjnGzFV0?si=7k45JFJLKVuXVl5X",
      mvEmbed: "https://www.youtube.com/embed/D8UJjnGzFV0?playsinline=1",
      gallery: [
        "https://anihonetwallpaper.com/image/2026/05/202600672-Gakuen_idolmaster-ShinosawaHiro.jpg",
        "https://anihonetwallpaper.com/image/2026/05/202600673-Gakuen_idolmaster-ShinosawaHiro.jpg"
      ]
    },
    songs: [
      { title: "光景", stars: 5, embed: "https://www.youtube.com/embed/VJk2etK8I1w?playsinline=1", url: "https://youtu.be/VJk2etK8I1w?si=xHfMpQIxrxPjr8wo", note: "作詞・作曲・編曲：長谷川白紙。管弦アレンジにブラジル音楽の巨匠Arthur Verocaiが参加、ボサノヴァ/サンバ調で仕上げた1stソロ曲。" },
      { title: "コントラスト", stars: 4, embed: "https://www.youtube.com/embed/X7egVXrwKpI?playsinline=1", url: "https://youtu.be/X7egVXrwKpI?si=q7uJNzP_f-tJzml4", note: "作詞・作曲：佐々木恵梨／編曲：中村ヒロ。“オモシロイ／ツマラナイ”という広の視点を映すナンバー。" },
      { title: "メクルメ", stars: 4, embed: "https://www.youtube.com/embed/DLkNQgh4Ons?playsinline=1", url: "https://youtu.be/DLkNQgh4Ons?si=cG1oUJhebKCRBtgP", note: "広の観察眼と論理的思考を思わせる、静かな熱を秘めたナンバーとして記録。" },
      { title: "サンフェーデッド", stars: 5, embed: "https://www.youtube.com/embed/XLwmEuM0dIw?playsinline=1", url: "https://youtu.be/XLwmEuM0dIw?si=oYQpSjxSZ7UBhs0t", note: "作詞・作曲・編曲：長谷川白紙。3rdソロ曲で、シューゲイザー／オルタナ調の2000年代回帰サウンド。色褪せた過去すら肯定する一曲。" },
      { title: "コンテンポラリのダンス", stars: 3, embed: "https://www.youtube.com/embed/82SGsHkhySg?playsinline=1", url: "https://youtu.be/82SGsHkhySg?si=_lZjlWQBz0I_XqAj", note: "頭で理解することと言葉で伝えることの間を描いたような一曲としてメモ。" }
    ],
    quizzes: [
      {
        q: "広がSTEP4以前に積み重ねてきた「奇跡」に含まれないものは？",
        opts: ["NIAでの優勝", "owl先輩の突発ライブ参戦", "千奈の新曲お披露目ライブ", "星南との合同ライブ"],
        ans: 3,
        title: "分析記録：D. 星南との合同ライブ",
        exp: "これまでの実績（NIA優勝、owl先輩ライブ参戦、千奈の新曲ライブ）を整理し、含まれないものを特定。"
      },
      {
        q: "広STEP4の展開として描かれるのはどのようなものでしょう？",
        opts: ["余裕を持って勝利する", "窮地に追い込まれながら最大の奇跡を起こす", "早々に敗退する", "出場を辞退する"],
        ans: 1,
        title: "分析記録：B. 窮地に追い込まれながら最大の奇跡を起こす",
        exp: "これまでの奇跡の積み重ねと、それによって生まれた莫大な期待を背負い、圧倒的なピンチの中で最大の奇跡を起こしていく展開が描かれる。"
      },
      {
        q: "篠澤広のSTEP1コミュにて、「アイドルになること」自体は広にとって何だと語られているでしょう？",
        opts: ["生涯をかけた夢", "趣味", "実験の一環", "家族への義務"],
        ans: 1,
        title: "分析記録：B. 趣味",
        exp: "既に「アイドルを目指すこと」という夢を叶えている広にとって、「アイドルになること」自体は「趣味」だと語られる。プロデューサーはそれに対し「趣味は夢に劣るものではない」と応える。"
      },
      {
        q: "広がアイドルを目指した理由として、STEP1第1話で語っている言葉は？",
        opts: ["いちばんわたしに向いてなさそうだから、かな", "かわいくなりたいから", "お金のため", "仲間が欲しいから"],
        ans: 0,
        title: "分析記録：A. いちばんわたしに向いてなさそうだから、かな",
        exp: "アイドルコミュSTEP1第1話にて、広は自らアイドルを目指した理由を「いちばんわたしに向いてなさそうだから、かな」と語っている。"
      },
      {
        q: "広は入学試験の実技で学園史上初の0点を記録し、本来なら不合格だったにもかかわらず入学を許可された。その経緯は？",
        opts: ["学園長との面接を経て「見込みあり」と判断されたから", "筆記試験の点数だけで合否が決まったから", "推薦入学だったから", "特待生枠だったから"],
        ans: 0,
        title: "分析記録：A. 学園長との面接を経て「見込みあり」と判断されたから",
        exp: "筆記試験ではトップの成績を収めた広だが、実技試験は学園史上初の0点。本来なら不合格のはずだったが、学園長との面接を経て「見込みあり」と特例的に入学が許可された。"
      }
    ]
  },
  tsubame: {
    shortName: "燕",
    nameJa: "雨夜 燕",
    color: "#a855f7",
    profile: {
      cv: "天音ゆかり", age: "17歳", birthday: "5月20日（おうし座）", blood: "A型", height: "169cm／51kg",
      bwh: "80 / 55 / 82", hand: "右", origin: "東京都", hobby: "書道、歴史（日本史）、読書", skill: "秘書技能全般、数学、書道"
    },
    desc: "初星学園生徒会副会長にして学園No.2アイドル。高いプライドと厳格なルールの裏にある、プロフェッショナルな責任感を分析。隙のない実力派としてマーク。",
    hif: {
      summary: "【H.I.F編 考察メモ】H.I.F編はまだプロデュースが途中のため、新曲「クライアイ」の動画をピックアップして今後の展開を考察中。",
      mvTitle: "雨夜 燕「クライアイ」ピックアップ映像",
      mvUrl: "https://youtu.be/Ik1VyCRlAts?si=2HhjCFrH3ig7YEGl",
      mvEmbed: "https://www.youtube.com/embed/Ik1VyCRlAts?playsinline=1",
      gallery: []
    },
    songs: [
      { title: "理論武装して", stars: 5, embed: "https://www.youtube.com/embed/0ZWUdwVQOJA?si=Wouc7T4VrnsEbok3", url: "https://youtu.be/0ZWUdwVQOJA?si=Wouc7T4VrnsEbok3", note: "作詞：松隈ケンタ・GBBあやか／作曲：松隈ケンタ／編曲：SCRAMBLES。1stソロ曲で、燕の強さと隙のなさを力強く表現。" },
      { title: "三分半の創世", stars: 4, embed: "https://www.youtube.com/embed/0PWSrVT3wi8?si=w63rBZyF57sNtama", url: "https://youtu.be/0PWSrVT3wi8?si=w63rBZyF57sNtama", note: "作詞・作曲・編曲：Shuntaro。2ndソロ曲で、H.I.F選抜試験にて初披露された一曲。" },
      { title: "MY STAGE", stars: 4, embed: "https://www.youtube.com/embed/mR0qtqvRYWM?si=gTU8nHR6-FO9OSq1", url: "https://youtu.be/mR0qtqvRYWM?si=gTU8nHR6-FO9OSq1", note: "作詞・作曲：MOMONADY／編曲：YUKI FUNAKOSHI。誕生日記念シングルとして配信された一曲。" },
      { title: "クライアイ", stars: 5, embed: "https://www.youtube.com/embed/Ik1VyCRlAts?si=2HhjCFrH3ig7YEGl", url: "https://youtu.be/Ik1VyCRlAts?si=2HhjCFrH3ig7YEGl", note: "限界を超えて火を灯し合うような熱量の高いナンバー。燕の新たな一面が垣間見える楽曲としてマーク。" }
    ],
    quizzes: [
      {
        q: "HIFの選抜試験で、燕が阻んだ結果、本戦に進めなかったアイドルは誰？",
        opts: ["花海佑芽", "紫雲清夏", "十王星南", "姫崎莉波"],
        ans: 1,
        title: "分析記録：B. 紫雲清夏",
        exp: "HIF選抜試験にて、副会長・学園No.2である燕が立ちはだかったことで、清夏は本戦進出を阻まれた。"
      },
      {
        q: "燕が清夏を阻んだ選抜試験は、何が有利になる審査だった？",
        opts: ["ボーカル", "ビジュアル", "ダンス", "総合力"],
        ans: 2,
        title: "分析記録：C. ダンス",
        exp: "ダンス有利の審査であり、かつてバレリーナだった清夏にとっても痛手となる敗戦となった。"
      },
      {
        q: "燕が公言している、将来の目標は？",
        opts: ["生徒会長になること", "幼馴染の星南を超えて「一番星」になること", "学業で全国一位になること", "アイドルを辞めて秘書になること"],
        ans: 1,
        title: "分析記録：B. 幼馴染の星南を超えて「一番星」になること",
        exp: "燕は幼馴染の十王星南をライバル視しており、いずれ星南を超えて「一番星」になると公言している。"
      },
      {
        q: "燕が務めている、初星学園内での役職は？",
        opts: ["生徒会長", "生徒会副会長", "風紀委員長", "学級委員"],
        ans: 1,
        title: "分析記録：B. 生徒会副会長",
        exp: "燕は初星学園生徒会の副会長を務めている。"
      },
      {
        q: "実装直前配信にて、燕の実家・雨夜家はどんな家だと語られたでしょう？",
        opts: ["老舗旅館", "書道家のおうち", "貿易会社", "政治家一家"],
        ans: 1,
        title: "分析記録：B. 書道家のおうち",
        exp: "実装直前配信にて、雨夜家は「書道家のおうち」らしいと語られている。"
      }
    ]
  }
};

const idolOrder = ["saki", "temari", "kotone", "hiro", "tsubame"];
let currentIdolKey = "saki";
let userQuizAnswers = [];

function focusSelectedIdolCard(activeBtn, behavior = 'smooth') {
  if (!activeBtn || !window.matchMedia('(max-width: 980px)').matches) return;
  const row = activeBtn.closest('.idol-cast-row');
  if (!row) return;

  requestAnimationFrame(() => {
    const targetLeft = activeBtn.offsetLeft - (row.clientWidth - activeBtn.offsetWidth) / 2;
    row.scrollTo({
      left: Math.max(0, targetLeft),
      behavior
    });
  });
}

function switchIdol(key, options = {}) {
  const data = allIdolData[key];
  if (!data) return;
  currentIdolKey = key;

  if (typeof onIdolChatSwitch === 'function') onIdolChatSwitch(key);

  document.documentElement.style.setProperty('--idol', data.color);
  document.querySelectorAll('.idol-select-btn').forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  });
  const activeBtn = document.getElementById(`btn-${key}`);
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-pressed', 'true');
    focusSelectedIdolCard(activeBtn, options.instantFocus ? 'auto' : 'smooth');
  }

  document.getElementById('idol-name-ja').innerText = data.nameJa;
  const idolIndex = idolOrder.indexOf(key) + 1;
  const heroIndex = document.getElementById('idol-hero-index');
  const heroCv = document.getElementById('idol-hero-cv');
  const heroDesc = document.getElementById('idol-hero-desc');
  if (heroIndex) heroIndex.innerText = String(idolIndex).padStart(2, '0');
  if (heroCv) heroCv.innerText = `CV. ${data.profile.cv}`;
  if (heroDesc) heroDesc.innerText = data.desc;

  const largeImgEl = document.getElementById('idol-large-img');
  largeImgEl.style.opacity = 0;
  setTimeout(() => {
    largeImgEl.src = idolLargeImgMap[key];
    largeImgEl.style.opacity = 1;
  }, 150);

  const shortName = data.shortName || "アイドル";
  document.getElementById('tab-label-profile').innerText = `${shortName}を知る`;
  document.getElementById('tab-label-quiz').innerText = `${shortName}検定`;
  const heroSongCount = document.getElementById('hero-song-count');
  if (heroSongCount) heroSongCount.innerText = String(data.songs.length).padStart(2, '0');

  document.getElementById('profile-data').innerHTML = `
    <div class="profile-item"><span class="profile-label">キャスト</span><span class="profile-val">${data.profile.cv}</span></div>
    <div class="profile-item"><span class="profile-label">年齢</span><span class="profile-val">${data.profile.age}</span></div>
    <div class="profile-item"><span class="profile-label">誕生日</span><span class="profile-val">${data.profile.birthday}</span></div>
    <div class="profile-item"><span class="profile-label">血液型</span><span class="profile-val">${data.profile.blood}</span></div>
    <div class="profile-item"><span class="profile-label">身長/体重</span><span class="profile-val">${data.profile.height}</span></div>
    <div class="profile-item"><span class="profile-label">3サイズ</span><span class="profile-val">${data.profile.bwh}</span></div>
    <div class="profile-item"><span class="profile-label">利き手</span><span class="profile-val">${data.profile.hand}</span></div>
    <div class="profile-item"><span class="profile-label">出身地</span><span class="profile-val">${data.profile.origin}</span></div>
    <div class="profile-item"><span class="profile-label">趣味</span><span class="profile-val">${data.profile.hobby}</span></div>
    <div class="profile-item"><span class="profile-label">特技</span><span class="profile-val">${data.profile.skill}</span></div>
  `;
  document.getElementById('profile-desc').innerText = data.desc;

  const h = data.hif;
  let galleryHtml = (h.gallery && h.gallery.length > 0) ? `
    <p class="section-label" style="margin-top:20px;"><span class="dot"></span>ビジュアル資料（タップで拡大）</p>
    <div class="card-gallery">
      ${h.gallery.map(img => `
        <div class="card-img-wrapper" onclick="openModal('${img}')">
          <img src="${img}" alt="イラスト">
          <div class="card-img-caption">タップで拡大</div>
        </div>
      `).join('')}
    </div>
  ` : '';

  document.getElementById('hif-content-area').innerHTML = `
    <div class="content-heading">
      <span class="content-kicker">02</span>
      <h2>H.I.F映像・ストーリー</h2>
      <p>H.I.F編の関連映像とメモ。</p>
    </div>
    <div class="hif-summary-box">${h.summary}</div>
    <div class="media-grid">
      ${h.pvEmbed ? `
        <article class="media-card">
          <p class="section-label"><span class="dot"></span>STORY PV / OFFICIAL ARCHIVE</p>
          <a href="${h.pvUrl}" target="_blank" class="video-link media-title">${h.pvTitle} ↗</a>
          <div class="video-container"><iframe src="${h.pvEmbed}" title="PV" loading="lazy" allowfullscreen></iframe></div>
        </article>
      ` : ''}
      ${h.mvEmbed ? `
        <article class="media-card">
          <p class="section-label"><span class="dot"></span>SOLO MV / PERFORMANCE ARCHIVE</p>
          <a href="${h.mvUrl}" target="_blank" class="video-link media-title">${h.mvTitle} ↗</a>
          <div class="video-container"><iframe src="${h.mvEmbed}" title="MV" loading="lazy" allowfullscreen></iframe></div>
        </article>
      ` : ''}
    </div>
    ${galleryHtml}
  `;

  document.getElementById('song-list-area').innerHTML = `<div class="song-grid">${data.songs.map((song, songIndex) => {
    let starsHtml = '';
    for (let i = 0; i < 5; i++) {
      starsHtml += i < song.stars ? '<span class="active">★</span>' : '<span class="inactive">★</span>';
    }
    const spotifyQuery = encodeURIComponent(`${song.title} ${data.nameJa}`);

    return `
      <div class="song-item">
        <div class="song-kicker mono">SOLO TRACK ${String(songIndex + 1).padStart(2, '0')}</div>
        <div class="song-header">
          <a href="${song.url}" target="_blank" class="video-link song-title">${song.title} ↗</a>
          <div class="expectation-badge">
            <span class="expectation-label">SETLIST PRIORITY</span>
            <div class="star-rating">${starsHtml}</div>
          </div>
        </div>
        ${song.embed ? `<div class="video-container"><iframe src="${song.embed}" loading="lazy" allowfullscreen></iframe></div>` : ''}
        ${song.note ? `<div class="song-note">${song.note}</div>` : ''}
        <a href="https://open.spotify.com/search/${spotifyQuery}" target="_blank" class="spotify-btn">
          <svg class="spotify-icon" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141 C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.72 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
          <span>Spotifyで確認する</span>
        </a>
      </div>
    `;
  }).join('')}</div>`;

  const filteredCollabs = allCollabSongs.filter(collab => collab.memberKeys.includes(key));
  const collabArea = document.getElementById('collab-list-area');
  const heroUnitCount = document.getElementById('hero-unit-count');
  if (heroUnitCount) heroUnitCount.innerText = String(filteredCollabs.length).padStart(2, '0');

  if (filteredCollabs.length === 0) {
    collabArea.innerHTML = `<p class="empty-note">※現在記録されている該当アイドルのユニット・共演データはありません。</p>`;
  } else {
    collabArea.innerHTML = `<div class="collab-grid">${filteredCollabs.map((collab, collabIndex) => {
      const iconsHtml = collab.icons.map(memberKey => `
        <div class="collab-avatar"><img src="${idolImgMap[memberKey]}" alt="メンバー"></div>
      `).join('');

      const songsHtml = collab.songs.map((song, songIndex) => {
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
          starsHtml += i < song.stars ? '<span class="active">★</span>' : '<span class="inactive">★</span>';
        }
        return `
          <div style="margin-bottom:16px;">
            <div class="song-header">
              <a href="${song.url}" target="_blank" class="video-link song-title">${song.title} ↗</a>
              <div class="expectation-badge">
                <span class="expectation-label">SETLIST PRIORITY</span>
                <div class="star-rating">${starsHtml}</div>
              </div>
            </div>
            ${song.embed ? `<div class="video-container"><iframe src="${song.embed}" loading="lazy" allowfullscreen></iframe></div>` : ''}
            ${song.note ? `<div class="song-note">${song.note}</div>` : ''}
            <a href="https://open.spotify.com/search/${encodeURIComponent(song.spotifySearch)}" target="_blank" class="spotify-btn">
              <svg class="spotify-icon" viewBox="0 0 24 24"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141 C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.72 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/></svg>
              <span>Spotifyで確認する</span>
            </a>
          </div>
        `;
      }).join('');

      return `
        <div class="song-item collab-item">
          <div class="song-kicker mono">UNIT FILE ${String(collabIndex + 1).padStart(2, '0')}</div>
          <div class="collab-header-box">
            <div class="collab-icons">${iconsHtml}</div>
            <div class="collab-info-text">
              <div class="collab-unit-name">${collab.unitName}</div>
              <div class="collab-members-desc">${collab.membersDesc}</div>
            </div>
          </div>
          ${songsHtml}
        </div>
      `;
    }).join('')}</div>`;
  }

  renderQuiz(data);
}

function renderQuiz(data) {
  document.getElementById('quiz-title').innerText = `${data.shortName}のストーリー検定`;
  const container = document.getElementById('quiz-container');
  document.getElementById('quiz-result').style.display = 'none';

  if (!data.quizzes || data.quizzes.length === 0) {
    container.innerHTML = `<p class="empty-note">※${data.shortName}のリサーチデータは準備中です。</p>`;
    return;
  }

  userQuizAnswers = new Array(data.quizzes.length).fill(null);
  container.innerHTML = data.quizzes.map((q, idx) => `
    <div class="quiz-card" data-quiz="${idx}">
      <div class="quiz-num">CHECK POINT 0${idx + 1}</div>
      <div class="quiz-question">${q.q}</div>
      <div class="quiz-options">
        ${q.opts.map((opt, oIdx) => `
          <button class="quiz-btn" onclick="checkAnswer(${idx}, ${oIdx})">${String.fromCharCode(65 + oIdx)}. ${opt}</button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="feedback-${idx}"></div>
    </div>
  `).join('');
}

function checkAnswer(qIdx, optIdx) {
  if (userQuizAnswers[qIdx] !== null) return;
  userQuizAnswers[qIdx] = optIdx;

  const qData = allIdolData[currentIdolKey].quizzes[qIdx];
  const card = document.querySelector(`.quiz-card[data-quiz="${qIdx}"]`);
  const buttons = card.querySelectorAll('.quiz-btn');
  const feedback = document.getElementById(`feedback-${qIdx}`);

  buttons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === qData.ans) {
      btn.classList.add('correct');
    } else if (idx === optIdx) {
      btn.classList.add('incorrect');
    }
  });

  feedback.style.display = 'block';
  feedback.innerHTML = `
    <div style="font-weight:700; color:var(--text-hi); margin-bottom:5px;">${qData.title}</div>
    <div>${qData.exp}</div>
  `;

  if (!userQuizAnswers.includes(null)) {
    showQuizResult();
  }
}

function showQuizResult() {
  const quizzes = allIdolData[currentIdolKey].quizzes;
  let score = 0;
  userQuizAnswers.forEach((ans, idx) => {
    if (ans === quizzes[idx].ans) score++;
  });

  const resultBox = document.getElementById('quiz-result');
  const rankText = document.getElementById('quiz-rank-text');
  const comment = document.getElementById('quiz-comment');

  resultBox.style.display = 'block';
  rankText.innerText = `${score} / ${quizzes.length} 正解`;
  comment.innerText = score === quizzes.length ? "完璧な分析メモだ。担当アイドルの軌跡がしっかり頭に入っている。" : "解説を見直し、プロデューサーとしての解像度をさらに高めよう。";
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetQuiz() {
  renderQuiz(allIdolData[currentIdolKey]);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));

  document.getElementById(`tab-${tabName}`).classList.add('active');

  const map = { 'profile': 0, 'hif': 1, 'music': 2, 'collab': 3, 'quiz': 4 };
  const targetIdx = map[tabName];
  if (targetIdx !== undefined) {
    document.querySelectorAll('.tab-btn')[targetIdx].classList.add('active');
  }
  // Only phones/tablets need the tab bar pulled under the fixed header.
  // Desktop keeps the user's current scroll position when switching content.
  if (window.matchMedia('(max-width: 900px)').matches) {
    requestAnimationFrame(() => {
      const tabs = document.querySelector('.nav-tabs-container');
      if (!tabs) return;
      const header = document.querySelector('.ph-global-header');
      const headerHeight = header ? header.getBoundingClientRect().height : 62;
      const targetY = window.scrollY + tabs.getBoundingClientRect().top - headerHeight - 8;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
    });
  }
}

function openModal(src) {
  document.getElementById('modalImg').src = src;
  document.getElementById('imageModal').classList.add('active');
  window.FukuokaUX?.lockPageScroll?.();
}
function closeModal() {
  document.getElementById('imageModal').classList.remove('active');
  window.FukuokaUX?.unlockPageScroll?.();
}

window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const idolParam = params.get('idol') || 'saki';
  switchIdol(allIdolData[idolParam] ? idolParam : 'saki', { instantFocus: true });

  const user = params.get('user');
  const backBtn = document.getElementById('backBtn');
  if (backBtn && user) {
    backBtn.href = `main.html?user=${encodeURIComponent(user)}`;
  }
});