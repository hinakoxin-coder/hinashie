/* =========================================================
   cast-data.js
   5人のキャスト基礎データ（プロフィール・ギャラリー・年表等の元データ）。
   cast.html と cast-relations.html の両方から読み込まれる共有ファイルです。
   ここを直せば、プロフィールページと関係年表ページの両方に反映されます。
   ========================================================= */

const castData = {
  aoi: {
    xUrl: window.HATSUBOSHI_CAST.find(person => person.id === 'aoi').xUrl,
    name: "長月 あおい (Aoi Nagatsuki)", role: "花海咲季 役",
    birthday: "3月30日", origin: "三重県", agency: "アミュレート",
    icon: "https://cimg.kgl-systems.io/camion/files/famitsu/7152/a2305db1d8d6da00d9e27caeca9155dce.jpg?x=767",
    bioHtml: `
      <h3>人物・エピソード</h3>
      <ul>
        <li><b>努力家のエピソード：</b>大学と養成所（SAY YOU LAB）を両立。「1年間修行僧のように燃えていた」という先輩の言葉を受け、自らを極限まで追い込める環境でスキルを磨いた。</li>
        <li><b>趣味・嗜好：</b>大のハロプロ好き（鈴木愛理、アンジュルム、Juice=Juiceなど）。また年間140杯ほど食べる無類のかき氷好き。特技はピアノやラテアート。花海咲季本人にも負けないくらい負けず嫌いな性格で、気の強いアイドルが大好きだという。</li>
        <li><b>咲季を演じる上で大切にしていること：</b>言葉はツンツンしていても根はまっすぐで素直、というバランスを大事に演じている。妹・佑芽への複雑な感情も、自身にも妹がいることから深く共感しながら表現しているという。</li>
      </ul>
      <h3>🎮 主な出演ソシャゲ・アニメ作品</h3>
      <ul>
        <li><b>『学園アイドルマスター』</b>花海咲季 役</li>
        <li><b>『原神』</b>プルーネ 役（ショートアニメ「燼中歌」リリー 役）</li>
        <li><b>『刻のイシュタリア』</b>チチル 役</li>
        <li><b>『アッシュエコーズ』</b>ミティア 役</li>
      </ul>
    `,
    gallery: [
      "https://pbs.twimg.com/media/GrzJ_EKWsAA6X8q.jpg",
      "https://pbs.twimg.com/media/HFoAmuUakAIu9_J.jpg",
      "https://pbs.twimg.com/media/G2j2k-NasAA4hK1.jpg",
      "https://pbs.twimg.com/media/HCPnqq3a4AAZesZ.jpg",
      "https://pbs.twimg.com/media/G8DPEZrbUAAzSoq.jpg",
      "https://pbs.twimg.com/media/Gsg7NFab0AEoaJd.jpg",
      "https://pbs.twimg.com/media/HNrBRlSbgAAp-Pc.jpg",
      "https://pbs.twimg.com/media/GzghftYagAAYMfq.jpg",
      "https://pbs.twimg.com/media/Gz2dvYwbYAEr5hO.jpg",
      "https://vvstore.jp/html/upload/save_image/5056636/0518183720_6a0addd01a8a8.jpg",
      "https://pbs.twimg.com/media/G4fCo-gbcAANrd8.jpg:large",
      "https://pbs.twimg.com/media/G2OxuhAaIA0nS_0.jpg",
      "https://pbs.twimg.com/media/GwyobnSaQAAYCAk?format=webp&name=medium",
      "https://pbs.twimg.com/media/G8c7MeLaAAAGald?format=jpg&name=large",
      "https://pbs.twimg.com/media/GsXQSPeaoAAOlEo?format=jpg&name=large",
      "https://pbs.twimg.com/media/G1XveotbsAA-wl-?format=jpg&name=large",
      "https://pbs.twimg.com/media/G-cH_ZIaQAELnuq?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HEFZHica8AAixMD?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HCAG1oXaMAINsBC?format=jpg&name=large",
      "https://pbs.twimg.com/media/GyT2rkSa4AcOocZ?format=jpg&name=large",
      "https://pbs.twimg.com/media/HFb-LLya8AIAJZV?format=jpg&name=large",
      "https://pbs.twimg.com/media/HKgb5aKaIAA4Xhv?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQI_foobsAAl4ox?format=jpg&name=large"
    ],
    links: [
      { sub: "Official X", name: "長月あおい 公式X (Twitter)", url: window.HATSUBOSHI_CAST.find(person => person.id === 'aoi').xUrl },
      { sub: "YouTube", name: "長月あおいの Streaming Club", url: "https://www.youtube.com/playlist?list=PLiLe0DLQBt5fZPSyHAgyzR04eiCmLjOPP" },
      { sub: "Program X", name: "長月あおいの『お世話係に転生しました』", url: "https://x.com/ngtk_itagochi" }
    ]
  },
  nao: {
    xUrl: window.HATSUBOSHI_CAST.find(person => person.id === 'nao').xUrl,
    name: "小鹿 なお (Nao Ojika)", role: "月村手毬 役",
    birthday: "8月9日", origin: "愛知県名古屋市", agency: "アイムエンタープライズ",
    icon: "https://pbs.twimg.com/profile_images/1883125052536918016/prDEHxXp_400x400.jpg",
    bioHtml: `
      <h3>人物・エピソード</h3>
      <ul>
        <li><b>子供時代の性格：</b>目つきが悪く「にらんでいる」と誤解されがちで、引っ込み思案な一面もあった。夕方アニメの曲が好きで、幼い頃からアニソンをよく聴いていたという。</li>
        <li><b>特技と音楽のルーツ：</b>特技はダンス（高校時代ダンス部）。ライブパフォーマンスの多いアイマスシリーズの大きな強みとなっている。SCANDAL、SPYAIR、THE ORAL CIGARETTESなどのロックバンドを好み、方言は名古屋弁。</li>
        <li><b>愛称：</b>「バンビちゃん」という愛称は、同じ事務所の先輩・村井美里と初めて会った際に苗字からつけられたもの。</li>
        <li><b>趣味：</b>YouTube鑑賞。</li>
      </ul>
      <h3>🎮 主な出演ソシャゲ・アニメ作品</h3>
      <ul>
        <li><b>『学園アイドルマスター』</b>月村手毬 役</li>
        <li><b>アニメ『魔法の姉妹ルルットリリィ』</b>野々山流 / ましゅールル 役</li>
        <li><b>『ゴーストコンサート : missing Songs』</b>西園寺楓 役</li>
        <li><b>アニメ『疑似ハーレム』</b>史郎 役</li>
        <li><b>アニメ『悪役令嬢なのでラスボスを飼ってみました』</b>リボン 役</li>
      </ul>
    `,
    videoGallery: {
      heading: "ルルのキャラクター紹介（TVアニメ『魔法の姉妹ルルットリリィ』）",
      items: [
        { title: "ましゅールル「Little singing bird」", id: "PrepCmXdyW8" },
        { title: "ルルットリリィ「Calling」", id: "iPkHSnxzvdY" },
        { title: "ルルットリリィ「マジカルランデブー」", id: "P9ZXBIkmZps" }
      ]
    },
    gallery: [
      "https://pbs.twimg.com/media/HAyqZF3acAALj18.jpg",
      "https://pbs.twimg.com/media/GsRvpKIbIAA2rQ0.jpg",
      "https://pbs.twimg.com/media/HKIaMJWbwAA7Uo0.jpg",
      "https://pbs.twimg.com/media/HOPLv-wa0AAKrqv.jpg",
      "https://pbs.twimg.com/media/HEGkEU_boAEB4II.jpg",
      "https://pbs.twimg.com/media/Gx3k-GRbsAUFYPH.jpg",
      "https://pbs.twimg.com/media/HGWtHjrbMAA8jKF.jpg",
      "https://pbs.twimg.com/media/G9esoplbwAAjnyV.jpg",
      "https://pbs.twimg.com/media/G33iM-iXIAA_jU_.jpg",
      "https://pbs.twimg.com/media/G8nh6fKbMAEtMmP.jpg",
      "https://pbs.twimg.com/media/G9odJsPagAAoD_o.jpg",
      "https://pbs.twimg.com/media/HOzbo-NbUAA7SxJ?format=jpg&name=large",
      "https://pbs.twimg.com/media/HG5-Cbbb0AAoSSg.jpg",
      "https://pbs.twimg.com/media/GND32QKbEAAaTPp?format=jpg&name=large",
      "https://pbs.twimg.com/media/GH6PNrUakAANezr?format=jpg&name=large",
      "https://pbs.twimg.com/media/GbTgzKyaMAA6KK2?format=jpg&name=large",
      "https://pbs.twimg.com/media/GcluLSdbwAAUEE8?format=jpg&name=large",
      "https://pbs.twimg.com/media/G3yoJItXcAAnVdK?format=jpg&name=large",
      "https://pbs.twimg.com/media/GND8-DBboAA_GtC?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPSdTWRbwAEPRIl?format=jpg&name=large",
      "https://pbs.twimg.com/media/HMCrIUsWsAAutSL?format=jpg&name=large",
      "https://pbs.twimg.com/media/HMdofOqbIAAeo7x?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPG4E2jacAAZ31j?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPvv71rb0AA5Ny0?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQfZobUbMAA0l1m?format=jpg&name=large"
    ],
    links: [
      { sub: "Official X", name: "小鹿なお 公式X (Twitter)", url: window.HATSUBOSHI_CAST.find(person => person.id === 'nao').xUrl },
      { sub: "Program X", name: "小鹿さん!辞令です!", url: "https://x.com/Ojicompany_ch" }
    ]
  },
  hikaru: {
    xUrl: window.HATSUBOSHI_CAST.find(person => person.id === 'hikaru').xUrl,
    name: "飯田 ヒカル (Hikaru Iida)", role: "藤田ことね 役",
    birthday: "8月28日", origin: "福岡県", agency: "ラクーンドッグ",
    icon: "https://www.raccoon-dog.co.jp/talent/talentpic/r18.jpg",
    bioHtml: `
      <h3>人物・エピソード</h3>
      <ul>
        <li><b>『アイマス』との出会い：</b>小学生の頃、寝つけない夜にたまたま観たTVアニメ『アイドルマスター』にハマったのがきっかけ。特に高槻やよいが大好きで、作中の“もやし炒め”に憧れて1週間もやしばかり食べていたという逸話も。『シンデレラガールズ』の双葉杏も大のお気に入り。</li>
        <li><b>趣味・特技：</b>趣味は歌うこと、写真を撮ること、料理。特技は歌唱と食レポ。方言は博多弁。</li>
        <li><b>ことねを演じる上で：</b>プロフィール通り“猫被り”な一面がある一方、実は素直に感情が出やすい子でもあると捉え、親愛度の高いシーンでは台本の濁点の多さを手がかりに“素のことね”を丁寧に演じ分けている。</li>
      </ul>
      <h3>🎮 主な出演ソシャゲ・アニメ作品</h3>
      <ul>
        <li><b>『学園アイドルマスター』</b>藤田ことね 役</li>
        <li><b>『ステラソラ』</b>魔王ちゃん 役</li>
        <li><b>アニメ『君は冥土様。』</b>横谷李恋 役</li>
        <li><b>『空の軌跡 the 1st』</b>ティータ・ラッセル 役</li>
        <li><b>『艦隊これくしょん -艦これ-』</b>玉波 役</li>
        <li><b>『ヘブンバーンズレッド』</b>ひとよ 役</li>
        <li><b>『マギアレコード 魔法少女まどか☆マギカ外伝』</b>遊狩ミユリ 役</li>
      </ul>
    `,
    gallery: [
      "https://pbs.twimg.com/media/HAy228kaAAoiEQb.jpg",
      "https://pbs.twimg.com/media/HCU_K3xakAAxAE7.jpg",
      "https://pbs.twimg.com/media/HKNtloVbcAAuM5p.jpg",
      "https://pbs.twimg.com/media/GzcQ6c9WEAA4pJw.jpg",
      "https://pbs.twimg.com/media/HF8_5y0bEAAlt_K.jpg",
      "https://pbs.twimg.com/media/HFwajy8bYAEl5I7.jpg",
      "https://pbs.twimg.com/media/G5oHezuacAIvtz6.jpg",
      "https://shop.gekirock.com/upload/save_image/03b8038bf6172df67869001bb239214e282d787b.jpg",
      "https://pbs.twimg.com/media/HOkAQ2iaUAExJzv?format=webp&name=medium",
      "https://pbs.twimg.com/media/G6WiX0obsAAI_SG.jpg",
      "https://pbs.twimg.com/media/HDimo2pboAAzhvj.jpg",
      "https://pbs.twimg.com/media/HFs1dTzbEAAs9YL.jpg",
      "https://pbs.twimg.com/media/HEqyrGHboAA14-j.jpg",
      "https://pbs.twimg.com/media/HIvpq8EbAAAI-zk?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HHdug28awAAx15E?format=jpg&name=large",
      "https://pbs.twimg.com/media/G5-tioLbkAEI331?format=jpg&name=medium",
      "https://pbs.twimg.com/media/GrrWS1IXAAAd_dE?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HC0J1-8bQAAkWYf?format=jpg&name=large",
      "https://pbs.twimg.com/media/GziUYylbkAEFz7w?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HPm4ybobUAAVtGq?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQkB8TTa4AE5Q7C?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQkRmBcagAEDnBO?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPctijXbEAA_-6V?format=jpg&name=large",
      "https://pbs.twimg.com/media/HOtq_O8awAAfDVS?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQUuhvvaYAAUjoz?format=jpg&name=large",
      "https://pbs.twimg.com/media/HDgEH5_bIAANyIl?format=jpg&name=large",
      "https://pbs.twimg.com/media/HBv-7bVa0AA391h?format=jpg&name=large",
      "https://pbs.twimg.com/media/GuXsMb3bsAEDyk4?format=jpg&name=large"
    ],
    links: [
      { sub: "Official X", name: "飯田ヒカル 公式X (Twitter)", url: window.HATSUBOSHI_CAST.find(person => person.id === 'hikaru').xUrl },
      { sub: "Program X", name: "飯田ヒカルのヒカROOM", url: "https://x.com/iidahikaroom" }
    ]
  },
  reina: {
    xUrl: window.HATSUBOSHI_CAST.find(person => person.id === 'reina').xUrl,
    name: "川村 玲奈 (Reina Kawamura)", role: "篠澤広 役",
    birthday: "1月6日", origin: "大阪府", agency: "アイムエンタープライズ",
    icon: "https://pbs.twimg.com/profile_images/1846183743440277504/0EYJ7rye_400x400.jpg",
    bioHtml: `
      <h3>人物・エピソード</h3>
      <ul>
        <li><b>音楽の好み：</b>幼い頃は韓国アイドル（KARA、少女時代）が好きで姉と一緒に歌って踊っていた。今は乃木坂46の大ファンでライブに何度も参戦するほか、宇多田ヒカルやONE OK ROCKも好み、ライブにも参加している。中学時代は部活でトランペットを3年間担当。</li>
        <li><b>キャラクターの魅力：</b>感情をあまり表に出さない広を演じるにあたり、「自分のことを他人のように話す」ようなローテンションの演技を音響監督とすり合わせながら作り上げた。実生活とは正反対の性格だからこそ演じる楽しさがあると語る。</li>
        <li><b>人物像：</b>関西出身ならではの気さくで親しみやすい一面を持ちながら、作品の収録やライブには極めて真摯でストイックに向き合う姿勢が高く評価されている。体力にはあまり自信がないが、ダンス自体は昔から好きでよく踊っていたという。</li>
      </ul>
      <h3>🎮 主な出演ソシャゲ・アニメ作品</h3>
      <ul>
        <li><b>『学園アイドルマスター』</b>篠澤広 役</li>
        <li><b>アニメ『メダリスト』</b>海月和香 役</li>
        <li><b>『白猫プロジェクト NEW WORLD'S』</b>ヴィオ・アヴニエイル 役</li>
        <li><b>『けものフレンズ3』</b>セグロジャッカル 役</li>
        <li><b>『共闘ことばRPG コトダマン』</b>タカラブニャン 役</li>
      </ul>
    `,
    gallery: [
      "https://pbs.twimg.com/media/HAzaAnpbsAAoYW1.jpg",
      "https://pbs.twimg.com/media/HCVEbtsbwAAwsgq.jpg",
      "https://pbs.twimg.com/media/G1XyR9GbUAAeJns.jpg",
      "https://pbs.twimg.com/media/G1SrHZ5bQAcS2Ot.jpg",
      "https://pbs.twimg.com/media/HKIebpqagAAz-w0.jpg",
      "https://pbs.twimg.com/media/G9eBMg3aIAA-yaX.jpg",
      "https://pbs.twimg.com/media/G8nZ-aAaEAACvqJ.jpg",
      "https://pbs.twimg.com/media/HDifTf0bYAAgApV.jpg",
      "https://pbs.twimg.com/media/HNRi3rtaMAAlf3G.jpg",
      "https://pbs.twimg.com/media/G-oAgf-bwAAjWPi.jpg",
      "https://pbs.twimg.com/media/G9gXcaYaYAIZPGf.jpg",
      "https://pbs.twimg.com/media/HFiFbl8awAATb_v.jpg",
      "https://pbs.twimg.com/media/HGLu9nQbsAAP29A.jpg",
      "https://pbs.twimg.com/media/GzcqTiPaMAAkNcW.jpg",
      "https://pbs.twimg.com/media/HG_W-uHbAAEeeAi.jpg",
      "https://pbs.twimg.com/media/Gsceto5bIAARopV.jpg",
      "https://pbs.twimg.com/media/G3YyOxmbEAAliBk?format=jpg&name=medium",
      "https://pbs.twimg.com/media/GxB_SiQbAAADvx0?format=jpg&name=large",
      "https://pbs.twimg.com/media/Gj02-rJaIAA30Vq?format=jpg&name=large",
      "https://pbs.twimg.com/media/Gh5ifYhaEAA5x_J?format=jpg&name=large",
      "https://pbs.twimg.com/media/G8xzgLdaQAA69Jc?format=jpg&name=large",
      "https://pbs.twimg.com/media/HA3YY36bwAA8hbY?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPMhMZiboAE_OZM?format=jpg&name=large",
      "https://pbs.twimg.com/media/HMy4-jebUAAOUnk?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPDGUkDaoAAwYLj?format=jpg&name=large",
      "https://pbs.twimg.com/media/HP1B-pxbkAApZUw?format=jpg&name=large",
      "https://pbs.twimg.com/media/HQZ4hbUakAARL2e?format=jpg&name=large"
    ],
    links: [
      { sub: "Official X", name: "川村玲奈 公式X (Twitter)", url: window.HATSUBOSHI_CAST.find(person => person.id === 'reina').xUrl },
      { sub: "Program X", name: "川村玲奈のすーかわ", url: "https://x.com/su_kawa_vg" },
      { sub: "Program X", name: "川村玲奈のウラめしや", url: "https://x.com/Kawaurameshiya" }
    ]
  },
  yukari: {
    xUrl: window.HATSUBOSHI_CAST.find(person => person.id === 'yukari').xUrl,
    name: "天音 ゆかり (Yukari Amane)", role: "雨夜燕 役",
    birthday: "11月4日", origin: "神奈川県", agency: "リマックス",
    icon: "https://prcdn.freetls.fastly.net/release_image/25577/735/25577-735-77f6e35ac94bcb082c25a0656f67a9aa-1801x2700.jpg?width=1950&height=1350&quality=85%2C65&format=jpeg&auto=webp&fit=bounds&bg-color=fff",
    bioHtml: `
      <h3>人物・エピソード</h3>
      <ul>
        <li><b>音楽的バックボーン：</b>3歳からヴァイオリンとピアノ、5歳からバレエを習い、クラシック声楽のコンクールでも優勝多数という本格派。東京藝術大学声楽科出身で、ミュージカル女優を志していた時期もある。</li>
        <li><b>趣味：</b>城郭巡り、ピアノ、着付け、ヘアアレンジ。歴史好きが高じて石田三成を推しているという一面も。</li>
        <li><b>人柄：</b>礼儀正しく誠実な人柄が滲み出るトークや振る舞いが特徴で、アイドルと共に成長していく姿が多くのプロデューサーから温かく応援されている。</li>
      </ul>
      <h3>🎮 主な出演ソシャゲ・アニメ作品</h3>
      <ul>
        <li><b>『学園アイドルマスター』</b>雨夜燕 役</li>
        <li><b>『ステラソラ』</b>グレイ 役</li>
        <li><b>『原神』</b>アマウタ 役</li>
        <li><b>『ゼンレスゾーンゼロ』</b>儀降 役</li>
        <li><b>『Heaven Burns Red』</b>大島母 役</li>
        <li><b>『けものフレンズ3』</b>ドルドン 役</li>
        <li><b>『東方LostWord』</b>水橋パルスィ 役など</li>
      </ul>
    `,
    gallery: [
      "https://rts-pctr.c.yimg.jp/BgIFgYJGVIVv8u0nVJvw8B2FauAYMF4jOP5zFJAV4i6hjVpND1OjWZ7RVcmujne-_7z_VAIyErhVrgCqcX9qM9Q-kgw94o2uSz70CirGqrRVySl1owxvHmwoDhMc4LHfha5Z41sicZNJrCX3Coh0X4oAXWV2vPw7rrlMVcvKaf2GmP4Nm_GTx8lVduwpX_UQaO_uWQpQesTerOrqACy-gw==",
      "https://pbs.twimg.com/media/HKNkwrQacAE1OYv.jpg:large",
      "https://pbs.twimg.com/media/HCPjySRbEAAnm9L.jpg",
      "https://pbs.twimg.com/media/HKwX_ZLa4AEVaOa.jpg",
      "https://pbs.twimg.com/media/HBKNXJ0akAEBXWI.jpg",
      "https://pbs.twimg.com/media/HLa1hAvbIAAFBmr.jpg",
      "https://seigura.com/wp-content/uploads/2025/11/DSF0022_re.jpg",
      "https://pbs.twimg.com/media/HMdZn5GaIAETA0s.jpg",
      "https://pbs.twimg.com/media/HNrBMbua8AABc8L.jpg",
      "https://pbs.twimg.com/media/HOhb2apaIAAX7MS.jpg",
      "https://pbs.twimg.com/media/HD3I2kvbsAAuc0E.jpg",
      "https://pbs.twimg.com/media/G1xNSg1aYAA67eV.jpg",
      "https://pbs.twimg.com/media/G9oXWUDbwAEbfHq?format=jpg&name=large",
      "https://pbs.twimg.com/media/HCKZPA2bIAAXdMO?format=jpg&name=large",
      "https://pbs.twimg.com/media/HLatHG9bcAA8PWq?format=jpg&name=4096x4096",
      "https://pbs.twimg.com/media/HCZFEBqb0AAYLyr?format=jpg&name=large",
      "https://pbs.twimg.com/media/HDsVx91aEAA7zHp?format=jpg&name=large",
      "https://pbs.twimg.com/media/HOhOVAWaYAA65it?format=jpg&name=large",
      "https://pbs.twimg.com/media/HPuiiWEa4AAow9k?format=jpg&name=large"
    ],
    links: [
      { sub: "Official X", name: "天音ゆかり 公式X (Twitter)", url: window.HATSUBOSHI_CAST.find(person => person.id === 'yukari').xUrl },
      { sub: "Program X", name: "天音ゆかりのあまねくハーモニー", url: "https://x.com/amaneku_harmony" },
      { sub: "Program X", name: "縁結びのゆかり様", url: "https://x.com/yukarisama_en" }
    ]
  }
};