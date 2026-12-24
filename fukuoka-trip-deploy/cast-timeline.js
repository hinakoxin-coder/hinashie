/* =========================================================
   cast-timeline.js
   各キャストの年表（縦型タイムライン）データと描画処理。
   情報は各キャストの公式インタビュー記事（ファミ通.com、リスアニ！WEB、
   声優グランプリ「声優図鑑」、Wikipediaなど）をもとに要約・再構成したもの。
   誤りが見つかった場合は随時修正してください。
   ========================================================= */

const castTimelineData = {
  aoi: {
    sourceNote: "参考：ファミ通.com『学マス』長月あおいさんインタビュー(2024.06.09)、リスアニ！WEB「学園アイドルマスター」長月あおいインタビュー各回、excite.co.jp、Wikipedia「長月あおい」ほか",
    events: [
      {
        date: "幼少期",
        title: "『プリキュア』に夢中になる",
        desc: "プリキュアシリーズが大好きで、将来は自分もプリキュアの一員になれると信じていたという幼少期を過ごす。小学校卒業の頃には、将来プリキュアの声優や関連の舞台に立ちたいと公言するほどだった。"
      },
      {
        date: "小学校時代",
        title: "父のスマホで『アイドルマスター』に触れる",
        desc: "父から譲り受けた携帯電話で『アイドルマスター シンデレラガールズ』のアプリに出会い、声優という仕事を明確に意識するきっかけになる。",
        detail: "本人いわく、声優を志すきっかけになった作品こそが『アイマス』シリーズ。以来ずっと『アイマス』が生活の一部になっていたという。特に好きになったアイドルは前川みくで、そのほか奄美春香や水瀬伊織のことも気に入っていたという。"
      },
      {
        date: "進路選択期",
        title: "声優養成所「SAY YOU LAB」へ入所",
        desc: "先輩声優へのインタビュー記事に感銘を受け、大学に通いながら声優を目指せる養成所SAY YOU LABに入所。周囲と違い事前準備がほとんどない状態からのスタートで、養成所生活は焦りの連続だったという。"
      },
      {
        date: "養成所生の頃",
        title: "『学園アイドルマスター』オーディションに合格",
        milestone: true,
        desc: "まだ事務所に所属していない養成所生の時期に『学マス』のオーディションを受験。テープ審査、スタジオオーディションを経て、花海咲季役の合格を勝ち取る。",
        detail: "テープオーディションの合格通知からスタジオオーディションまで1ヵ月以上あったが、その間ずっと咲季のことばかり考え、台本を一言一句暗記するほど読み込んだという。最終審査は「カメラテスト」と説明されており、案内された控室で総合プロデューサー・小美野日出文氏の著書を読み込んでいたところ、制作陣がドアを開けて合格を伝えるサプライズ演出だった。あまりに突然で状況が飲み込めず、思わず自己紹介をしてしまい、もう一度説明を受けてようやく実感して号泣したという。なお、この最終審査で合格が発表された当日は、同じく合格したばかりの小鹿なお（月村手毬役）・飯田ヒカル（藤田ことね役）と控室が隣り合っていたことが飯田のインタビューでも語られており、3人はほぼ同じタイミングで運命の合格を勝ち取っている。3人がキャストとして正式に世に発表されたのは2024年3月5日の新ブランド発表会だった。"
      },
      {
        date: "合格直後",
        title: "初収録曲『Fighting My Way』に苦戦、コミュ第1話は6時間かけて収録",
        desc: "経験も実力もまだ足りない中で臨んだ最初の収録は難航し、大きな壁にぶつかる。アイドルコミュ第1話はスタッフと話し合いながら6時間ほどかけて収録した。",
        detail: "咲季の“熱量の高さ”をどう表現すればよいか掴めず苦戦。当初は高飛車なツンデレとして演じていたが、負けん気やアイドルへの強い気持ちゆえのツンツンした態度なのだと理解してから演じやすくなったという。あまりに悩んだ末、他の収録を終えたあとで改めて第1話を録り直したというエピソードも。"
      },
      {
        date: "2026年（#STEP3）",
        title: "再起する咲季を歌う「Wildest Flower」に挑む",
        desc: "妹・佑芽に初めて敗北し、そこから再起していく咲季を描いた新ソロ曲「Wildest Flower」をレコーディング。これまでとは違う“折れたまま前を向く”強さの表現に挑戦した。",
        detail: "仮歌はキーがさらに高かったが、成長した咲季の雰囲気に合わせてスタッフと相談しキーを下げたという。ウィスパー気味の落ち着いたラップと、明るく強気なラップの緩急づけにもこだわり、何パターンも歌い分けて収録した。"
      },
      {
        date: "ターニングポイント",
        title: "「桜フォトグラフ」で表現の幅が広がる",
        desc: "しっとりした楽曲をほとんど歌ってこなかった中、「桜フォトグラフ」のレコーディングで「“咲季だからこの音”に縛られなくていい」とディレクションを受け、自由な表現を解放できたという、本人にとってのターニングポイントとなった一曲。"
      },
      {
        date: "現在",
        title: "アミュレート所属、花海咲季役として活動中",
        desc: "『学園アイドルマスター』のセンターキャラクター・花海咲季役として、小鹿なお・飯田ヒカルとのユニット「Re;IRIS」の楽曲やライブなど幅広く活動を続けている。"
      }
    ]
  },

  nao: {
    sourceNote: "参考：ファミ通.com『学マス』小鹿なおさんインタビュー(2024.06.09)、seigura.com「声優図鑑」小鹿なお回、Wikipedia「小鹿なお」ほか",
    events: [
      {
        date: "幼少期〜学生時代",
        title: "人前での表現が好きな子供時代",
        desc: "学芸会などで人前に立ち自分を表現することを好み、セリフの多い役にも自ら進んで挑戦するタイプだった。"
      },
      {
        date: "中学生の頃",
        title: "アニメを通じて声優という仕事を意識",
        desc: "将来の夢がはっきりしなかった時期に、アニメという媒体を通じて声優という職業に出会う。演技と歌の両方に関われる仕事として強く惹かれていった。"
      },
      {
        date: "高校1年〜",
        title: "日本ナレーション演技研究所（日ナレ）名古屋校に入所",
        desc: "声優科のある専門高校への進学も検討したが、両親と相談のうえ一般高校に進学。在学中に日ナレ名古屋校へ通い始め、声優を目指す準備を始める。"
      },
      {
        date: "高校3年〜大学進学時",
        title: "事務所オーディションに合格し上京",
        milestone: true,
        desc: "高校卒業を控えた時期に企画会社の所属オーディションに合格。大学進学と同時に上京し、2019年4月よりアイムエンタープライズ所属のプロ声優としての活動をスタートさせる。",
        detail: "両親からは「上京して3年以内に結果が出せなければ夢を諦めて就職する」という条件を提示されており、この期限がのちの学園アイドルマスターのオーディションに挑む際の大きなプレッシャーにもなったという。"
      },
      {
        date: "2020年代前半",
        title: "コロナ禍でレギュラー出演の機会が少ない時期",
        desc: "新型コロナウイルス流行の影響で個人収録が中心となり、先輩たちとの現場交流の機会がなかなか得られない時期が続いた。"
      },
      {
        date: "オーディション期",
        title: "『学園アイドルマスター』月村手毬役に抜擢",
        milestone: true,
        desc: "花海咲季・藤田ことね役も含めたオーディションを経て、月村手毬役を獲得。合格発表はドッキリ形式で行われ、正式なキャスト発表は2024年3月5日の新ブランド発表会だった。",
        detail: "スタジオオーディションでは手毬役として呼ばれ、その後追加で有村麻央の原稿も渡されてテストを受けたという。台詞の半分以上がモノローグという難役に苦戦する中、音響監督から「見た目はクールだが中身はチワワのように臆病な子」と手毬像を教えられ、自身の子供時代と重なると強く共感。最終審査は「追加のカメラテスト」と説明されたサプライズ形式で、控室で待機していたところ制作陣が駆け込んできて合格を伝えられ、理解が追いつかないまま満面の笑顔で祝福されたという。落ち着いてクールに見えて内に本音を抱える難しいキャラクター表現に苦労しつつも、幼少期の自分と重なる部分があり演技に取り組みやすかったと語っている。ソロ曲『Luna say maybe』では、冒頭の「あのね。」と結びの「あのね、」の句読点の違いに手毬の成長を込めて丁寧に歌ったというエピソードも。"
      },
      {
        date: "2026年",
        title: "TVアニメ『魔法の姉妹ルルットリリィ』に初の主演級で出演",
        desc: "初めてテレビアニメで主演級のキャラクター「ルル（ましゅールル／ルルットリリィ）」を担当し、活動の幅を広げている。詳しい映像は下のボタンから見ることができる。"
      },
      {
        date: "現在",
        title: "アイムエンタープライズ所属、月村手毬役として活動中",
        desc: "『学園アイドルマスター』月村手毬役のほか、『東方LostWord』東風谷早苗役、『勝利の女神：NIKKE』アイン役、『けものフレンズ3』カニクイアライグマ役など、多数のソシャゲ・アニメ作品でも活躍中。"
      }
    ]
  },

  hikaru: {
    sourceNote: "参考：ファミ通.com『学マス』飯田ヒカルさんインタビュー(2024.06.09)、seigura.com「声優図鑑」飯田ヒカル回、Wikipedia「飯田ヒカル」ほか",
    events: [
      {
        date: "幼少期",
        title: "幼馴染の祖母の一言がきっかけに",
        desc: "将来の夢が漠然としていた中、幼馴染の祖母から「声が可愛いから声優になれる」と言われたことで、初めて声優という職業を意識するようになる。"
      },
      {
        date: "中学・高校時代",
        title: "演劇部のある学校へ進学",
        desc: "早くから目標を定め、演技の基礎を積むために演劇部のある中学・高校へ進学。ただし自信のなさから、なかなか外部オーディションには挑戦できなかったという。"
      },
      {
        date: "2017年",
        title: "「声優スタジアム2017」で準グランプリ獲得",
        milestone: true,
        desc: "高校3年生の時に福岡で開催されたオーディション企画に軽い気持ちで参加したところ準グランプリを受賞。これが本格的に声優を目指す決心につながった。"
      },
      {
        date: "上京後",
        title: "掛け持ちアルバイトで生活費を工面",
        desc: "経済的な支援を受けない方針のもと、上京後は複数のアルバイトを掛け持ちしながら生活。時給を優先して仕事を選んだため、体力的に厳しい時期も多かったと振り返っている。"
      },
      {
        date: "2019年8月",
        title: "プロ・フィット声優養成所を経てデビュー",
        milestone: true,
        desc: "プロ・フィット声優養成所を卒業し、プロ・フィット所属の声優としてデビュー。"
      },
      {
        date: "2022年4月1日",
        title: "ラクーンドッグへ移籍",
        desc: "所属していたプロ・フィットがマネジメント事業を終了したことに伴い、ラクーンドッグへ移籍して新たな環境で活動を続ける。"
      },
      {
        date: "オーディション期",
        title: "『学園アイドルマスター』藤田ことね役に抜擢",
        milestone: true,
        desc: "過去に何度も『アイマス』シリーズのオーディションを受けては涙を飲んでおり、今回も「受かるか分からないが全力でやろう」という気持ちで挑戦。合格発表はドッキリ形式で行われ、正式発表は2024年3月5日の新ブランド発表会だった。",
        detail: "面談では「仕事・お金・人との関係性で一番大事なものは？」という質問にことねらしく「お金も好き」と正直に回答したという。合格発表の日は「3次審査がある」と急に知らされて驚き、会場でたまたま小鹿なお（月村手毬役）・長月あおい（花海咲季役）の楽屋を見かけ、当時は自分と同じことね役の候補者のものだと思い込みライバル視していたが、実際には2人も同じ日に別の役でサプライズ合格発表を受けていたのだった。控室の机に置かれていた元総合プロデューサーの著書を手に取った瞬間、スタッフが「おめでとうございます！」となだれ込んできて合格を知らされ、放心状態のまま涙も出ないほど驚いたという。合格直後にはことねのデビュー曲『世界一可愛い私』も聴かせてもらい、感激のあまり泣いたと語っている。"
      },
      {
        date: "収録エピソード",
        title: "3段階のパフォーマンスで“成長することね”を表現",
        desc: "『学マス』独自のシステムに合わせ、体力が落ちて息切れする1段階目、アイドルらしく“きゅるん”とした2段階目、全力で楽しむ3段階目と、歌い方を変化させて演じ分けた。"
      },
      {
        date: "現在",
        title: "ラクーンドッグ所属、藤田ことね役として活動中",
        desc: "『学園アイドルマスター』藤田ことね役のほか、『プリンセスコネクト！Re:Dive』ルルィ役、『マギアレコード』遊狩ミユリ役、『艦隊これくしょん』玉波役、『ヘブンバーンズレッド』ひとよ役など、幅広い作品で活躍中。"
      }
    ]
  },

  reina: {
    sourceNote: "参考：リスアニ！WEB「学園アイドルマスター」川村玲奈インタビュー各回、seigura.com「声優図鑑」川村玲奈回、Wikipedia「川村玲奈」ほか",
    events: [
      {
        date: "幼少期〜学生時代",
        title: "少年漫画とアイドルに親しんだ子供時代",
        desc: "少女漫画よりも王道の少年漫画を好んで読んでいたほか、学生時代は韓国アイドルグループのパフォーマンスにも夢中になり、歌やダンスへの憧れを育んでいった。幼い頃からKARAや少女時代をよく聴き、姉と一緒に振り付けを真似して歌って踊っていたという。"
      },
      {
        date: "きっかけ",
        title: "ラジオで声優という仕事に興味を持つ",
        desc: "作品出演時の演技と普段の声のギャップに新鮮さを感じたことがきっかけで、声優という職業に関心を持つようになる。"
      },
      {
        date: "高校2年〜",
        title: "日本ナレーション演技研究所に入所",
        desc: "高校入学時にはかなわなかった養成所通いを、高校2年から実現。基礎科・本科・研修科と計3年間在籍する。"
      },
      {
        date: "養成所卒業後",
        title: "一度の不合格を経て事務所オーディションに合格",
        milestone: true,
        desc: "最初の企画会社オーディションでは不合格だったが、あきらめずにもう1年挑戦を続け、4年目にしてついに合格。プロ声優としての一歩を踏み出す。"
      },
      {
        date: "2020年4月1日",
        title: "アイムエンタープライズ所属",
        desc: "アイムエンタープライズに所属し、本格的に声優としての活動を開始する。"
      },
      {
        date: "2024年3月27日",
        title: "『学園アイドルマスター』篠澤広役に抜擢",
        milestone: true,
        desc: "声優として初めてオーディションを通じて勝ち取った配役として、篠澤広役の抜擢が発表される。",
        detail: "1次のテープオーディションでは合格の可能性を高めるため6人のアイドル全員の演技に挑戦し、その中でも篠澤広の演技の評価が特に高かったという。2次のスタジオオーディションでは経験不足から複数のディレクションにうまく対応できず苦戦し、一度は落選したと思い込むほど落ち込んで現場を後にしたが、後日マネージャーからの電話で合格を知らされた。もともとキャラクターと共通点は少ないと感じていたが、演じることを通じて自分の声や演技への評価を得られたことが、声優としての自信につながったと語っている。"
      },
      {
        date: "1stシングル期",
        title: "長谷川白紙が手がける難曲「光景」に挑む",
        desc: "合格連絡の数日後に届いたソロ曲『光景』の資料は、当時さらに独特な雰囲気の楽曲で「これはアイドルの曲なの!?」と驚いたという。本番レコーディングには作編曲の長谷川白紙が立ち会い、収録後に感動して泣いていたと後から聞かされた。"
      },
      {
        date: "2026年（#STEP3）",
        title: "『サンフェーデッド』で見せる“素の広”とこの2年間の成長",
        desc: "『学マス』サービス開始から約2年、3rdシングル表題曲『サンフェーデッド』では、これまでよりも肩の力の抜けた“素の篠澤広”を意識して収録。ダンスも「もっと大きく」という指導を受けて成長を重ね、1stライブ以降は表現が格段に大きくなったと評価されている。",
        detail: "MVは広の出身地である秋田で実写ロケも行われた。倉本千奈とのユニット「ゆめぱしー」も結成され、楽曲『みちなるひろがる』でこれまでにない“幸せ”を歌う一面も披露している。"
      },
      {
        date: "現在",
        title: "アイムエンタープライズ所属、篠澤広役として活動中",
        desc: "『学園アイドルマスター』篠澤広役のほか、『けものフレンズ3』セグロジャッカル役、『共闘ことばRPG コトダマン』タカラブニャン役、『グランブルーファンタジー リリンク』、アニメ『メダリスト』海月和香役など、幅広い作品で活躍中。ソロ冠番組『川村玲奈のウラめしや』も配信中。"
      }
    ]
  },

  yukari: {
    sourceNote: "参考：seigura.com「声優図鑑」天音ゆかり回、Wikipedia「天音ゆかり」ほか",
    events: [
      {
        date: "幼少期",
        title: "音楽に囲まれた環境で育つ",
        desc: "3歳からヴァイオリンとピアノを、5歳からバレエを習い始め、クラシック声楽のコンクールでも数多く優勝を重ねた。"
      },
      {
        date: "小学生の頃",
        title: "ミュージカルに魅せられる",
        desc: "小さい頃からミュージカル女優になろうと考えていたが、声優という職業は「目指す人が多く、ほとんどの人がなれないもの」と聞いていたため、長らく自分には目指せないものだと思い込んでいたという。"
      },
      {
        date: "芸術高校時代",
        title: "文化祭でミュージカルに出演",
        desc: "音楽系の高校に通っており、文化祭でミュージカルを上演する機会があり、実際に舞台に立って歌い演じる経験を積む。"
      },
      {
        date: "大学時代",
        title: "東京藝術大学声楽科へ進学",
        desc: "名門・東京藝術大学音楽学部声楽科へ進学。しかし大学進学の年に新型コロナウイルスの流行が始まり、目指していたミュージカル系の公演機会が次々と失われていった。"
      },
      {
        date: "大学3年次",
        title: "声優の専門学校に通い始める",
        milestone: true,
        desc: "「行こうと決めたら早く動きたい」という思いから、大学在学中の3年生の時に声優の専門学校へ通い始める。",
        detail: "音楽を中心に学ぶのは大学までにしようと考えており、人生の“第2フェーズ”に向けた準備を在学中から進めておきたかったのだという。"
      },
      {
        date: "大学4年次",
        title: "現在の事務所リマックスに所属",
        milestone: true,
        desc: "大学4年生の時に養成所を経てリマックスに所属。プロ声優としての活動を開始する。"
      },
      {
        date: "2024年3月",
        title: "東京藝術大学を卒業",
        desc: "声楽科を卒業。クラシック声楽やミュージカルで培った歌唱力を活かしながら、声優としての活動と両立していくことになる。"
      },
      {
        date: "2024年（1回目のオーディション）",
        title: "雨夜燕役のオーディションでいったん最終落選",
        desc: "学生の立場で挑んだオーディションだったが、本オーディションでキャラクター解釈が固定観念化してしまい苦戦。卒業を控えたタイミングで最終落選の知らせを受け、大きな衝撃を受けたと語られている。"
      },
      {
        date: "再挑戦",
        title: "まさかの再オーディションで、もう一度、燕役に挑戦",
        milestone: true,
        desc: "一度目のオーディションでは合格者が出なかったことが判明し、再度オーディションが行われることに。一度離れて見た経験を活かし、ダンス面を含めて演技をあらためて練り直し、再挑戦を決意する。",
        detail: "同じ配役に一度落選したあとの再挑戦という、シリーズ内でも珍しいケースだったという。今度は固定観念を捨て、キャラクターを一人の人間として捉え直す演技に取り組み、最終的に雨夜燕役をつかみ取った。この経緯もあり、合流後は先に抜擢されていた仲間たちへの敬意を大切にしながら現場に溶け込んでいったと伝えられている。"
      },
      {
        date: "2025年9月",
        title: "初のライブステージに立つ",
        desc: "クラス対抗形式のイベント“学園アイドルマスター クラス対抗初星大運動会”で初めてライブステージに立ち、ソロ曲『理論武装して』のサプライズ歌唱も披露。歌唱力とパフォーマンスで観客とキャストから高い評価を受けた。"
      },
      {
        date: "デビュー3年目",
        title: "「苦しい場面や逆境でこそ燃えるタイプ」と語る",
        desc: "声優図鑑のインタビューでは、デビュー3年目を迎えて感じている声優業の難しさと楽しさについて率直に語っている。"
      },
      {
        date: "現在",
        title: "リマックス所属、雨夜燕役として活動中",
        desc: "『学園アイドルマスター』雨夜燕役のほか、『東方LostWord』水橋パルスィ・藤原妹紅・パチュリー・ノーレッジ・豊聡耳神子役、『ヘブンバーンズレッド』大島家の母・御崎飛鳥役、『原神』アマウタ役、『けものフレンズ3』ドルドン役など、多数のソシャゲ作品でも活躍中。"
      }
    ]
  }
};

/* ---------- 描画処理 ---------- */
function renderTimeline(castKey) {
  const container = document.getElementById('cast-timeline');
  if (!container) return;

  const tData = castTimelineData[castKey];
  if (!tData) {
    container.innerHTML = '<p class="timeline-empty">年表データを準備中です。</p>';
    return;
  }

  const events = Array.isArray(tData.events) ? tData.events : [];
  const milestoneCount = events.filter(ev => ev.milestone).length;
  const firstLabel = events[0]?.date || '―';

  const overviewHtml = `
    <div class="career-overview">
      <div class="career-overview-lead">
        <span class="mono">CAREER ARCHIVE</span>
        <b>${events.length}件の記録</b>
        <small>転機を拾いながら、今につながる流れを追う。</small>
      </div>
      <div class="career-overview-stat"><small class="mono">TURNING POINTS</small><b>${String(milestoneCount).padStart(2,'0')}</b></div>
      <div class="career-overview-stat"><small class="mono">FIRST LOG</small><b>${firstLabel}</b></div>
    </div>
  `;

  const itemsHtml = events.map((ev, i) => {
    const milestoneClass = ev.milestone ? ' milestone' : '';
    const detailBlock = ev.detail ? `
      <button class="timeline-toggle" data-target="tl-detail-${castKey}-${i}" onclick="toggleTimelineDetail(this)">
        <span class="label">エピソードを読む</span><span class="arrow">▾</span>
      </button>
      <div class="timeline-detail" id="tl-detail-${castKey}-${i}">
        <div class="timeline-detail-inner">${ev.detail}</div>
      </div>
    ` : '';

    return `
      <article class="timeline-item${milestoneClass}" style="--timeline-order:${i}">
        <div class="timeline-dot" aria-hidden="true"></div>
        <div class="timeline-seq" aria-hidden="true"><span class="mono">LOG</span><b>${String(i + 1).padStart(2,'0')}</b></div>
        <div class="timeline-content">
          <div class="timeline-meta-row">
            <div class="timeline-date">${ev.date}</div>
            <div class="timeline-kind mono">${ev.milestone ? 'TURNING POINT' : 'CAREER NOTE'}</div>
          </div>
          <div class="timeline-title">${ev.title}</div>
          <div class="timeline-desc">${ev.desc}</div>
          ${detailBlock}
        </div>
      </article>
    `;
  }).join('');

  const sourceHtml = tData.sourceNote ? `<div class="timeline-source"><span class="mono">SOURCES</span>${tData.sourceNote}</div>` : '';
  container.innerHTML = overviewHtml + `<div class="career-log-list">${itemsHtml}</div>` + sourceHtml;
}

function toggleTimelineDetail(btn) {
  const targetId = btn.getAttribute('data-target');
  const detail = document.getElementById(targetId);
  if (!detail) return;
  const willOpen = !detail.classList.contains('open');
  detail.classList.toggle('open', willOpen);
  btn.classList.toggle('open', willOpen);
  const label = btn.querySelector('.label');
  if (label) label.textContent = willOpen ? '閉じる' : 'エピソードを読む';
}

/* ---------- ③関連動画（キャストごとの動画紹介ボタン）描画処理 ---------- */
function renderVideoGallery(castKey) {
  const card = document.getElementById('cast-video-card');
  const container = document.getElementById('cast-videos');
  if (!card || !container) return;

  const data = (typeof castData !== 'undefined') ? castData[castKey] : null;
  const videoData = data ? data.videoGallery : null;

  if (!videoData || !Array.isArray(videoData.items) || videoData.items.length === 0) {
    card.style.display = 'none';
    container.innerHTML = '';
    return;
  }

  card.style.display = 'block';

  const headingHtml = videoData.heading ? `<div class="video-gallery-heading">${videoData.heading}</div>` : '';
  const itemsHtml = videoData.items.map((v, i) => `
    <article class="video-direct-card">
      <div class="video-direct-head">
        <span class="video-direct-index mono">MOVIE ${String(i + 1).padStart(2, '0')}</span>
        <h3>${v.title}</h3>
      </div>
      <div class="video-direct-player">
        <iframe src="https://www.youtube.com/embed/${v.id}?playsinline=1" title="${v.title}" frameborder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>
      </div>
    </article>
  `).join('');

  container.innerHTML = headingHtml + `<div class="video-direct-grid">${itemsHtml}</div>`;
}

