/* =========================================================
   relations-data.js
   5人の関係年表用データファイル。

   ■ 使い方（自分で追加するとき）
   1) 下の relationTimelineData の中から該当する年（例: 2025）を探す。
   2) その年の events 配列に、以下の形でオブジェクトを1つ追加するだけ。

   {
     date: "2026-07-18",         // "YYYY-MM-DD"（同日の出来事は日付で自動グループ化されます）
     people: ["nao", "yukari"],  // 関わった人。personData のキーを2人以上
     type: "date",               // 下の relationTypes のキーから選ぶ（costar/lesson/event/live/date/stage/radio/photo）
     title: "#あまハモ ご視聴ありがとうございました！",
     desc: "ゆっかと過ごす夏が楽しみです！…",
     images: [                   // 画像は複数枚OK（配列にした分だけ並びます。0枚でも省略可）
       "https://pbs.twimg.com/media/xxxx?format=jpg&name=large",
       "https://pbs.twimg.com/media/yyyy?format=jpg&name=large"
     ],
     sourceUrl: "https://x.com/xxxx/status/xxxx" // 省略可（あれば「元投稿を見る」リンクが出ます）
   }

   ※ 画像が1枚だけなら、今まで通り image: "https://..." という書き方でも動きます。

   3) まだ何もない年（2023・2024・2025）はそのまま events: [] を
      events: [ {...}, {...} ] に書き換えていけばOK。

   ■ カテゴリ（type）を増やしたいとき
   下の relationTypes に1行足すだけでOK。年表・タグの色や絵文字はすべて
   ここから自動で反映されます（他のファイルを触る必要はありません）。
   ========================================================= */

/* ---------- ①出来事のカテゴリ定義 ---------- */
const relationTypes = {
  costar:  { label: "公式番組",     emoji: "🤝", color: "#f0791f" },
  lesson:  { label: "レッスン", emoji: "🎤", color: "#4a7fc9" },
  event:   { label: "イベント", emoji: "🎪", color: "#c95410" },
  live:    { label: "ライブ",   emoji: "🎶", color: "#a83280" },
  date:    { label: "デート",   emoji: "💕", color: "#d1568a" },
  stage:   { label: "舞台",     emoji: "🎭", color: "#6b4fa0" },
  radio:   { label: "ラジオ",   emoji: "📻", color: "#2f8f6e" },
  photo:   { label: "撮影",     emoji: "📸", color: "#b88318" }
};

/* ---------- ②登場人物マスタ ----------
   名前・アイコン画像は cast-data.js の castData と共有しています
   （cast.html でアイコンやプロフィールを直せば、ここにも自動で反映されます）。
   このファイルで持つのは、関係年表ページだけで使うバッジの色だけです。 */
const relationPeopleColors = {
  aoi: "#c95410",
  nao: "#1c2a52",
  hikaru: "#e0a838",
  reina: "#7a4fb5",
  yukari: "#2f8f6e"
};

/* castData（cast-data.js）から名前・アイコンを引く。
   castData 側の "長月 あおい (Aoi Nagatsuki)" のような表記から
   「長月あおい」だけを取り出して短縮名として使う。 */
function getRelationPerson(key) {
  const base = (typeof castData !== 'undefined') ? castData[key] : null;
  if (!base) return null;
  const shortName = base.name.split('(')[0].trim().replace(/\s+/g, '');
  return {
    name: shortName,
    role: base.role,
    icon: base.icon,
    color: relationPeopleColors[key] || '#e0a838'
  };
}

/* ---------- ③年ごとの年表データ ---------- */
const relationTimelineData = {
  2021: {
    events: [
      {
        date: "2021-09-03",
        people: ["nao", "reina"],
        type: "photo",
        title: "【小鹿なお・川村玲奈】シル・ヴ・プレジデント/P丸様。踊ってみた",
        desc: "【小鹿なお・川村玲奈】シル・ヴ・プレジデント/P丸様。踊ってみた",
        images: ["https://i.ytimg.com/vi/7w2VXbUUNlk/maxresdefault.jpg"],
        embed: `
          <iframe width="560" height="315" src="https://www.youtube.com/embed/7w2VXbUUNlk?si=R2VPf41Prc8WQtbq" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
      }
    ]
  },
  2023: {
    events: [
      {
        date: "2023-10-23",
        people: ["aoi", "nao", "hikaru"],
        type: "date",
        title: "ディズニーで3人そろって",
        desc: "実は長月あおいちゃん小鹿なおちゃんとディズニーでした🐭❤︎\n3人でブラックコーデしたんだ〜🥰",
        images: [
          "https://pbs.twimg.com/media/GbIshvubMAAesqG?format=jpg&name=large",
          "https://pbs.twimg.com/media/F9HtmmHb0AADNOo?format=jpg&name=large",
          "https://pbs.twimg.com/media/GbN70Phb0AAf6IA?format=jpg&name=large",
          "https://pbs.twimg.com/media/GbN70PmbkAAMAjw?format=jpg&name=large"
        ]
      }
    ]
  },
  2024: {
    events: [
      {
        date: "2024-03-05",
        people: ["aoi", "nao", "hikaru"],
        type: "costar",
        title: "初めての3人での公式番組",
        desc: "初めての3人での公式番組\n本日はありがとうございました😭😭❕❕❕\n魅力伝わりましたか⁉️✨\nプロデューサーさん、これからよろしくお願いいたします❕❕🌟",
        images: [
          "https://pbs.twimg.com/media/GH6N7bMa0AAjRWR?format=jpg&name=large",
          "https://pbs.twimg.com/media/GH6N7bLa0AAH8Lo?format=jpg&name=large"
        ]
      },
      {
        date: "2024-03-10",
        people: ["aoi", "nao", "hikaru"],
        type: "date",
        title: "#学園アイドルマスター の広告を3人で見に行く",
        desc: "#学園アイドルマスター の広告3人で見に行ってきました❕❕\n感動……😭🙏🙏✨✨✨\n\n#学園アイマス\n#学マス",
        images: ["https://pbs.twimg.com/media/GITrodDaAAASKhy?format=jpg&name=large"]
      },
      {
        date: "2024-03-17",
        people: ["aoi", "nao", "hikaru"],
        type: "date",
        title: "秋葉原で入学願書をもらいに行く",
        desc: "秋葉原に入学願書貰いに行ってきました〜！🌸🌸\n等身大のみんなと写真撮れて感無量😌🙏💖\n\n#学園アイドルマスター\n#学マス",
        images: [
          "https://pbs.twimg.com/media/GI3fLPfagAEdgve?format=jpg&name=large",
          "https://pbs.twimg.com/media/GI3fLPfa8AAYPPN?format=jpg&name=large"
        ]
      },
      {
        date: "2024-04-20",
        people: ["nao", "reina"],
        type: "date",
        title: "3人でいると写真を沢山撮ることが多いので",
        desc: "3人でいると写真を沢山撮ることが多いので、今まで撮った写真もいつか載せたいな…( ´ ꒳ ` )💕",
        images: [
          "https://pbs.twimg.com/media/GLma7HnaIAAwmYk?format=jpg&name=large",
          "https://pbs.twimg.com/media/GLma7HnawAAMDUF?format=jpg&name=large"
        ]
      },
      {
        date: "2024-04-28",
        people: ["aoi", "nao", "hikaru"],
        type: "event",
        title: "#初星学園オープンキャンパス＠#ニコニコ超会議2024",
        desc: "#初星学園オープンキャンパス＠#ニコニコ超会議2024 ご来場、ご視聴ありがとうございました！\n\n本日ご紹介させていただいた初星コミュもプレミア公開中なので、是非ご覧ください〜！！☺️💫",
        images: [
          "https://pbs.twimg.com/media/GMQEoeKaUAAIFUJ?format=jpg&name=large",
          "https://pbs.twimg.com/media/GMQEoeObkAA41fk?format=jpg&name=large"
        ]
      },
      {
        date: "2024-05-08",
        people: ["aoi", "nao", "hikaru"],
        type: "radio",
        title: "🏫初星学園体験入学！ 生配信 🏫",
        desc: "🏫初星学園体験入学！ 生配信 🏫\nご視聴ありがとうございました！！🌸\n\nリリースまであと8日…🥹🫶🏻\nドキドキが止まりません！！！！！！",
        images: [
          "https://pbs.twimg.com/media/GND0XA5a4AAx7RM?format=jpg&name=large",
          "https://pbs.twimg.com/media/GND0XA8a0AABo2U?format=jpg&name=large"
        ]
      },
      {
        date: "2024-05-18",
        people: ["aoi", "nao"],
        type: "radio",
        title: "初星学園音楽部 Episode1",
        desc: "本日より配信開始のApple Musicオリジナルラジオ番組📻「初星学園音楽部」Episode1に出演しております。\n\nレコーディングのエピソードや大好きなアイマス楽曲をたっぷり語れて幸せでした☺️🌸\n是非聴いてください！！♡",
        images: [
          "https://pbs.twimg.com/media/GN1pBWtWEAA8pBp?format=jpg&name=large",
          "https://pbs.twimg.com/media/GN1pBWqXsAA8GVk?format=jpg&name=large"
        ]
      },
      {
        date: "2024-07-27",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#初星学園HR #3",
        desc: "ご視聴ありがとうございました！！\n学マスの夏はまだまだこれから…一緒に楽しんでいきましょう☺️🌻\n\n#学マス\n#初星学園HR #3",
        images: ["https://pbs.twimg.com/media/GTebzVhbQAAxT4P?format=jpg&name=large"]
      },
      {
  date: "2024-08-08",
  people: ["aoi", "nao", "hikaru"],
  type: "lesson",
  title: "【#学マスデビュー初声_名古屋】レッスンの様子",
  desc: "初声公演出演の3人のレッスンの様子を一部公開！",
  
// ⭕ 省略せず、実際のツイートURL等を含んだblockquoteタグにする
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【<a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E5%90%8D%E5%8F%A4%E5%B1%8B?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_名古屋</a>】<br>✧━━━━━━━━━━━━✧<br>　 学園アイドルマスター <br>　DEBUT LIVEまであと3日！<br>✧━━━━━━━━━━━━✧<br><br>-初声公演- 出演の3人の<br>レッスンの様子は……👀<br><br>🎫配信視聴チケット販売中‼<a href="https://t.co/oyEccyXBNM">https://t.co/oyEccyXBNM</a><a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9?src=hash&amp;ref_src=twsrc%5Etfw">#学マス</a> <a href="https://t.co/3W4oyAxCmK">pic.twitter.com/3W4oyAxCmK</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1821131672324337979?ref_src=twsrc%5Etfw">August 7, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `,
},
      {
        date: "2024-08-09",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マスデビューライブツアー が始まる日",
        desc: "ついに明日から #学マスデビューライブツアー が始まります！！！\n\nスペシャル配信チケットでは、私たち3人のオーディション結果発表の映像が解き放たれます…！！！！✨(内心ドッキドキ)",
        images: [
          "https://pbs.twimg.com/media/GUiJVOZbQAApjmK?format=jpg&name=large",
          "https://pbs.twimg.com/media/GUiJVOWa0AAbosP?format=jpg&name=large"
        ]
      },
      {
        date: "2024-08-09",
        people: ["nao", "hikaru"],
        type: "date",
        title: "ライブに向けて自主練後のステーキ",
        desc: "ライブに向けて自主練頑張ったのでステーキ食べました🎤🥩\n\nカロリーはプラマイゼロ^^✨",
        images: ["https://pbs.twimg.com/media/GT-i4eZb0AADm4f?format=jpg&name=large"]
      },
      {
        date: "2024-08-11",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "大好きなあおちゃん、なおちゃんと！",
        desc: "そして！！！！背中をたくさん押してくれた大好きなあおちゃん、なおちゃん！！！！！！！！！！！！！！！！愛してるぜ！！！！！！！！！！！！！！！！！！！！！💛❤️💙💥💥💥💥💥",
        images: [
          "https://pbs.twimg.com/media/GUoQwQXa8AAx0T8?format=jpg&name=large",
          "https://pbs.twimg.com/media/GUoQwRCXIAAa18Y?format=jpg&name=large",
          "https://pbs.twimg.com/media/GUoQwROXgAApeLx?format=jpg&name=large"
        ]
      },
      {
        date: "2024-08-18",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マスデビュー初声_梅田",
        desc: "#学マスデビュー初声_梅田 ご来場、ご視聴いただきありがとうございました！！！🌟\n\n昼も夜もプロデューサーさんのパワーで超楽しかったです✨\n\nことね新曲の『ふわふわ』を初披露させていただきましたがいかがでしたでしょうか！💓",
        images: ["https://pbs.twimg.com/media/GVRXaqIa8AAQW6v?format=jpg&name=large"]
      },
      {
        date: "2024-08-20",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マスデビュー初声_梅田 正式版アーカイブ",
        desc: "#学マスデビュー初声_梅田 正式版アーカイブが公開されました！📺\n\nコメント見るの毎回楽しみ👀✨\n\n〜どんどん増える私たちを添えて〜💛💙❤️",
        images: [
          "https://pbs.twimg.com/media/GVbFWTyaMAABEE_?format=jpg&name=large",
          "https://pbs.twimg.com/media/GVbFWTybUAAcpfY?format=jpg&name=large"
        ]
      },
      {
        date: "2024-08-24",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "渋谷公演ラストに向けて",
        desc: "最後にあおちゃんなおちゃんと練習してきました！\n渋谷公演ラストいくぞ！！🎤🌟\n\n#学マスデビュー初声_渋谷",
        images: ["https://pbs.twimg.com/media/GVvxJQhXkAAevae?format=jpg&name=large"]
      },
      {
        date: "2024-08-24",
        people: ["nao", "hikaru"],
        type: "date",
        title: "渋谷の広告を滑り込みでチェック",
        desc: "滑り込みで渋谷の広告も見てきました💛\nこちら明日まで！お立寄りの際はぜひ✨✨\n\n#学マスデビューライブツアー",
        images: [
          "https://pbs.twimg.com/media/GVv3nC2WMAAydo4?format=jpg&name=large",
          "https://pbs.twimg.com/media/GVv6Ym3a8AIDkZ4?format=jpg&name=large"
        ]
      },
      {
        date: "2024-08-26",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "初ツアーを一緒に駆け抜けた日",
        desc: "初ツアー\n一緒に駆け抜けてくれてありがとう、大大大大大大大大大（×100）大好き💙❤️💛",
        images: ["https://pbs.twimg.com/media/GV1gM35aUAAUhb_?format=jpg&name=large"]
      },
      {
        date: "2024-08-29",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "おはようございます！( ˶˙ᵕ˙˶ )☀️\n\n昨日は #初星学園放送部 ありがとうございました！✨\n\n初声公演を振り返ったり、初星Q＆Aはカオスで面白かったですね…！笑",
        images: [
          "https://pbs.twimg.com/media/GWG3n8lasAA1hlS?format=jpg&name=large",
          "https://pbs.twimg.com/media/GWG3n8kasAAb86r?format=jpg&name=large",
          "https://pbs.twimg.com/media/GWG3n8jasAAT_OV?format=jpg&name=large"
        ]
      },
      {
        date: "2024-08-09",
        people: ["aoi", "nao", "hikaru"],
        type: "lesson",
        title: "【#学マスデビュー初声_名古屋】DEBUT LIVEは明日開演！",
        desc: "初声公演 出演の3人は公演に向けて仲良くレッスンに励みます！",
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【<a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E5%90%8D%E5%8F%A4%E5%B1%8B?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_名古屋</a>】<br>✧━━━━━━━━━━━━✧<br>  学園アイドルマスター <br>  DEBUT LIVEは明日開演！<br>✧━━━━━━━━━━━━✧<br><br>-初声公演- 出演の3人は<br>公演に向けて仲良くレッスンに励みます！<br><br>🎫配信視聴チケット販売中‼<a href="https://t.co/oyEccyX3Ye">https://t.co/oyEccyX3Ye</a><a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9?src=hash&amp;ref_src=twsrc%5Etfw">#学マス</a> <a href="https://t.co/GibI7jkVP1">pic.twitter.com/GibI7jkVP1</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1821856449456201937?ref_src=twsrc%5Etfw">August 9, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `
      },
      {
        date: "2024-08-22",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "【 #学マスデビュー初声_名古屋 】配信視聴チケット販売中🛒",
        desc: "初声公演のアーカイブ視聴チケットが販売中です！スペシャル視聴チケットをお持ちの方はオーディション結果発表時映像も視聴可能！",
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【 <a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E5%90%8D%E5%8F%A4%E5%B1%8B?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_名古屋</a> 】<br>＼ 配信視聴チケット販売中🛒 ／<br><br>初声公演のアーカイブ視聴チケットが販売中です！<br>スペシャル視聴チケットをお持ちの方はオーディション結果発表時映像も視聴可能！<br>お見逃しなく👀<br><br>配信視聴チケット販売中🎫<br>スペシャルチケットの販売は8月26日(月)まで!!… <a href="https://t.co/ID2SfLIFUl">pic.twitter.com/ID2SfLIFUl</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1826530360647450898?ref_src=twsrc%5Etfw">August 22, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `
      },
      {
        date: "2024-08-23",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "【 #学マスデビュー初声_名古屋 】特典映像オフショットを公開✨",
        desc: "息ぴったりな3人の様子をご覧ください！",
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【 <a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E5%90%8D%E5%8F%A4%E5%B1%8B?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_名古屋</a> 】<br>＼ 特典映像オフショットを公開✨ ／<br><br>息ぴったりな3人の様子をご覧ください！<br><br>配信視聴チケット販売中🎫<br>スペシャルチケットの販売は8月26日(月)まで!!<a href="https://t.co/QHIntm7pI7">https://t.co/QHIntm7pI7</a><br><br>公演アーカイブ視聴期間：2024年8月26日(月)まで… <a href="https://t.co/v3fPlUqNPS">pic.twitter.com/v3fPlUqNPS</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1826900049470914666?ref_src=twsrc%5Etfw">August 23, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `
      },
      {
        date: "2024-08-26",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "【 #学マスデビュー初声_名古屋 】特典映像オフショットを公開✨",
        desc: "初声公演出演の3人の意気込み！特典映像をお楽しみください！",
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【 <a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E5%90%8D%E5%8F%A4%E5%B1%8B?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_名古屋</a> 】<br>＼ 特典映像オフショットを公開✨ ／<br><br>初声公演出演の3人の意気込み！<br>特典映像をお楽しみください！<br><br>公演アーカイブ視聴期間：2024年8月26日(月)まで<br>特典映像視聴期間：2024年11月18日(月)まで<br><br>※-初声公演-… <a href="https://t.co/XBpDY6RFw9">pic.twitter.com/XBpDY6RFw9</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1828007811621740991?ref_src=twsrc%5Etfw">August 26, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `
      },
      {
        date: "2024-09-09",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "【#学マスデビュー初声_渋谷】渋谷クラブクアトロ公演 視聴チケットの購入はこの後18:00まで‼",
        desc: "初声公演出演の皆さんからのコメント映像を公開👀",
        embed: `
          <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">【<a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E3%83%87%E3%83%93%E3%83%A5%E3%83%BC%E5%88%9D%E5%A3%B0_%E6%B8%8B%E8%B0%B7?src=hash&amp;ref_src=twsrc%5Etfw">#学マスデビュー初声_渋谷</a>】<br>／<br> 渋谷クラブクアトロ公演<br> 視聴チケットの購入はこの後18:00まで‼<br>＼ <br><br>初声公演出演の皆さんからのコメント映像を公開👀<br><br>視聴チケットはこちら🎫<a href="https://t.co/B1WQY6ao2D">https://t.co/B1WQY6ao2D</a><br><br>アーカイブ映像の視聴は本日23:59までです！<br>ぜひご覧ください✨<a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9?src=hash&amp;ref_src=twsrc%5Etfw">#学マス</a> <a href="https://t.co/364iEfg8WK">pic.twitter.com/364iEfg8WK</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1833037623989825798?ref_src=twsrc%5Etfw">September 9, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
        `
      },
      {
        date: "2024-09-04",
        people: ["aoi", "nao"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "初星学園放送部 今週もありがとうございましたー！！！☺️♥️💙📻",
        images: ["https://pbs.twimg.com/media/GWojtrtagAA6CyD?format=jpg&name=large"]
      },
      {
        date: "2024-10-20",
        people: ["aoi", "nao", "hikaru"],
        type: "costar",
        title: "#初星学園HR",
        desc: "あおちゃんなおちゃん❤️💙\n3人ともリボン付けてたの気づきましたか😏✨🎀\n#初星学園HR",
        images: [
          "https://pbs.twimg.com/media/GaVePEubUAARiIB?format=jpg&name=large",
          "https://pbs.twimg.com/media/GaVePEqakAALqhr?format=jpg&name=large"
        ]
      },
      {
        date: "2024-10-20",
        people: ["aoi", "nao", "hikaru"],
        type: "radio",
        title: "#初星学園HR #６",
        desc: "#初星学園HR #６ ご視聴ありがとうございました！！！\n咲季ガシャ引くぞ〜！！！！！😡💖\n\n#初星学園はアニメイトを盛り上げ隊",
        images: ["https://pbs.twimg.com/media/GaVN8Y8aQAAkamo?format=jpg&name=large"]
      },
      {
        date: "2024-11-05",
        people: ["aoi", "nao", "hikaru"],
        type: "radio",
        title: "#ミンゴスSSG",
        desc: "#ミンゴスSSG ご視聴ありがとうございました❣️\n\nミンゴスさんとお会いできて幸せでした…😭✨\n#学園アイドルマスター のこともたくさんお話させていただき…！！🥲 \nまたお会いできますように🍀",
        images: ["https://pbs.twimg.com/media/GboSUOkbAAAqwb2?format=jpg&name=large",]
      },
      {
        date: "2024-11-14",
        people: ["nao", "hikaru"],
        type: "date",
        title: "animate cafe デート",
        desc: "先日、学園アイドルマスター×animate cafeに行ってきました☕✧\n\nことねのバイト先ハンバーガーBIGサイズで美味しかった🍔💛\n月村手毬役の小鹿なおちゃんと行きました☕💙",
        images: ["https://pbs.twimg.com/media/GcWg0euWcAAPGka?format=jpg&name=large"]
      },
      {
        date: "2024-12-06",
        people: ["nao", "reina"],
        type: "event",
        title: "THE IDOLM@STER M@STER EXPO の座談会",
        desc: "THE IDOLM@STER M@STER EXPOの公式パンフレットに座談会が掲載されております...！✨\n\nこの3人での撮影、ずっと笑っているくらいとても楽しかったです🥰\n是非チェックしてみてくださいね💕︎\n(まーちゃんとのツーショットは時間がありませんでした😭)",
        images: [
          "https://pbs.twimg.com/media/GeHU4OeakAMkeEi?format=jpg&name=large",
          "https://pbs.twimg.com/media/GeHU4OeakAIbirG?format=jpg&name=large",
          "https://pbs.twimg.com/media/GeHU4ObakAU3wEt?format=jpg&name=large"
        ]
      },
      {
        date: "2024-12-13",
        people: ["aoi", "nao", "hikaru"],
        type: "event",
        title: "#学マスカンファレンス",
        desc: "みんなとたくさん写真撮りました📸♡",
        images: ["https://pbs.twimg.com/media/GerpqwHbsAU7XA0?format=jpg&name=large"]
      },
      {
        date: "2024-12-13",
        people: ["nao", "reina"],
        type: "event",
        title: "#学マスカンファレンス",
        desc: "#学マスカンファレンス\n同じ事務所のバンビとすーちゃんとはアイムポーズしました✌️",
        images: [
          "https://pbs.twimg.com/media/Ger1cyGbsAI0Kg2?format=jpg&name=large",
          "https://pbs.twimg.com/media/Ger1cyDaMAAc0dl?format=jpg&name=large"
        ]
      },
      {
        date: "2024-12-17",
        people: ["aoi", "nao", "hikaru"],
        type: "event",
        title: "#学マスカンファレンス",
        desc: "遅くなりましたが #学マスカンファレンス のお写真共有させてください！\n初期9人揃ったの初めてで嬉しかった🫶🏻",
        images: [
          "https://pbs.twimg.com/media/Ge_6xIObYAAKoHv?format=jpg&name=large",
          "https://pbs.twimg.com/media/Ge_6xIPbcAAWiZY?format=jpg&name=large",
          "https://pbs.twimg.com/media/Ge_6xINaUAAkCzU?format=jpg&name=large",
          "https://pbs.twimg.com/media/Ge_6xINa8AAM60K?format=jpg&name=large"
        ]
      },
      {
        date: "2024-12-21",
        people: ["aoi", "hikaru"],
        type: "costar",
        title: "#学マス年末ゆるっと特番",
        desc: "あおちゃんと！❤️\nこの2人が並ぶとオムライスカラーになります🍳🍅🍚\n\n#学マス年末ゆるっと特番",
        images: ["https://pbs.twimg.com/media/GfU56e-bAAA3cr9?format=jpg&name=large"]
      },
      {
  date: "2024-06-14",
  people: ["hikaru", "nao"],
  type: "date",
  title: "お散歩と二郎系ラーメン",
  desc: "お散歩して、二郎系ラーメン食べた一日🚶‍♀️🍥🍜with小鹿なお氏",
  images: [
    "https://pbs.twimg.com/media/GQB6rKGbEAEA7tE?format=jpg&name=large",
    "https://pbs.twimg.com/media/GQB6rKHaQAI3jvh?format=jpg&name=large"
  ]
},
{
  date: "2024-12-22",
  people: ["aoi", "hikaru"],
  type: "costar",
  title: "学マス1st 公式グッズ事前販売 第1弾",
  desc: "長月あおいさん、飯田ヒカルさんがSSD風タンブラー、世界一可愛いポーチをご紹介💪",
  embed: `
    <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">／<a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B91st?src=hash&amp;ref_src=twsrc%5Etfw">#学マス1st</a> 公式グッズ<br>事前販売 第1弾は<br>まもなく終了…😲<br>＼<a href="https://x.com/hashtag/%E9%95%B7%E6%9C%88%E3%81%82%E3%81%8A%E3%81%84?src=hash&amp;ref_src=twsrc%5Etfw">#長月あおい</a> さん<a href="https://x.com/hashtag/%E9%A3%AF%E7%94%B0%E3%83%92%E3%82%AB%E3%83%AB?src=hash&amp;ref_src=twsrc%5Etfw">#飯田ヒカル</a> さん<br>がSSD風タンブラー、世界一可愛いポーチをご紹介💪<br><br>まもなく終了ですのでお気を付けください📢<br><br>▼詳細🛒<a href="https://t.co/bdRAGpg4cw">https://t.co/bdRAGpg4cw</a><a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9?src=hash&amp;ref_src=twsrc%5Etfw">#学マス</a> <a href="https://t.co/Z90scYFliu">pic.twitter.com/Z90scYFliu</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1870786365551734844?ref_src=twsrc%5Etfw">December 22, 2024</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
  `
},
{
  date: "2024-12-25",
  people: ["nao", "reina"],
  type: "event",
  title: "クリスマスパーティーの写真",
  desc: "メリークリスマスです🎄💕\n小鹿なおちゃんと川村玲奈ちゃんと一緒に昨年クリスマスパーティーをした時の写真です🎁\n薄井さんより",
  images: ["https://pbs.twimg.com/media/Gfo8FhqXkAEpTwK?format=jpg&name=large"]
}
    ]
  },
  2025: {
    events: [
      {
        date: "2025-01-09",
        people: ["nao", "hikaru"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "#初星学園放送部 ご視聴いただきありがとうございました❣️\n\nNIA編についてたくさんお話しました〜！✨\n姪っ子ちゃん、ことね出してくれて本当にありがとう...！🥹🥹",
        images: [
          "https://pbs.twimg.com/media/Gg0ewnFaMAI74xf?format=jpg&name=large",
          "https://pbs.twimg.com/media/Gg0ewnFaMAAC6TN?format=jpg&name=large"
        ]
      },
      {
        date: "2025-01-11",
        people: ["nao", "hikaru"],
        type: "date",
        title: "カロリー高めのデート",
        desc: "カロリーが高いと心も豊かになります🍔🍟⬆️⬆️\nwith 小鹿なお ✌🏻",
        images: [
          "https://pbs.twimg.com/media/Gg_Ru6WbwAA3jD9?format=jpg&name=large",
          "https://pbs.twimg.com/media/GhAGXocbgAEf7n3?format=jpg&name=large"
        ]
      },
      {
        date: "2025-02-17",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#ヒカROOM ご視聴ありがとうございました❣️",
        desc: "#ヒカROOM ご視聴ありがとうごさいました❣️\n\n初ゲストのあおちゃん、暴露(？)話でたくさん盛り上げてくれました！✨",
        images: ["https://pbs.twimg.com/media/Gj_p2WgbUAAhF0_?format=jpg&name=large",
          "https://pbs.twimg.com/media/Gj_pRp9boAAFY2v?format=jpg&name=large"
        ]
      },
      {
        date: "2025-02-18",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マスデビューライブツアー リバイバル配信",
        desc: "#学マスデビューライブツアー リバイバル配信がスタートしております‼️✨\n汗をかきながら、プロデューサーさん達と全力で楽しんだあのステージをもう一度！！！！！🎙✨",
        images: ["https://pbs.twimg.com/media/GkEBohiaAAMpbTg?format=jpg&name=large"]
      },
      {
        date: "2025-02-18",
        people: ["nao", "reina"],
        type: "radio",
        title: "#オジカンパニー ご視聴いただきありがとうございました！",
        desc: "#オジカンパニー ご視聴いただきありがとうございました！\n\n笑いすぎてお腹が痛くなりました！\nかわち来てくれてありがとう！\n\n牛乳まき散らしてごめんね。",
        images: ["https://pbs.twimg.com/media/GkE38TBbQAA9Apr?format=jpg&name=large",
          "https://pbs.twimg.com/media/GkE2ZwTbIAAeoOk?format=jpg&name=large",
          "https://pbs.twimg.com/media/GkE2ZwVa4AAOhzt?format=jpg&name=large",
          "https://pbs.twimg.com/media/GkE2ZwWaMAANPDe?format=jpg&name=large"
        ]
      },
      {
        date: "2025-02-18",
        people: ["nao", "reina"],
        type: "date",
        title: "狭山スキー場でのひととき",
        desc: "先日、かわちと一緒に学マスコラボ中の狭山スキー場に行ってきましたあぁ！",
        images: [
          "https://pbs.twimg.com/media/GmejU-LbUAAsIoK?format=jpg&name=large",
          "https://pbs.twimg.com/media/GmeqZtAasAA2h7a?format=jpg&name=large",
          "https://pbs.twimg.com/media/GmejQuya8AA9Wm-?format=jpg&name=large"
        ]
      },
      {
        date: "2025-04-15",
        people: ["nao", "hikaru"],
        type: "radio",
        title: "#ヒカROOM",
        desc: "#ヒカROOM\nご視聴ありがとうございました！！！\n\n仲良しのぴかるんの番組ということで、かなりリラックスしてたくさん笑った1時間でした！！",
        images: ["https://pbs.twimg.com/media/GolErJvWoAEu3WW?format=jpg&name=large"
          , "https://pbs.twimg.com/media/GolFiR_XEAIf_tg?format=jpg&name=large",
          "https://pbs.twimg.com/media/Gok6kljWgAAWLoH?format=jpg&name=large"
          ]
      },
      {
        date: "2025-05-03",
        people: ["aoi", "nao", "hikaru"],
        type: "photo",
        title: "Re;IRISキャスト3人でのインタビュー記事",
        desc: "5/2発売の日経エンタテイメント！6月号にRe;IRISキャスト3人でのインタビュー記事を掲載していただいております！\n表紙もRe;IRIS…！可愛い〜！！！🥺💜\n是非チェックしてみて下さい！",
        images: ["https://pbs.twimg.com/media/GqBOrLxbsAAJ5Nv?format=jpg&name=large"]
      },
      {
        date: "2025-05-14",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#長月あおいのいたごち",
        desc: "#長月あおいのいたごち ご視聴ありがとうございました❣️🫖\n\n記念すべき初ゲストとして麗しきあおいお嬢様にお仕えすることができ光栄です✨",
        images: [
          "https://pbs.twimg.com/media/Gq6ZiYwaMAAe3y-?format=jpg&name=large",
          "https://pbs.twimg.com/media/Gq6ZiZOW8AE5Wbk?format=jpg&name=large",
          "https://pbs.twimg.com/media/Gq6W7u9aQAAjnfO?format=jpg&name=large",
        ]
      },
      {
        date: "2025-05-14",
        people: ["nao", "reina"],
        type: "lesson",
        title: "恋しい友達が水曜日をお知らせしてくれました！",
        desc: "恋しい友達が水曜日をお知らせしてくれました！",
        images: ["https://pbs.twimg.com/media/Gq4eCUxXUAAtbAQ?format=jpg&name=small"]
      },
      {
        date: "2025-05-16",
        people: ["aoi", "nao", "hikaru"],
        type: "lesson",
        title: "素敵な声の友達が手伝ってくれました！",
        desc: "素敵な声の友達が手伝ってくれました！\nまだギリギリ水曜日です！",
        images: ["https://pbs.twimg.com/media/GrA62K3bUAAmHo8?format=jpg&name=large"]
      },
      {
        date: "2025-06-02",
        people: ["nao", "reina"],
        type: "live",
        title: "#学マス1stHS_DAY2",
        desc: "#学マス1stHS_DAY2 \nチームアイムエンタープライズ組です！\n\nこの3人といると安心します☺️",
        images: [
          "https://pbs.twimg.com/media/GscVCAyacAAiYSV?format=jpg&name=large",
          "https://pbs.twimg.com/media/GscVCBKbYAAZ26F?format=jpg&name=large"
        ]
      },
      {
        date: "2025-06-02",
        people: ["aoi", "hikaru", "reina"],
        type: "live",
        title: "#学マス1stHS_DAY2",
        desc: "#学マス1stHS_DAY2 \n\n1年1組です！✨\n\n花海咲季役 あおちゃん！",
        images: [
          "https://pbs.twimg.com/media/GscAsMVb0AAkQuR?format=jpg&name=large",
          "https://pbs.twimg.com/media/GscAsMKb0AABy0q?format=jpg&name=large"
        ]
      },
      {
        date: "2025-06-02",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "Re;IRIS",
        desc: "これがRe;IRISです！！ \nさいっこうの仲間たちです！！！ \nうあぁぁあぁぁぁぁぁあぁぁぁ！！！！ 雨上がりのアイリス！！！！",
        images: ["https://pbs.twimg.com/media/GscDIwqacAAkSgn?format=jpg&name=large",
          "https://pbs.twimg.com/media/GtABTutbgAAFKQI?format=jpg&name=large",
          "https://pbs.twimg.com/media/GtABTzBbkAAUcNl?format=jpg&name=large"
        ]
      },
      {
        date: "2025-06-03",
        people: ["nao", "reina"],
        type: "live",
        title: "仮装狂騒曲！！",
        desc: "仮装狂騒曲！！\nやっと披露できて嬉しかったです！",
        images: ["https://pbs.twimg.com/media/Gsf5seTb0AAqeeu?format=jpg&name=large",
          "https://pbs.twimg.com/media/GsSBAIsaMAU29BA?format=jpg&name=large"
        ]
      },
      {
        date: "2025-06-03",
        people: ["nao", "reina"],
        type: "live",
        title: "チームアイムエンタープライズ！！",
        desc: "チームアイムエンタープライズ！！\n3人で「I'm」の文字を作りました！",
        images: ["https://pbs.twimg.com/media/Gsf7568b0AIrwnt?format=jpg&name=large"]
      },
      {
        date: "2025-06-05",
        people: ["hikaru", "reina"],
        type: "live",
        title: "篠澤広役 かわち🤍",
        desc: "篠澤広役 かわち🤍\n\n歌ってる時と普段の面白すぎるところギャップすごい。表情筋の天才",
        images: ["https://pbs.twimg.com/media/GsrVv2zacAAfolH?format=jpg&name=large"]
      },
      {
        date: "2025-06-12",
        people: ["aoi", "nao"],
        type: "radio",
        title: "#長月あおいのいたごち",
        desc: "#長月あおいのいたごち \nご視聴ありがとうございました！\n\nとっても優雅な配信でございました！\n素敵なあおいお嬢様にお仕えできて、幸せでございます。。\nこれからもお守りいたします！！",
        images: [
          "https://pbs.twimg.com/media/GtPmce1bEAE43nN?format=jpg&name=large",
          "https://pbs.twimg.com/media/GtPnPvdbkAA5HtF?format=jpg&name=large",
          "https://pbs.twimg.com/media/GtPnPvWbAAA_L8X?format=jpg&name=large",
          "https://pbs.twimg.com/media/GtPlKUObgAAsd4Z?format=jpg&name=large"
        ]
      },
      {
        date: "2025-07-06",
        people: ["nao","hikaru"],
        type: "date",
        title: "岩ちゃんまぁちゃんなおちゃんと！！",
        desc: "岩ちゃんまぁちゃんなおちゃんと！！\n熱々の日に食べるかき氷最高に美味しかった〜〜😆🍧🥄✨",
        images: ["https://pbs.twimg.com/media/GvJfQSIW4AA-Pvm?format=jpg&name=large"]
      },
      {
        date: "2025-07-27",
        people: ["aoi", "nao"],
        type: "live",
        title: "あおちゃんと一緒で心強かったです！！",
        desc: "あおちゃんと一緒で心強かったです！！\n(彼女はいつも通り、お弁当のお米をこぼしていました)",
        images: ["https://pbs.twimg.com/media/Gw3WHM9aIAEzlgh?format=jpg&name=large"]
      },
      {
        date: "2025-07-30",
        people: ["hikaru", "reina"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "#初星学園放送部 ご視聴いただきありがとうございました〜！\n\n広のSTEP3のお話沢山できました〜！✨\nサイコロ！全部1出ましたよ！！(大嘘)",
        images: ["https://pbs.twimg.com/media/GxG8QZkagAAcc0_?format=jpg&name=large"]
      },
      {
        date: "2025-08-11",
        people: ["nao", "hikaru"],
        type: "event",
        title: "#飯田ヒカル バースデーパーティ2025",
        desc: "『#飯田ヒカル バースデーパーティ2025』\n夜の部ありがとうございました！",
        images: ["https://pbs.twimg.com/media/GyE2P9La4AAguoV?format=jpg&name=large",
          "https://pbs.twimg.com/media/GyE0NdAa4AATTxo?format=jpg&name=large"
        ]
      },
      {
        date: "2025-08-15",
        people: ["nao", "reina"],
        type: "date",
        title: "バンビと韓国旅行に行ってきました！",
        desc: "結構前ですが、バンビと韓国旅行に行ってきたので思い出共有しちゃいます！🥰\n\nドタバタなスケジュールだったけど、すっごく満喫できました〜☺️",
        images: [
          "https://pbs.twimg.com/media/GyYtJSdbIAA5pRh?format=jpg&name=large",
          "https://pbs.twimg.com/media/GyYtJScaoAAInQE?format=jpg&name=large"
        ]
      },
      {
        date: "2025-09-20",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マス大運動会_DAY1",
        desc: "#学マス大運動会_DAY1\n1年1組優勝‼️ありがとうございました❤️‍🔥\n明日もよろしくお願いしますー！！！",
        images: ["https://pbs.twimg.com/media/G1StauqbQAYHSff?format=jpg&name=large"]
      },
      {
        date: "2025-09-21",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#学マス大運動会_DAY2",
        desc: "#学マス大運動会_DAY2 ご来場、ご視聴いただきありがとうございました！！\n\nご心配おかけして申し訳ございません…！みなさまのエールのおかげで復活出来ました❤️‍🔥❤️‍🔥",
        images: ["https://pbs.twimg.com/media/G1X-ah9bAAA1t7I?format=jpg&name=large"]
      },
      {
        date: "2025-09-25",
        people: ["nao", "yukari"],
        type: "radio",
        title: "#初星学園放送部 生放送ありがとうございました！",
        desc: "#初星学園放送部 生放送ありがとうございました！\n伊藤舞音役の小鹿なおです！\n初星大運動会を一緒に振り返ることができましたね！\nENDLESSUPREMACY！！",
        images: ["https://pbs.twimg.com/media/G1sphoKaAAIbYPw?format=jpg&name=large",
          "https://pbs.twimg.com/media/G1stJZCaAAQ8o-v?format=jpg&name=large"
        ]
      },
      {
        date: "2025-10-08",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "#初星学園放送部 沢山のおたよりありがとうございました！\n運動会の思い出語り尽くしたよ😌✨",
        images: [
          "https://pbs.twimg.com/media/G2vZwapbUAA3cnL?format=jpg&name=large",
          "https://pbs.twimg.com/media/G2vVRc9a0AEAWI4?format=jpg&name=large"
        ]
      },
      {
        date: "2025-10-16",
        people: ["reina", "yukari"],
        type: "radio",
        title: "#すーかわ",
        desc: "#すーかわ ご視聴ありがとうございました🐈‍⬛🎃\nめ〜〜ちゃくちゃ楽しかったーー！！！！\nかわいこちゃんに挟まれてしあわせでした😘\nまたぜひ遊びにいかせてね〜🎶🧡",
        images: ["https://pbs.twimg.com/media/G3Yx3VHbIAAaNP1?format=jpg&name=large"]
      },
      {
        date: "2025-10-23",
        people: ["aoi", "yukari"],
        type: "radio",
        title: "#長月あおいのいたごち",
        desc: "#長月あおいのいたごち\nご視聴いただきありがとうございました🎀🤍\n\nあおいお嬢様本当にかわいくて、ちょっとSで、わたくし最高に楽しませていただきました！！！！\nあおいお嬢様の魅力にメロメロですわ！！！",
        images: ["https://pbs.twimg.com/media/G38Z-9pWIAA2RHW?format=jpg&name=large"]
      },
      {
        date: "2025-11-14",
        people: ["hikaru", "reina"],
        type: "radio",
        title: "#すーかわ",
        desc: "すーかわ\nかわちのmyカメラで📸♡\nカメラ欲しくなった...！カメラ屋さん行こうね、かわお。\n#すーかわ",
        images: [
          "https://pbs.twimg.com/media/G5uCjCVaIAAFILA?format=jpg&name=large",
          "https://pbs.twimg.com/media/G5uCjCaaoAAudHd?format=jpg&name=large"
        ]
      },
      {
        date: "2025-11-17",
        people: ["aoi", "hikaru"],
        type: "radio",
        title: "#あおわん 第11回",
        desc: "#あおわん 第11回にゲストとしてコラボさせていただきました✨✨",
        images: ["https://pbs.twimg.com/media/G59F_kaaEAAC9Ql?format=jpg&name=large",
          "https://pbs.twimg.com/media/G59IiDQaQAAshTJ?format=jpg&name=large"
        ]
      },
      {
        date: "2025-11-22",
        people: ["nao", "hikaru"],
        type: "event",
        title: "#ヒカルとなおの旅日記",
        desc: "#ヒカルとなおの旅日記\nご来場ありがとうございました！！\n\nクイズは全問正解(？)でしたし、朗読は素敵なお話をぴかるんと2人で演じることができて楽しかったです！\nお便りもたくさん送ってくださりありがとうございました！",
        images: [
          "https://pbs.twimg.com/media/G6WSafwbkAAkAb3?format=jpg&name=large",
          "https://pbs.twimg.com/media/G6WSafkaYAAdeB_?format=jpg&name=large"
        ]
      },
      {
        date: "2025-12-16",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "#アイマスMOIW2025_day1",
        desc: "#アイマスMOIW2025_day1\n「UNIQU3 VOICES!!!」\n#UNICUS のみなさんと一緒に歌わせていただきました！\n歌詞がRe;IRISの3人にもぴったりで、大好きな曲になりました！！",
        images: ["https://pbs.twimg.com/media/G8ST3wkbsAA_tGA?format=jpg&name=large"]
      },
      {
        date: "2025-12-20",
        people: ["aoi", "nao", "hikaru"],
        type: "costar",
        title: "#年末学マス3時間SP",
        desc: "鍋パ！ご視聴ありがとうございました！\nいいお肉を食べさせていただけて幸せでした。\n途中でおかわりしてたのはバレてないはず…！\n#年末学マス3時間SP",
        images: ["https://pbs.twimg.com/media/G8nh6fPaUAAnws-?format=jpg&name=large"]
      },
      {
        date: "2025-12-20",
        people: ["nao", "hikaru"],
        type: "costar",
        title: "#年末学マス3時間SP",
        desc: "みんなで美味しいお鍋を囲みながら振り返れて、とってもホクホクです☺️\nバイト経験も活かせた…かな！？🍲\n来年もたくさん、楽しい時間を一緒に過ごしましょう！！！✨✨\n\n#年末学マス3時間SP",
        images: ["https://pbs.twimg.com/media/G8nbv5ob0AAKv-l?format=jpg&name=large"]
      },
      {
        date: "2025-12-21",
        people: ["reina", "yukari"],
        type: "costar",
        title: "広ちゃんお誕生日おめでとう🎂🩵",
        desc: "広ちゃんお誕生日おめでとう🎂🩵\nさっきかわちと撮ったお写真載せちゃう😚\nミニライブ最高だったーーー！！！\n\n#篠澤広誕生祭2025\n#学マス\n#年末学マス3時間SP",
        images: ["https://pbs.twimg.com/media/G8n15DWbMAA4ato?format=jpg&name=large"]
      },
      {
  date: "2025-01-01",
  people: ["aoi", "nao", "hikaru"],
  type: "costar",
  title: "🎍迎春🎍 学マス抱負",
  desc: "長月あおいさん、小鹿なおさん、飯田ヒカルさんが新年の抱負を発表✨",
  embed: `
    <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">＝＝＝＝＝＝＝＝＝＝<br> 🎍迎春🎍<br> 学マス抱負<br>＝＝＝＝＝＝＝＝＝＝<a href="https://x.com/hashtag/%E9%95%B7%E6%9C%88%E3%81%82%E3%81%8A%E3%81%84?src=hash&amp;ref_src=twsrc%5Etfw">#長月あおい</a> さん<a href="https://x.com/hashtag/%E5%B0%8F%E9%B9%BF%E3%81%AA%E3%81%8A?src=hash&amp;ref_src=twsrc%5Etfw">#小鹿なお</a> さん<a href="https://x.com/hashtag/%E9%A3%AF%E7%94%B0%E3%83%92%E3%82%AB%E3%83%AB?src=hash&amp;ref_src=twsrc%5Etfw">#飯田ヒカル</a> さん<br>が新年の抱負を発表✨<br><br>プロデューサーさんも <a href="https://x.com/hashtag/%E5%AD%A6%E3%83%9E%E3%82%B9%E6%96%B0%E5%B9%B4%E3%81%AE%E6%8A%B1%E8%B2%A0?src=hash&amp;ref_src=twsrc%5Etfw">#学マス新年の抱負</a> をつけて<br>この一年、学マスで成し遂げたいことを教えてください🌄 <a href="https://t.co/uAWPiZ29yV">pic.twitter.com/uAWPiZ29yV</a></p>&mdash; 学園アイドルマスター／学マス【公式】 (@gkmas_official) <a href="https://x.com/gkmas_official/status/1874380049081659410?ref_src=twsrc%5Etfw">January 1, 2025</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
  `
},
{
  date: "2025-03-07",
  people: ["hikaru", "nao"],
  type: "date",
  title: "ことねフィギュア獲得の瞬間！！✨",
  desc: "箱系初めてだっけど店員の方がたくさんアドバイスしてくれて取れました！！😭😭\nなおちゃんもたくさんサポートありがとう🥹\n撮影:小鹿なお🦌",
  embed: `
    <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">ことねフィギュア獲得の瞬間！！✨<br><br>箱系初めてだっけど店員の方がたくさんアドバイスしてくれて取れました！！😭😭<br>なおちゃんもたくさんサポートありがとう🥹<br><br>撮影:小鹿なお🦌 <a href="https://t.co/uq8WwHfB8d">https://t.co/uq8WwHfB8d</a> <a href="https://t.co/XtgkqPdzyh">pic.twitter.com/XtgkqPdzyh</a></p>&mdash; 飯田ヒカル (@Iida_Hikaru_828) <a href="https://x.com/Iida_Hikaru_828/status/1897972315054653582?ref_src=twsrc%5Etfw">March 7, 2025</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
  `
},
{
  date: "2025-03-20",
  people: ["nao", "reina"],
  type: "date",
  title: "迫り来る、バンビ💕",
  desc: "迫り来る、バ、ン、ビ💕\n\n(本人掲載希望でございます😉)",
  embed: `
    <blockquote class="twitter-tweet" data-media-max-width="560"><p lang="ja" dir="ltr">迫り来る、バ、ン、ビ💕<br><br>(本人掲載希望でございます😉) <a href="https://t.co/hgRBAFC4oG">pic.twitter.com/hgRBAFC4oG</a></p>&mdash; 川村玲奈 (@reina_kawamura6) <a href="https://x.com/reina_kawamura6/status/1902676596567245018?ref_src=twsrc%5Etfw">March 20, 2025</a></blockquote> <script async src="https://platform.x.com/widgets.js" charset="utf-8"></script>
  `
},
{
  date: "2025-03-23",
  people: ["aoi", "hikaru"],
  type: "radio",
  title: "飯田ヒカルのヒカROOM 第17回",
  desc: "飯田ヒカルのヒカROOM 第17回のアーカイブ＆特典動画が公開中✨",
  images: ["https://pbs.twimg.com/media/Gmtt91DbUAAL2ti?format=jpg&name=large"]
},
{
  date: "2025-03-23",
  people: ["aoi", "nao"],
  type: "radio",
  title: "飯田ヒカルの3時間クッキング",
  desc: "昨晩のお料理特番『飯田ヒカルの #3時間クッキング ＜ゲスト：小鹿なお・伊藤舞音・浅見香月＞』ご視聴ありがとうございました！\n浅見さんより",
  images: [
    "https://pbs.twimg.com/media/HEto5J2aQAAiiXX?format=jpg&name=large",
    "https://pbs.twimg.com/media/HEq2McGbYAA0b6i?format=jpg&name=large"
  ]
}
    ]
  },
  2026: {
    events: [
      {
        date: "2026-01-02",
        people: ["nao", "aoi", "hikaru"],
        type: "costar",
        title: "年始の学マス番組で共演",
        desc: "お互いの振袖姿をひたすら褒めあってたくさん写真を撮って、楽しい収録でした！",
        images: ["https://pbs.twimg.com/media/G9ofTfGbwAAtvQF?format=jpg&name=large"]
      },
      {
        date: "2026-02-13",
        people: ["hikaru", "reina"],
        type: "event",
        title: "#ヒカROOM イベント",
        desc: "𝒱𝒶𝓁ℯ𝓃𝓉𝒾𝓃ℯℛℴℴ𝓂♡‧₊˚を一緒に彩ってくれた天使たち👼♡",
        images: [
          "https://pbs.twimg.com/media/HA3ZOR6agAE2ZhL?format=jpg&name=large",
          "https://pbs.twimg.com/media/HA4klUEbYAAdfTS?format=jpg&name=large",
          "https://pbs.twimg.com/media/HBCGiKfasAAMJXn?format=jpg&name=large",
          "https://pbs.twimg.com/media/HBCHh83aAAAB5NE?format=jpg&name=large"
        ]
      },
      {
        date: "2026-02-16",
        people: ["nao", "aoi"],
        type: "radio",
        title: "#オジカンパニー で共演",
        desc: "イベントを振り返ったり、あおちゃんとゴンチャを飲んだり、カラオケをしたりと楽しすぎて時間が足りませんでした！",
        images: ["https://pbs.twimg.com/media/HBSWDy8bcAAIhUo?format=jpg&name=large",
          "https://pbs.twimg.com/media/HBSRl7HaAAAHo9Z?format=jpg&name=large",
          "https://pbs.twimg.com/media/HBSRmBGbAAALgc1?format=jpg&name=large"
        ]
      },
      {
        date: "2026-02-23",
        people: ["nao", "aoi"],
        type: "photo",
        title: "デジタル写真集『声優トモ写！』で共演",
        desc: "販売開始しました！！",
        images: ["https://pbs.twimg.com/media/HBxf0a6bUAASCvQ?format=jpg&name=large",
          "https://pbs.twimg.com/media/HBxWSgnbgAE4wYg?format=jpg&name=large"
        ]
      },
      {
        date: "2026-03-03",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "塊魂ここにあり！！！！！！！！！！",
        desc: "塊魂ここにあり！！！！！！！！！！\n#学マス音楽祭_DAY1\n#学マス音楽祭_DAY2",
        images: [
          "https://pbs.twimg.com/media/HCeh1zlacAAkipj?format=jpg&name=large",
          "https://pbs.twimg.com/media/HCeh1zmaEAA12LO?format=jpg&name=large"
        ]
      },
      {
        date: "2026-03-04",
        people: ["aoi", "yukari"],
        type: "live",
        title: "あおちゃん‼️‼️",
        desc: "あおちゃん‼️‼️\n咲季と燕でのHowling over the World、\nあおちゃんの喰らいつくような目が堪らなくて、本番の爆発力が凄くて、二人で高め合っている実感を得ながらの歌唱、めっちゃくちゃ気持ちよかったです\n絶対また一緒に歌おう！！！！🔥🔥\nありがとう咲季！！！！",
        images: ["https://pbs.twimg.com/media/HCkYurHawAY5AkY?format=jpg&name=large"]
      },
      {
        date: "2026-03-04",
        people: ["aoi", "reina"],
        type: "radio",
        title: "#初星学園放送部 生ラジオありがとうございました！！！📻✨",
        desc: "#初星学園放送部 生ラジオありがとうございました！！！📻✨",
        images: ["https://pbs.twimg.com/media/HCkdgEOawAAyL56?format=jpg&name=large"]
      },
      {
        date: "2026-03-04",
        people: ["aoi", "hikaru"],
        type: "live",
        title: "大好きなRe;IRISの2人と！❤️💙",
        desc: "大好きなRe;IRISの2人と！❤️💙\n『雨上がりのアイリス』☔️🌈\n『カタマリオンザドゥン』を披露させていただきました！🪨✨✨\nこの3人でステージに立つのは何度だって最高に楽しい！💫",
        images: ["https://pbs.twimg.com/media/HCiyv91bUAA7W8o?format=jpg&name=large"]
      },
      {
        date: "2026-03-07",
        people: ["nao", "aoi"],
        type: "live",
        title: "初星音楽祭で共演",
        desc: "新しいケータリングが来るたびに、一緒に走って確認しに行ってくれました！ラブ！",
        images: ["https://pbs.twimg.com/media/HCzaHixa8AAhILT?format=jpg&name=large"]
      },
      {
        date: "2026-03-07",
        people: ["nao", "hikaru"],
        type: "live",
        title: "初星音楽祭で共演",
        desc: "MCで喋るたびに面白すぎて大好きです。「SUPREMARCY」のがなり最高！",
        images: ["https://pbs.twimg.com/media/HCzcv_Ea0AAlh81?format=jpg&name=large"]
      },
      {
        date: "2026-03-08",
        people: ["reina", "nao", "hikaru"],
        type: "live",
        title: "1組と！！！📸 #初星音楽祭",
        desc: "1組と！！！📸 #初星音楽祭\n(あおちゃんとは撮れませんでした...😭次こそは必ず！！)",
        images: [
          "https://pbs.twimg.com/media/HC46LCEawAAnMMh?format=jpg&name=large",
          "https://pbs.twimg.com/media/HC46LCJa0AAp81c?format=jpg&name=large"
        ]
      },
      {
        date: "2026-03-08",
        people: ["reina", "yukari"],
        type: "live",
        title: "3年生と！！📸 #初星音楽祭",
        desc: "3年生と！！📸 #初星音楽祭",
        images: ["https://pbs.twimg.com/media/HC4P59GbcAAhDGw?format=jpg&name=large"]
      },
      {
        date: "2026-03-09",
        people: ["reina", "yukari"],
        type: "live",
        title: "かわち🩵",
        desc: "かわち🩵\n声目線指先の全部に広が憑依しててゾッとするほど美しいかわち、普段とのギャップがたまらなくて沼です\n\n#学マス音楽祭_DAY1\n#学マス音楽祭_DAY2",
        images: ["https://pbs.twimg.com/media/HC9stZBaUAEl5ko?format=jpg&name=medium"]
      },
      {
        date: "2026-03-10",
        people: ["nao", "yukari"],
        type: "live",
        title: "#学マス音楽祭",
        desc: "#学マス音楽祭\n\nバンビ💙\n手毬の歌を生演奏で聴ける幸せったら！\nLuna sayが魂に響きすぎて、武者震いしながらハウオバを歌っておりました！最高だったよ！！",
        images: ["https://pbs.twimg.com/media/HDB38EnaMAIi1HS?format=jpg&name=large"]
      },
      {
        date: "2026-03-16",
        people: ["hikaru", "reina"],
        type: "radio",
        title: "#ヒカROOM",
        desc: "焼肉打ち上げも、生放送も超楽しかった(≧∇≦)！！",
        images: ["https://pbs.twimg.com/media/HDimo2jagAA9jQ3?format=jpg&name=large"]
      },
      {
        date: "2026-03-25",
        people: ["hikaru", "yukari"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "実はゆっかとちゃんとお話ししたの初めての回でした！😲",
        images: ["https://pbs.twimg.com/media/HEQm8rSbkAEXcyq?format=jpg&name=large"]
      },
      {
        date: "2026-03-25",
        people: ["hikaru", "yukari"],
        type: "radio",
        title: "やっとぴかるんとツーショ撮れた！！！！！",
        desc: "やっとぴかるんとツーショ撮れた！！！！！",
        images: ["https://pbs.twimg.com/media/HEQlbpqaQAAwFHX?format=jpg&name=large"]
      },
      {
        date: "2026-04-09",
        people: ["aoi", "reina"],
        type: "radio",
        title: "#ウラめしや川村",
        desc: "#ウラめしや川村 ありがとうございました！👻✨\nメロンパンに溺れて幸せ🥲💕\nかわち、かき氷行こうね絶対",
        images: ["https://pbs.twimg.com/media/HFdi06fbwAEFQo7?format=jpg&name=large",
          "https://pbs.twimg.com/media/HFdIa3ubQAAv_iJ?format=jpg&name=4096x4096"
        ]
      },
      {
        date: "2026-04-11",
        people: ["aoi", "hikaru"],
        type: "event",
        title: "長月あおいのいたごち1stイベント",
        desc: "「長月あおいのいたごち1stイベント\nナガツキ春のお世話まつり\n〜転生したら関交協ハーモニックホールにいた件〜」\nご来場いただきありがとうございました❣️✨\n\n直接聞くお悩み相談も、手作りケーキであおいお嬢様のお祝いもできてとても嬉しかったです🎀🎂\n\nこれからもたくさんお世話させてね☺️☺️",
        images: [
          "https://pbs.twimg.com/media/HFm4NoYakAQl6uN?format=jpg&name=large",
          "https://pbs.twimg.com/media/HFm4NoZakAMhTZY?format=jpg&name=large",
          "https://pbs.twimg.com/media/HFoOn5KakAIIS17?format=jpg&name=large"
        ]
      },
      {
        date: "2026-04-12",
        people: ["nao", "reina"],
        type: "lesson",
        title: "毎日学マ水曜日",
        desc: "あーりんとかわちが手伝ってくれました\nなんだか懐かしいですね",
        images: ["https://pbs.twimg.com/media/HFsrfyZaYAAMDLx?format=jpg&name=large"]
      },
      {
        date: "2026-04-17",
        people: ["hikaru", "reina"],
        type: "date",
        title: "#飯田ひかる のヒカROOM特典動画",
        desc: "#飯田ひかる のヒカROOMの特典動画が公開されました！\n\n今思い出してもほんっっとうに美味しかったなぁと幸せな気持ちになります😋",
        images: ["https://pbs.twimg.com/media/HGHGUclaYAAnLiK?format=jpg&name=large"]
      },
      {
        date: "2026-05-08",
        people: ["nao", "aoi", "hikaru"],
        type: "costar",
        title: "#初星学園HR #もうすぐ学マス2周年 で共演",
        desc: "ご視聴ありがとうございました！！！",
        images: ["https://pbs.twimg.com/media/HHzgzNIboAExh26?format=jpg&name=large"]
      },
      {
        date: "2026-05-12",
        people: ["aoi", "hikaru"],
        type: "costar",
        title: "#初星学園HR 2周年直前SP",
        desc: "あおちゃんとたまたまギンガムチェックお揃いだった💛❤️",
        images: [
          "https://pbs.twimg.com/media/HIGMv2DagAAZ_qA?format=jpg&name=large",
          "https://pbs.twimg.com/media/HIGMv2Nb0AATHif?format=jpg&name=large"
        ]
      },
      {
        date: "2026-05-13",
        people: ["aoi", "reina"],
        type: "radio",
        title: "#長月あおいのいたごち",
        desc: "#長月あおいのいたごち ご視聴いただきありがとうございました〜！✨\n\nあおいお嬢様と一緒に3品のお料理作りましたが、大成功！！！嬉しい！！\n料理作れるって言えますね😎",
        images: ["https://pbs.twimg.com/media/HIMw2uPawAAjqW_?format=jpg&name=large",
          "https://pbs.twimg.com/media/HIMzddybUAACm3Q?format=jpg&name=large" 
        ]
      },
      {
        date: "2026-05-12",
        people: ["nao", "yukari"],
        type: "date",
        title: "よみうりランドへデート",
        desc: "天音ゆかりちゃんと3人でよみうりランドに行きました！",
        images: ["https://pbs.twimg.com/media/HIHlJ38bwAAR7Ji?format=jpg&name=large"]
      },
      {
        date: "2026-05-21",
        people: ["nao", "reina"],
        type: "radio",
        title: "#すーかわ で共演",
        desc: "ゆりちゃんのために、美味しいオムライスを作ったよ。喜んでくれて嬉しかったなぁ。",
        images: ["https://pbs.twimg.com/media/HI2MzO4a0AAdR8H?format=jpg&name=large"]
      },
      {
        date: "2026-05-28",
        people: ["hikaru", "reina"],
        type: "date",
        title: "かわちとお出かけ",
        desc: "突然誘ったのに来てくれてやさしい🥰🥰\n一日中大笑いしましたラブすぎるんだよね〜🤟🏼🩷",
        images: ["https://pbs.twimg.com/media/HJaAvs1aUAADJIF?format=jpg&name=large"
        ]
      },
      {
        date: "2026-05-28",
        people: ["hikaru", "reina"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "改めてステップ3 の振り返りたくさんできてよかった〜✨✨",
        images: ["https://pbs.twimg.com/media/HF8_5y2acAAgque?format=jpg&name=large",
          "https://pbs.twimg.com/media/HF81OpKbcAE8mf5?format=jpg&name=large"]
      },
      {
        date: "2026-06-01",
        people: ["nao", "yukari"],
        type: "date",
        title: "謎解きへデート",
        desc: "謎解きへ行くタイミングを見失っていたときに、ゆっかが誘ってくれました！！",
        images: ["https://pbs.twimg.com/media/HJt8WW3aQAALaCb?format=jpg&name=large"]
      },
      {
        date: "2026-06-13",
        people: ["aoi", "nao", "hikaru", "yukari"],
        type: "live",
        title: "2ndみんなとのお写真です📸✨",
        desc: "2ndみんなとのお写真です📸✨\n\nあおちゃん❤️\nバンビ💙\nぴかるん💛",
        images: [
          "https://pbs.twimg.com/media/HKsTy1zbsAAPVNq?format=jpg&name=large",
          "https://pbs.twimg.com/media/HKsTy11bAAAZsQq?format=jpg&name=large",
          "https://pbs.twimg.com/media/HKsTy1xbYAAjSa-?format=jpg&name=large"
        ]
      },
      {
        date: "2026-06-13",
        people: ["aoi", "hikaru"],
        type: "live",
        title: "ライブ出演",
        desc: "『仮装狂騒曲』メンバーで！\n👻🤍👻💛👻❤️",
        images: ["https://pbs.twimg.com/media/HKsmukiagAEwVWN?format=jpg&name=large"]
      },
      {
        date: "2026-06-15",
        people: ["reina", "yukari"],
        type: "live",
        title: "みんなとのお写真その3です🫶",
        desc: "みんなとのお写真その3です🫶\n\n#学マス2nd_HIF_DAY1 \n#学マス2nd_HIF_DAY2",
        images: [
          "https://pbs.twimg.com/media/HK1_bm7aIAAT4hB?format=jpg&name=large",
          "https://pbs.twimg.com/media/HKsUfoHaUAA9kag?format=jpg&name=large"
        ]
      },
      {
        date: "2026-06-15",
        people: ["reina", "aoi", "nao", "hikaru"],
        type: "live",
        title: "遅くなりましたがみんなとのお写真です🫶",
        desc: "遅くなりましたがみんなとのお写真です🫶\n\n#学マス2nd_HIF_DAY1 \n#学マス2nd_HIF_DAY2",
        images: [
          "https://pbs.twimg.com/media/HK1v_rHasAA704Z?format=jpg&name=large",
          "https://pbs.twimg.com/media/HK1v_rGaAAAfiK4?format=jpg&name=large",
          "https://pbs.twimg.com/media/HK1vwawakAAAgFp?format=jpg&name=large"
        ]
      },
      {
        date: "2026-06-14",
        people: ["aoi", "nao", "hikaru"],
        type: "live",
        title: "Re;IRIS ライブ出演",
        desc: "大好きなRe;IRIS！！☔️🌈\n\n1stライブ以来となる『雨上がりのアイリス』の衣装をまた着ることができて幸せでした✨",
        images: ["https://pbs.twimg.com/media/HKxdQsjbUAAJSvj?format=jpg&name=large"]
      },
      {
        date: "2026-06-15",
        people: ["nao", "hikaru"],
        type: "live",
        title: "ライブの思い出① 藤田ことね役 飯田ヒカルちゃん",
        desc: "2ndライブの思い出。",
        images: ["https://pbs.twimg.com/media/HK2s_U3bIAAsUpt?format=jpg&name=large"]
      },
      {
        date: "2026-06-15",
        people: ["nao", "aoi"],
        type: "live",
        title: "ライブの思い出① 花海咲季役 長月あおいちゃん",
        desc: "2ndライブの思い出。",
        images: ["https://pbs.twimg.com/media/HK2s_U3aQAAlJlb?format=jpg&name=large"]
      },
      {
        date: "2026-06-15",
        people: ["nao", "reina"],
        type: "live",
        title: "2ndライブの思い出② 篠澤広役 川村玲奈ちゃん",
        desc: "2ndライブの思い出。",
        images: ["https://pbs.twimg.com/media/HK2wqplbAAAjZhl?format=jpg&name=large"]
      },
      {
        date: "2026-06-15",
        people: ["nao", "yukari"],
        type: "live",
        title: "ライブの思い出③ 雨夜燕役 天音ゆかりちゃん",
        desc: "2ndライブの思い出。",
        images: ["https://pbs.twimg.com/media/HK2z8ZraEAAt6K1?format=jpg&name=large"]
      },
      {
        date: "2026-06-21",
        people: ["nao", "yukari"],
        type: "costar",
        title: "#みんなで学マス2nd_HIF選抜試験 で共演",
        desc: "めいさんとゆっかと3人で大盛り上がりでした！改めて、最高のステージでしたね…！",
        images: ["https://pbs.twimg.com/media/HLWBr0cbAAAlGjL?format=jpg&name=large",
          "https://pbs.twimg.com/media/HLVtut-aAAAw6T9?format=jpg&name=large"
        ]
      },
      {
        date: "2026-07-01",
        people: ["aoi", "yukari"],
        type: "radio",
        title: "#初星学園放送部 🎧",
        desc: "#初星学園放送部 🎧\nお聴きいただきありがとうございました🌟\n2ndのお話、GO MY WAY!!のお話、コミュのお話と盛りだくさんでお届けしました🎶\n咲季と燕についてたくさん語れて幸せ！！！",
        images: ["https://pbs.twimg.com/media/HMJQL1BbMAAZcft?format=jpg&name=large"]
      },
      {
        date: "2026-07-05",
        people: ["nao", "reina"],
        type: "event",
        title: "#すーかわ 昼夜2公演ありがとうございました！！",
        desc: "#すーかわ 昼夜2公演ありがとうございました！！\n\n色々な意味でドキドキしたイベントでした！\nシークレットゲストって響き、カッコ良くて好きです。\n\nうすかわ民の皆さん、目を合わせてくれてありがとうございました！！",
        images: ["https://pbs.twimg.com/media/HMdofPubUAAsNoc?format=jpg&name=large"]
      },
      {
        date: "2026-07-08",
        people: ["hikaru", "reina"],
        type: "radio",
        title: "#初星学園放送部",
        desc: "#初星学園放送部 ご視聴いただきありがとうございました〜！✨\n\nGO MY WAY!!の収録時のお話しや、ライブの裏話などお話させていただきました！☺️",
        images: ["https://pbs.twimg.com/media/HMtRJiHa4AAnFC9?format=jpg&name=large"]
      },
      {
        date: "2026-07-18",
        people: ["nao", "yukari"],
        type: "radio",
        title: "#あまハモ で共演",
        desc: "ゆっかと過ごす夏が楽しみです！改めて、ゆっかとは気が合うなと実感した配信でした！",
        images: ["https://pbs.twimg.com/media/HNe29F2bIAAHIg0?format=jpg&name=large",
          "https://pbs.twimg.com/media/HNbrk0QaYAIce3M?format=jpg&name=large",
          "https://pbs.twimg.com/media/HNalatfboAATBTj?format=jpg&name=large"
        ]
      },
      {
        date: "2026-07-19",
        people: ["hikaru", "yukari"],
        type: "costar",
        title: "#ステラソラ夏の魔王くんちゃんネル",
        desc: "ご視聴ありがとうございました✨\n\n“2度目の夏”がやってくるのが今からとっても楽しみです！☀️\n巡遊者のみんなの水着姿を堪能するぞ…！！！",
        images: ["https://pbs.twimg.com/media/HNmO15wa8AA1FQY?format=jpg&name=large",
          "https://pbs.twimg.com/media/HNmG0G5bMAAEOzD?format=jpg&name=large"
        ]
      },
      {
        date: "2026-07-20",
        people: ["aoi", "yukari"],
        type: "radio",
        title: "#初星学園HR",
        desc: "#初星学園HR ありがとうございました！\n燕の供給溢れすぎて幸せだね〜☺️💕\n\nそして明日はついに咲季のH.I.F編が実装です！\nどうか咲季を一番星にしてあげてください！！🌟",
        images: ["https://pbs.twimg.com/media/HNrBRlbawAASD8W?format=jpg&name=large"]
      },
      {
        date: "2026-08-05",
        people: ["nao", "hikaru"],
        type: "radio",
        title: "#初星学園放送部 ご視聴ありがとうございました❣️❣️",
        desc: "そして100回放送記念！！！\nおめでとうございます🎉🎉㊗️\nMCとして活躍してくれてるあーりん！！いつも本当にありがとう🎧🎙✨",
        images: [
          "https://pbs.twimg.com/media/HO9jBvtboAApMzY?format=jpg&name=large",
          "https://pbs.twimg.com/media/HPAMOGqbYAE-5gA?format=jpg&name=large",
          "https://pbs.twimg.com/media/HO9Rsd3agAALcXs?format=jpg&name=large"
        ]
      },
      {
        date: "2026-08-09",
        people: ["nao", "yukari"],
        type: "date",
        title: "バンビお誕生日おめでとう！！！！！！",
        desc: "バンビお誕生日おめでとう！！！！！！ 掴み取りたのしかったねぇん  こないだもお誕生日のお祝いでおいしいモーニング食べてきたよ 今年の夏はバンビとたくさん過ごすよ ますます素敵な一年になりますように",
        images: ["https://pbs.twimg.com/media/HPQBDedbMAACe8u?format=jpg&name=large"]
      }
,
      {
        date: "2026-08-23",
        people: ["hikaru", "aoi"],
        type: "event",
        title: "🎈#飯田ヒカル バースデーパーティ2026🍓ྀི",
        desc: "あおちゃんと一緒にお届けしました〜！✨大好きなソウルメイト🤝🏻🤝🏻お出かけもしようね！\n夜の部は天音ゆかりちゃんからのビデオメッセージが！！😭💓\nたくさん褒めてくれて本当にありがとう🥹✨\n私もまたゆっかの好きなところたくさん伝えるね🥰🥰",
        images: [
          "https://pbs.twimg.com/media/HQaVgNZboAEl_bx?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQZ37WEaQAAquz0?format=jpg&name=large"
        ]
      },
      {
        date: "2026-08-24",
        people: ["nao", "reina"],
        type: "radio",
        title: "#ウラめしや川村 ご視聴いただきありがとうございました〜！🍣",
        desc: "#ウラめしや川村 ご視聴いただきありがとうございました〜！🍣\n\nバンビと手巻き寿司...時間が本当にあっという間でめっっちゃ楽しかったしとっても美味しかったです！✨\n\nまた遊びに来てね！バンビ🥰\n(下の写真はメロバンビです。私のことを守ってくれてます。非常にメロいですね)",
        images: [
          "https://pbs.twimg.com/media/HQfNI9QbwAA-_EP?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQfNI9aaQAATL75?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQeeaVBa4AAH4he?format=jpg&name=4096x4096",
          "https://pbs.twimg.com/media/HQfZobcasAAg4AQ?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQfZobdbIAA8cHl?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQfZobPbEAAx1LG?format=jpg&name=large"
        ]
      },
      {
        date: "2026-08-16",
        people: ["nao", "yukari"],
        type: "event",
        title: "#よりらじ ネイバーズVol.2",
        desc: "第3部はいつメンのゆっかと一緒で、リラックスしまくりでした！\n会場の皆さまとも、心を通わせることができた気がします！\nたくさんのお便りありがとうございました！\nバンビの森の朗読、大変だったなぁ…\nゆっか、一緒にジム行こうね！",
        images: [
          "https://pbs.twimg.com/media/HP2KlTNa4AA6bCE?format=jpg&name=large",
          "https://pbs.twimg.com/media/HP2KlTKbAAAnaca?format=jpg&name=large",
          "https://pbs.twimg.com/media/HP2bGuPa8AA6hXR?format=jpg&name=large",
          "https://pbs.twimg.com/media/HP2bGuaaUAA5d64?format=jpg&name=large"
        ]
      },
      {
        date: "2026-08-23",
        people: ["nao", "yukari"],
        type: "event",
        title: "本日は #サシバナ ありがとうございました！",
        desc: "「ニジマス」のジャイロ小鹿になったり、カエルにだけは気をつけようと思ったり、木登りをしたくなった1日でした！\n会場の温かい皆さまに見守られながら、大好きな方々と好きなだけお話できて幸せです！",
        images: [
          "https://pbs.twimg.com/media/HQaQ6hVa4AATv6g?format=jpg&name=large",
          "https://pbs.twimg.com/media/HQY5fTPbEAAOatV?format=jpg&name=large"
        ]
      }
    ]
  }
};