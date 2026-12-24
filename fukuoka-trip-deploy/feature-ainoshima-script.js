// BUILD: v21.0-maruyama-dining-20260904
let ainoshimaPlayer = null;
let ainoshimaPlayerReady = false;
let pendingSeekSeconds = null;
let activeEpisodeId = '1';

const EPISODES = {
  '1': {
    number: '1',
    pageTitle: '『湊みやの一枚いいですか？』福岡編 #1｜湊みや × 川村玲奈 旅の記録',
    kicker: 'FUKUOKA / #1',
    hero: 'https://i.ytimg.com/vi/6mnIo7t14wE/maxresdefault.jpg',
    heroFallback: 'https://i.ytimg.com/vi/6mnIo7t14wE/hqdefault.jpg',
    heroAlt: '『湊みやの一枚いいですか？』福岡編 第1話',
    meta: ['新宮町・湊', '新宮漁港', '相島へ出航'],
    intro: '福岡編 #1で映っている移動と立ち寄り地点を、動画の時間と合わせて確認できます。',
    videoId: '6mnIo7t14wE',
    videoTitle: '湊みやの一枚いいですか？＜福岡編＞【ゲスト：川村玲奈】',
    youtubeUrl: 'https://youtu.be/6mnIo7t14wE',
    mapBadge: 'VIDEO SYNC',
    initialView: { lat: 33.712346, lng: 130.430114, zoom: 16 },
    points: {
      START:  { lat: 33.712346, lng: 130.430114 },
      UDON:   { lat: 33.712535, lng: 130.429582 },
      VIA1:   { lat: 33.713308, lng: 130.427561 },
      PATH:   { lat: 33.712666, lng: 130.427126 },
      PORT:   { lat: 33.717711, lng: 130.423752 },
      CAT:    { lat: 33.717805, lng: 130.424266 },
      DEPART: { lat: 33.717898, lng: 130.424761 },
      GOAL:   { lat: 33.756793, lng: 130.364787 }
    },
    lines: [
      { kind: 'walk', keys: ['START', 'UDON', 'VIA1', 'PATH', 'PORT', 'CAT', 'DEPART'] },
      { kind: 'ferry', keys: ['DEPART', 'GOAL'] }
    ],
    goal: { pointKey: 'GOAL', label: '相島', icon: '🏝️' },
    stages: [
      { key: 'START', time: 120, timeLabel: '2:00', label: '新宮町・湊', icon: '●', mapMarker: true },
      { key: 'UDON', time: 162, timeLabel: '2:42', label: '湊うどん', icon: '🍜', mapMarker: true },
      { key: 'PORT', time: 513, timeLabel: '8:33', label: '新宮漁港・相島渡船待合所', railLabel: '新宮漁港', icon: '⚓', mapMarker: true },
      { key: 'CAT', time: 596, timeLabel: '9:56', label: '猫と遭遇', icon: '🐈', mapMarker: true },
      { key: 'DEPART', time: 650, timeLabel: '10:50', label: '相島へ出航', icon: '⛴️', mapMarker: true }
    ],
    keyframes: [
      { t: 0, pointKey: 'START' }, { t: 114, pointKey: 'START' },
      { t: 162, pointKey: 'UDON' }, { t: 200, pointKey: 'UDON' },
      { t: 425, pointKey: 'VIA1' }, { t: 505, pointKey: 'PATH' },
      { t: 513, pointKey: 'PORT' }, { t: 596, pointKey: 'CAT' },
      { t: 603, pointKey: 'CAT' }, { t: 650, pointKey: 'DEPART' }
    ],
    stops: [
      { key: 'START', time: 120, timeLabel: '2:00', title: '新宮町・湊', description: '福岡編の散策スタート地点。ここから新宮漁港方面へ歩き始めます。', location: '福岡県糟屋郡新宮町湊211-17 付近', coord: '33.712346,130.430114' },
      { key: 'UDON', time: 162, timeLabel: '2:42', title: '湊うどん', description: '「湊下府線」沿いを歩く途中で前を通ったうどん店。店内には入らず、そのまま新宮漁港方面へ進みます。', location: '福岡県糟屋郡新宮町湊211-2', coord: '33.712535,130.429582', className: 'featured' },
      { key: 'PORT', time: 513, timeLabel: '8:33', title: '新宮漁港・相島渡船待合所', description: '湊うどんから歩いて到着。相島へ渡る前に、待合所周辺で過ごします。', location: '福岡県糟屋郡新宮町湊437 付近', coord: '33.717711,130.423752' },
      { key: 'CAT', time: 596, timeLabel: '9:56', title: '猫と遭遇', description: '新宮漁港・相島渡船待合所の付近で猫を見かける場面。島へ渡る前のロケ中の出来事として動画に残っています。', location: '新宮漁港・相島渡船待合所 付近', coord: '33.717805,130.424266', className: 'cat-stop' },
      { key: 'DEPART', time: 650, timeLabel: '10:50', title: '新宮漁港から出航', description: '相島行きの渡船に乗り込み、新宮漁港から出航します。', location: '新宮漁港・相島渡船場', coord: '33.717898,130.424761' }
    ],
    gallery: [
      { src: 'https://pbs.twimg.com/media/HPMuBQAagAIPGDg?format=jpg&name=large', alt: '湊みやさん', title: '湊みや', credit: 'via 川村玲奈 個人X' },
      { src: 'https://pbs.twimg.com/media/HPMhMZiboAE_OZM?format=jpg&name=large', alt: '川村玲奈さん', title: '川村玲奈', credit: 'via 湊みや 個人X' },
      { src: 'https://pbs.twimg.com/media/HPMuBQFbYAAVsec?format=jpg&name=large', alt: '湊みやさんと川村玲奈さん', title: '湊みや × 川村玲奈', credit: 'via 川村玲奈 個人X' }
    ],
    gallerySource: '福岡編 #1の写真は出演者のXで公開されています。'
  },
  '2': {
    number: '2',
    pageTitle: '『湊みやの一枚いいですか？』福岡編 #2｜相島・猫めぐり',
    kicker: 'FUKUOKA / #2',
    hero: 'https://i.ytimg.com/vi/7hABkKY6Roo/maxresdefault.jpg',
    heroFallback: 'https://i.ytimg.com/vi/7hABkKY6Roo/hqdefault.jpg',
    heroAlt: '『湊みやの一枚いいですか？』福岡編 第2話',
    meta: ['新宮漁港', '相島渡船', '相島・猫めぐり'],
    intro: '福岡編 #2の出航から相島上陸、猫たちとの出会いまでを、動画の時間と位置情報に合わせてたどれます。',
    videoId: '7hABkKY6Roo',
    videoTitle: '湊みやの一枚いいですか？#2＜福岡編＞【ゲスト：川村玲奈】',
    youtubeUrl: 'https://youtu.be/7hABkKY6Roo',
    mapBadge: 'ISLAND DETAIL / VIDEO SYNC',
    initialView: { lat: 33.756820, lng: 130.364820, zoom: 18 },
    points: {
      START:  { lat: 33.717888, lng: 130.424761 },
      ARRIVE: { lat: 33.756931, lng: 130.365133 },
      SOCKS:  { lat: 33.756747, lng: 130.364749 },
      GROOM:  { lat: 33.756807, lng: 130.364665 }
    },
    lines: [
      { kind: 'ferry', keys: ['START', 'ARRIVE'] },
      { kind: 'walk', keys: ['ARRIVE', 'SOCKS', 'GROOM'] }
    ],
    stages: [
      { key: 'START', pointKey: 'START', time: 0, timeLabel: '0:00', label: '出発地点・OP', railLabel: 'OP', icon: '🎬', mapMarker: true },
      { key: 'DEPART', pointKey: 'START', time: 33, timeLabel: '0:33', label: '相島へ向けて出航', railLabel: '出航', icon: '⛴️', mapMarker: false },
      { key: 'ARRIVE', pointKey: 'ARRIVE', time: 433, timeLabel: '7:13', label: '相島到着・船上待機', railLabel: '相島到着', icon: '⚓', mapMarker: true },
      { key: 'LAND', pointKey: 'ARRIVE', time: 489, timeLabel: '8:09', label: '上陸・猫探し開始', railLabel: '上陸', icon: '🏝️', mapMarker: false },
      { key: 'SOCKS', pointKey: 'SOCKS', time: 505, timeLabel: '8:25', label: '靴下模様の猫', icon: '🐈', mapMarker: true },
      { key: 'GROOM', pointKey: 'GROOM', time: 566, timeLabel: '9:26', label: '毛づくろいする猫', railLabel: '毛づくろい猫', icon: '🐈', mapMarker: true }
    ],
    keyframes: [
      { t: 0, pointKey: 'START' }, { t: 32, pointKey: 'START' },
      { t: 33, pointKey: 'START' }, { t: 433, pointKey: 'ARRIVE' },
      { t: 489, pointKey: 'ARRIVE' }, { t: 505, pointKey: 'SOCKS' },
      { t: 550, pointKey: 'SOCKS' }, { t: 566, pointKey: 'GROOM' },
      { t: 605, pointKey: 'GROOM' }
    ],
    stops: [
      { key: 'START', time: 0, timeLabel: '0:00', title: '出発地点・オープニング', description: '出航前のオープニング。湊みやさんが川村玲奈さんを撮影する場面があります。', location: '新宮漁港・相島渡船場 付近', coord: '33.717888,130.424761', className: 'featured' },
      { key: 'DEPART', time: 33, timeLabel: '0:33', title: '相島へ向けて出航', description: 'フェリーが新宮漁港を離れ、相島へ向かいます。7:13頃に相島へ到着します。', location: '新宮漁港 → 相島 航路', coord: '33.717888,130.424761' },
      { key: 'ARRIVE', time: 433, timeLabel: '7:13', title: '相島到着・船上で待機', description: '相島に到着。7:13〜8:09頃は船上で降りるのを待つ様子が映っています。', location: '相島渡船待合所・船着場 付近', coord: '33.756931,130.365133' },
      { key: 'LAND', time: 489, timeLabel: '8:09', title: '上陸・猫探しを開始', description: '相島へ上陸し、これから猫を探しながら島内を巡ることを話します。', location: '相島渡船待合所・船着場 付近', coord: '33.756931,130.365133' },
      { key: 'SOCKS', time: 505, timeLabel: '8:25', title: '靴下模様の猫', description: '足が靴下模様のイケメンな猫に出会います。川村玲奈さんがハチに追われる場面もあります。', location: '相島・船着場西側 付近', coord: '33.756747,130.364749', className: 'cat-stop' },
      { key: 'GROOM', time: 566, timeLabel: '9:26', title: '毛づくろいする猫', description: '少し歩いた先で、体を舐めて毛づくろいする猫に遭遇。川村玲奈さんが「可愛すぎる」と声を上げます。', location: '相島・船着場西側 付近', coord: '33.756807,130.364665', className: 'cat-stop' }
    ],
    gallery: [
      { src: 'https://pbs.twimg.com/media/HPMhMZiboAE_OZM?format=jpg&name=large', alt: '出航前に湊みやさんが撮影した川村玲奈さん', title: '出航前の一枚', credit: 'photo by 湊みや' },
      { src: 'https://pbs.twimg.com/media/HPsKzx7aAAAGK_d?format=jpg&name=large', alt: '船上の川村玲奈さん', title: '川村玲奈・船上にて', credit: 'via 川村玲奈 個人X' },
      { src: 'https://pbs.twimg.com/media/HPsG3fZawAAwt0g?format=jpg&name=large', alt: '新宮の船乗り場で撮影された湊みやさん', title: '湊みや・新宮の船乗り場にて', credit: 'via 湊みや 個人X' }
    ],
    gallerySource: '福岡編 #2の出航前・船上での写真をまとめています。'
  },
  '3': {
    number: '3',
    pageTitle: '『湊みやの一枚いいですか？』福岡編 #3｜相島・猫さんぽ',
    kicker: 'FUKUOKA / #3',
    hero: 'https://i.ytimg.com/vi/fQvl-m5cFIA/maxresdefault.jpg',
    heroFallback: 'https://i.ytimg.com/vi/fQvl-m5cFIA/hqdefault.jpg',
    heroAlt: '『湊みやの一枚いいですか？』福岡編 第3話',
    meta: ['相島・猫との出会い', '島の駅あいのしま', '猫さんぽ'],
    intro: '福岡編 #3で映っている相島の猫たちとの出会いと移動を、動画の時間と位置情報に合わせてたどれます。',
    videoId: 'fQvl-m5cFIA',
    videoTitle: '湊みやの一枚いいですか？#3＜福岡編＞【ゲスト：川村玲奈】',
    youtubeUrl: 'https://youtu.be/fQvl-m5cFIA?si=rEr0ZaO_FkWyBzOZ',
    mapBadge: 'AISHIMA CAT WALK / VIDEO SYNC',
    initialView: { lat: 33.757090, lng: 130.364250, zoom: 18 },
    points: {
      CAT1: { lat: 33.75684940992958, lng: 130.3646026892838 },
      TALK: { lat: 33.757111, lng: 130.364301 },
      STATION: { lat: 33.757269, lng: 130.364164 },
      WILD: { lat: 33.75743422467755, lng: 130.36403473152973 },
      END: { lat: 33.75751617647563, lng: 130.36395024194397 }
    },
    lines: [
      { kind: 'walk', keys: ['CAT1', 'TALK'] },
      { kind: 'walk', keys: ['TALK', 'STATION'] },
      { kind: 'walk', keys: ['STATION', 'WILD'] },
      { kind: 'walk', keys: ['WILD', 'END'] }
    ],
    stages: [
      { key: 'CAT1', pointKey: 'CAT1', time: 0, timeLabel: '0:00', label: '猫に背を向けられる川村玲奈', railLabel: '猫に背を向けられる', icon: '🐈', mapMarker: true },
      { key: 'OP', pointKey: 'CAT1', time: 43, timeLabel: '0:43', label: 'オープニング', railLabel: 'OP', icon: '🎬', mapMarker: false },
      { key: 'PET', pointKey: 'CAT1', time: 58, timeLabel: '0:58', label: '背を撫でさせてくれる猫', railLabel: '撫でさせてくれる猫', icon: '🐈', mapMarker: false },
      { key: 'TALK', pointKey: 'TALK', time: 93, timeLabel: '1:33', label: '歩いてトーク', icon: '🚶', mapMarker: true },
      { key: 'BLACK', pointKey: 'TALK', time: 138, timeLabel: '2:18', label: '黒猫発見', icon: '🐈‍⬛', mapMarker: false },
      { key: 'STATION', pointKey: 'STATION', time: 162, timeLabel: '2:42', label: '島の駅あいのしままで移動', railLabel: '島の駅へ移動', icon: '🚶', mapMarker: true },
      { key: 'PHOTO', pointKey: 'STATION', time: 209, timeLabel: '3:29', label: '猫を撮影する湊みや', railLabel: '猫を撮影', icon: '📷', mapMarker: false },
      { key: 'BLACK2', pointKey: 'STATION', time: 302, timeLabel: '5:02', label: '別の黒猫を発見', icon: '🐈‍⬛', mapMarker: false },
      { key: 'PHOTO2', pointKey: 'STATION', time: 368, timeLabel: '6:08', label: 'しばし猫と撮影タイム', railLabel: '撮影タイム', icon: '📷', mapMarker: false },
      { key: 'WILD', pointKey: 'WILD', time: 538, timeLabel: '8:58', label: '活発そうなワイルド猫を発見', railLabel: 'ワイルド猫', icon: '🐈', mapMarker: true },
      { key: 'END', pointKey: 'END', time: 562, timeLabel: '9:22', label: 'さらに移動', railLabel: '移動', icon: '🚶', mapMarker: true },
      { key: 'FINISH', pointKey: 'END', time: 638, timeLabel: '10:38', label: '599道路をそのまま進む', railLabel: '599道路を進む', icon: '🚶', mapMarker: false }
    ],
    keyframes: [
      { t: 0, pointKey: 'CAT1' }, { t: 43, pointKey: 'CAT1' },
      { t: 58, pointKey: 'CAT1' }, { t: 93, pointKey: 'CAT1' },
      { t: 138, pointKey: 'TALK' }, { t: 162, pointKey: 'TALK' },
      { t: 209, pointKey: 'STATION' }, { t: 302, pointKey: 'STATION' },
      { t: 538, pointKey: 'STATION' }, { t: 562, pointKey: 'WILD' },
      { t: 638, pointKey: 'END' }
    ],
    stops: [
      { key: 'CAT1', time: 0, timeLabel: '0:00', title: '猫に背を向けられる川村玲奈', description: '相島で出会った猫に、川村玲奈さんが背を向けられてしまう場面から始まります。', location: '新宮町消防団前', coord: '33.75684940992958,130.3646026892838', className: 'featured' },
      { key: 'PET', time: 58, timeLabel: '0:58', title: '背を撫でさせてくれる猫', description: '同じ場所で、今度は猫が背中を撫でさせてくれます。', location: '新宮町消防団前', coord: '33.75684940992958,130.3646026892838' },
      { key: 'TALK', time: 93, timeLabel: '1:33', title: '歩いてトーク', description: '相島の道を歩きながら、猫の話を続けます。', location: '新宮町消防団前 → 公衆トイレ（相島）前', coord: '33.757111,130.364301' },
      { key: 'BLACK', time: 138, timeLabel: '2:18', title: '黒猫発見', description: '歩いた先で黒猫を発見します。', location: '公衆トイレ（相島）前', coord: '33.757111,130.364301', className: 'cat-stop' },
      { key: 'STATION', time: 162, timeLabel: '2:42', title: '島の駅あいのしままで移動', description: '黒猫を見つけた場所から島の駅あいのしま方面へ移動します。', location: '公衆トイレ（相島）前 → 島の駅 あいのしま', coord: '33.757269,130.364164' },
      { key: 'PHOTO', time: 209, timeLabel: '3:29', title: '猫を撮影する湊みや', description: '島の駅あいのしま付近で猫を撮影。暑くてとろけちゃいそうな猫も登場します。', location: '島の駅 あいのしま', coord: '33.757269,130.364164' },
      { key: 'BLACK2', time: 302, timeLabel: '5:02', title: '別の黒猫を発見', description: '同じ場所で別の黒猫を見つけます。', location: '島の駅 あいのしま', coord: '33.757269,130.364164', className: 'cat-stop' },
      { key: 'PHOTO2', time: 368, timeLabel: '6:08', title: 'しばし猫と撮影タイム', description: 'しばらく猫たちを撮影しながら過ごし、イケメン猫にも出会います。', location: '島の駅 あいのしま', coord: '33.757269,130.364164' },
      { key: 'WILD', time: 538, timeLabel: '8:58', title: '活発そうなワイルド猫を発見', description: '島の道を移動しながら、活発そうなワイルド猫を見つけます。', location: '島の駅 あいのしま → 新宮相島漁協購買店前', coord: '33.75743422467755,130.36403473152973', className: 'cat-stop' },
      { key: 'END', time: 562, timeLabel: '9:22', title: 'さらに移動', description: 'ワイルド猫を見つけた場所から、さらに島内を移動します。', location: '新宮相島漁協購買店前 → 599道路をそのまま進んでる。', coord: '33.75751617647563,130.36395024194397' },
      { key: 'FINISH', time: 638, timeLabel: '10:38', title: '599道路をそのまま進む', description: '599道路をそのまま進みながら、相島の猫さんぽを続けています。', location: '599道路をそのまま進んでる。', coord: '33.75751617647563,130.36395024194397' }
    ],
    gallery: [
      { src: 'https://pbs.twimg.com/media/HQQIhbqboAAjhx6?format=jpg&name=large', alt: '湊みやさんが公開した相島の猫の写真', title: '相島の猫', credit: '湊みやさん公開' },
      { src: 'https://pbs.twimg.com/media/HQQIFFDaoAAB7mG?format=jpg&name=large', alt: '川村玲奈さんが公開した相島の猫の写真', title: '相島の猫', credit: '川村玲奈さん公開' }
    ],
    gallerySource: '福岡編 #3に関連して、出演者が公開した相島の猫の写真です。'
  },
  '4': {
    number: '4',
    pageTitle: '『湊みやの一枚いいですか？』福岡編 #4｜ニコニコ会員限定配信',
    kicker: 'FUKUOKA / #4',
    hero: 'https://pbs.twimg.com/media/HQ0IFeWXwAA9bHi?format=jpg&name=large',
    heroFallback: 'https://pbs.twimg.com/media/HQ0IFeWXwAA9bHi?format=jpg&name=large',
    heroAlt: '『湊みやの一枚いいですか？』福岡編 第4話',
    meta: ['ニコニコ動画', '会員限定', '福岡編 #4'],
    intro: '福岡編 #4はニコニコ動画の会員限定動画として配信中です。視聴には会員ログインが必要です。',
    videoId: '',
    videoTitle: '湊みやの一枚いいですか？＜福岡編＞#4（ニコニコ会員限定）',
    youtubeUrl: 'https://www.nicovideo.jp/watch/so46731377',
    sourceLabel: 'ニコニコ動画 / so46731377',
    linkLabel: 'ニコニコで視聴 ↗',
    noticeText: '会員限定動画です。視聴にはニコニコ会員ログインが必要です。',
    mapBadge: 'NICONICO MEMBER ONLY',
    initialView: { lat: 33.75751617647563, lng: 130.36395024194397, zoom: 17 },
    points: {
      START: { lat: 33.75751617647563, lng: 130.36395024194397 }
    },
    lines: [],
    stages: [
      { key: 'START', pointKey: 'START', time: 0, timeLabel: '会員限定', label: 'ニコニコ会員限定配信', railLabel: '会員限定', icon: '🔒', mapMarker: true }
    ],
    keyframes: [{ t: 0, pointKey: 'START' }],
    stops: [
      { key: 'START', time: 0, timeLabel: '会員限定', title: '福岡編 #4', description: '福岡編 #4はニコニコ動画の会員限定動画として配信中です。視聴にはニコニコ会員ログインが必要です。', location: 'ニコニコ動画 / so46731377', coord: '33.75751617647563,130.36395024194397', className: 'featured' }
    ],
    gallery: [
      { src: 'https://pbs.twimg.com/media/HQ0PQnhagAAq7I3?format=jpg&name=large', alt: '川村玲奈さんのコメント付き福岡編 #4 写真', title: '相島の猫', credit: '川村玲奈さん / X' },
      { src: 'https://pbs.twimg.com/media/HQ0OlDdbEAAGQ-3?format=jpg&name=large', alt: '湊みやさんのコメント付き福岡編 #4 写真', title: '招き猫さん', credit: '湊みやさん / X' }
    ],
    gallerySource: '福岡編 #4に関連して、川村玲奈さんと湊みやさんがXで公開した相島の猫の写真です。',
    platform: 'niconico'
  },
  '5': {
    number: '5',
    presentation: 'dining',
    pageTitle: '『湊みやの一枚いいですか？』福岡編 #5｜丸山食堂・島のごはん',
    kicker: 'FUKUOKA / #5',
    hero: 'https://i.ytimg.com/vi/bzkoNApBEkw/maxresdefault.jpg',
    heroFallback: 'https://i.ytimg.com/vi/bzkoNApBEkw/hqdefault.jpg',
    heroAlt: '『湊みやの一枚いいですか？』福岡編 第5話',
    meta: ['相島', '丸山食堂', '海の中道へ'],
    intro: '福岡編 #5は、相島の丸山食堂で味わう島のごはんが主役。食事の時間と、海の中道へ向かう次の旅を映像とともに楽しめます。',
    videoId: 'bzkoNApBEkw',
    videoTitle: '湊みやの一枚いいですか？＜福岡編＞#5【ゲスト：川村玲奈】',
    youtubeUrl: 'https://www.youtube.com/watch?v=bzkoNApBEkw',
    sourceLabel: 'YouTube / 湊みや・みやカメ',
    linkLabel: 'YouTubeで見る ↗',
    mapBadge: '',
    points: {},
    lines: [],
    stages: [],
    keyframes: [],
    stops: [],
    gallery: [
      { src: 'https://pbs.twimg.com/media/HRYO02GbUAAq0yh?format=jpg&name=large', alt: '湊みやさんがXで公開した福岡編第5話の写真', title: '福岡編 #5の一枚', credit: 'via 湊みや 個人X' },
      { src: 'https://pbs.twimg.com/media/HRYO016aUAAkW4X?format=jpg&name=large', alt: '湊みやさんがXで公開した丸山食堂での写真', title: '丸山食堂での一枚', credit: 'via 湊みや 個人X' }
    ],
    gallerySource: '福岡編 #5に関連して、湊みやさんがXで公開した写真です。'
  }
};

function episode() {
  return EPISODES[activeEpisodeId] || EPISODES['1'];
}

function openPicModal(src) {
  const modal = document.getElementById('picModal');
  const img = document.getElementById('picModalImg');
  if (!modal || !img) return;
  img.src = src;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('feature-modal-open');
  window.FukuokaUX?.lockPageScroll?.();
}

function closePicModal() {
  const modal = document.getElementById('picModal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  document.documentElement.classList.remove('feature-modal-open');
  window.FukuokaUX?.unlockPageScroll?.();
}

function episodeMetaMarkup(items) {
  return items.map((item, index) => `${index ? '<b>→</b>' : ''}<span>${item}</span>`).join('');
}

function renderEpisodeContent(data) {
  document.title = data.pageTitle;
  document.documentElement.dataset.activeEpisode = data.number;

  const hero = document.getElementById('episodeHeroImage');
  if (hero) {
    hero.onerror = function handleHeroError() {
      this.onerror = null;
      this.src = data.heroFallback;
    };
    hero.src = data.hero;
    hero.alt = data.heroAlt;
  }

  const kicker = document.getElementById('episodeKicker');
  const meta = document.getElementById('episodeMeta');
  const intro = document.getElementById('episodeIntro');
  const videoTitle = document.getElementById('episodeVideoTitle');
  const videoSource = document.getElementById('episodeVideoSource');
  const youtubeLink = document.getElementById('episodeYoutubeLink');
  const videoNotice = document.getElementById('videoPlatformNotice');
  const rail = document.getElementById('routeProgressRail');
  const stopList = document.getElementById('stopList');
  const galleryGrid = document.getElementById('galleryGrid');
  const gallerySource = document.getElementById('gallerySourceText');
  const footerLabel = document.getElementById('episodeFooterLabel');
  const mapBadge = document.getElementById('mapLiveBadge');
  const frame = document.getElementById('mainVideoFrame');
  const frameWrap = frame ? frame.closest('.video-embed-wrap') : null;
  const diningMode = data.presentation === 'dining';
  const diningSection = document.getElementById('diningSection');
  const routeSection = document.getElementById('routeSection');
  const spotsSection = document.getElementById('spotsSection');
  const diningNavChip = document.getElementById('diningNavChip');
  const routeNavChip = document.getElementById('routeNavChip');
  const spotsNavChip = document.getElementById('spotsNavChip');

  if (kicker) kicker.textContent = data.kicker;
  if (meta) meta.innerHTML = episodeMetaMarkup(data.meta);
  if (intro) intro.innerHTML = `<p>${data.intro}</p>`;
  if (videoTitle) videoTitle.textContent = data.videoTitle;
  if (videoSource) videoSource.textContent = data.sourceLabel || 'YouTube / 湊みや・みやカメ';
  if (youtubeLink) {
    youtubeLink.href = data.youtubeUrl;
    youtubeLink.textContent = data.linkLabel || 'YouTubeで開く ↗';
  }
  if (videoNotice) {
    const isNiconico = data.platform === 'niconico';
    videoNotice.hidden = !isNiconico;
    videoNotice.textContent = data.noticeText || '会員限定動画です。視聴にはニコニコ会員ログインが必要です。';
  }
  if (frame) {
    if (data.platform === 'niconico') {
      frame.src = '';
      frame.title = data.videoTitle;
      if (frameWrap) frameWrap.style.display = 'none';
    } else {
      frame.src = `https://www.youtube.com/embed/${data.videoId}?enablejsapi=1&playsinline=1`;
      if (frameWrap) frameWrap.style.display = '';
    }
  }
  if (gallerySource) gallerySource.textContent = data.gallerySource;
  if (footerLabel) footerLabel.textContent = `『湊みやの一枚いいですか？』福岡編 / #${data.number}`;
  if (mapBadge) mapBadge.innerHTML = `<span class="map-live-dot"></span>${data.mapBadge}`;
  if (diningSection) diningSection.hidden = !diningMode;
  if (routeSection) routeSection.hidden = diningMode;
  if (spotsSection) spotsSection.hidden = diningMode;
  if (diningNavChip) diningNavChip.hidden = !diningMode;
  if (routeNavChip) routeNavChip.hidden = diningMode;
  if (spotsNavChip) spotsNavChip.hidden = diningMode;

  if (rail) {
    rail.innerHTML = data.stages.map((stage, index) => `${index ? '<div class="rail-connector"><div class="rail-connector-fill"></div></div>' : ''}
      <button class="rail-node" type="button" data-rail="${stage.key}" data-jump-time="${stage.time}">
        <span class="rail-node-num mono">${String(index + 1).padStart(2, '0')}</span>
        <b>${stage.railLabel || stage.label}</b>
        <small class="mono">${stage.timeLabel}</small>
      </button>
    `).join('');
  }

  if (stopList) {
    stopList.innerHTML = data.stops.map((stop, index) => `
      <article class="stop-card ${stop.className || ''}" data-stop="${stop.key}">
        <div class="stop-time mono">${stop.timeLabel}</div>
        <div class="stop-main">
          <div class="stop-no mono">${String(index + 1).padStart(2, '0')}</div>
          <h3>${stop.title}</h3>
          <p>${stop.description}</p>
          <div class="stop-meta mono">${stop.location}</div>
          <div class="stop-actions">
            <button type="button" class="scene-btn" onclick="jumpToScene(${stop.time}, this)">${stop.timeLabel}から再生</button>
            <a href="https://www.google.com/maps/search/?api=1&amp;query=${stop.coord}" target="_blank" rel="noopener">Google Maps ↗</a>
          </div>
        </div>
      </article>
    `).join('');
  }

  if (galleryGrid) {
    galleryGrid.innerHTML = data.gallery.map((photo) => `
      <button class="gallery-card" type="button" onclick="openPicModal(this.querySelector('img').src)">
        <span class="gallery-img-wrap"><img src="${photo.src}" alt="${photo.alt}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${data.videoId}/hqdefault.jpg'"></span>
        <span class="gallery-caption"><b>${photo.title}</b>${photo.credit ? `<small>${photo.credit}</small>` : ''}</span>
      </button>
    `).join('');
  }

  document.querySelectorAll('[data-episode]').forEach((button) => {
    const isActive = button.dataset.episode === data.number;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
}

function setEpisode(id, options = {}) {
  const nextId = EPISODES[id] ? id : '1';
  const changed = nextId !== activeEpisodeId;
  activeEpisodeId = nextId;
  const data = episode();

  renderEpisodeContent(data);
  applyEpisodeVideo(data, changed);
  if (data.presentation === 'dining') {
    if (pilgrimageMap) pilgrimageMap.remove();
    pilgrimageMap = null;
    liveMarker = null;
    stopMarkers = {};
    currentMapStageIndex = -1;
  } else {
    initPilgrimageMap();
    bindRailButtons();
    updateMapProgress(0, { suppressPan: true });
  }

  const url = new URL(window.location.href);
  url.searchParams.set('episode', nextId);
  history.replaceState({ episode: nextId }, '', `${url.pathname}${url.search}${url.hash}`);

  if (options.focus) {
    document.querySelector(`[data-episode="${nextId}"]`)?.focus({ preventScroll: true });
  }
}

function applyEpisodeVideo(data, changed) {
  pendingSeekSeconds = null;
  const frame = document.getElementById('mainVideoFrame');
  if (frame) frame.title = data.videoTitle;

  if (data.platform === 'niconico') {
    if (frame) frame.src = '';
    return;
  }

  if (ainoshimaPlayer && ainoshimaPlayerReady && changed && typeof ainoshimaPlayer.cueVideoById === 'function') {
    ainoshimaPlayer.cueVideoById(data.videoId);
    return;
  }

  if (!ainoshimaPlayer && frame) {
    frame.src = `https://www.youtube.com/embed/${data.videoId}?enablejsapi=1&playsinline=1`;
  }
}

// YouTube IFrame API
function onYouTubeIframeAPIReady() {
  initAinoshimaPlayerIfNeeded();
}

function initAinoshimaPlayerIfNeeded() {
  if (ainoshimaPlayer) return;
  const frame = document.getElementById('mainVideoFrame');
  if (!frame || typeof YT === 'undefined' || !YT.Player) return;

  ainoshimaPlayer = new YT.Player('mainVideoFrame', {
    events: {
      onReady: () => {
        ainoshimaPlayerReady = true;
        if (pendingSeekSeconds !== null) {
          const seconds = pendingSeekSeconds;
          pendingSeekSeconds = null;
          seekAndPlay(seconds);
        }
      },
      onStateChange: (event) => {
        if (typeof YT === 'undefined' || event.data !== YT.PlayerState.PLAYING) return;
        mapFollowSuspended = false;
        try {
          updateMapProgress(ainoshimaPlayer.getCurrentTime(), { force: true });
        } catch (_) {}
      }
    }
  });
}

function seekAndPlay(seconds) {
  if (!ainoshimaPlayer || !ainoshimaPlayerReady) {
    pendingSeekSeconds = seconds;
    initAinoshimaPlayerIfNeeded();
    return;
  }
  ainoshimaPlayer.seekTo(seconds, true);
  ainoshimaPlayer.playVideo();
}

function jumpToScene(seconds, buttonEl) {
  if (episode().presentation !== 'dining') updateMapProgress(seconds, { force: true });
  const videoSection = document.getElementById('videoSection');
  const videoCard = videoSection?.querySelector('.video-card');
  videoSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  seekAndPlay(seconds);

  if (videoCard) {
    videoCard.classList.remove('is-jumping');
    void videoCard.offsetWidth;
    videoCard.classList.add('is-jumping');
  }

  document.querySelectorAll('.stop-card.is-active').forEach((el) => el.classList.remove('is-active'));
  buttonEl?.closest('.stop-card')?.classList.add('is-active');
}

function initSectionNav() {
  const chips = [...document.querySelectorAll('.quick-nav-chip')];
  const targets = chips
    .map((chip) => ({ chip, section: document.getElementById(chip.dataset.target) }))
    .filter((entry) => entry.section);
  if (!targets.length || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    chips.forEach((chip) => chip.classList.toggle('active', chip.dataset.target === visible.target.id));
  }, { rootMargin: '-120px 0px -55% 0px', threshold: [0, .1, .25] });

  targets.forEach(({ section }) => observer.observe(section));
}

function lerp(a, b, fraction) {
  return a + (b - a) * fraction;
}

function resolvedKeyframes() {
  const data = episode();
  return data.keyframes.map((frame) => ({ t: frame.t, ...data.points[frame.pointKey] }));
}

function getInterpolatedPosition(seconds) {
  const keyframes = resolvedKeyframes();
  if (seconds <= keyframes[0].t) return { lat: keyframes[0].lat, lng: keyframes[0].lng };
  if (seconds >= keyframes[keyframes.length - 1].t) {
    const last = keyframes[keyframes.length - 1];
    return { lat: last.lat, lng: last.lng };
  }
  for (let index = 0; index < keyframes.length - 1; index += 1) {
    const from = keyframes[index];
    const to = keyframes[index + 1];
    if (seconds >= from.t && seconds <= to.t) {
      const fraction = to.t === from.t ? 0 : (seconds - from.t) / (to.t - from.t);
      return { lat: lerp(from.lat, to.lat, fraction), lng: lerp(from.lng, to.lng, fraction) };
    }
  }
  return { lat: keyframes[0].lat, lng: keyframes[0].lng };
}

function stageIndexFromTime(seconds) {
  let index = -1;
  episode().stages.forEach((stage, stageIndex) => {
    if (seconds >= stage.time) index = stageIndex;
  });
  return index;
}

let pilgrimageMap = null;
let liveMarker = null;
let stopMarkers = {};
let currentMapStageIndex = -1;
let routeBounds = null;
let mapFollowSuspended = false;
let isOverviewMode = false;

function makeStopDivIcon(stage, state) {
  const classes = ['stop-marker-dot'];
  if (state === 'reached') classes.push('reached');
  if (state === 'active') classes.push('active');
  return L.divIcon({
    className: 'stop-marker-leaflet-icon',
    html: `<div class="${classes.join(' ')}"><span>${stage.icon}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
}

function addRouteDirectionArrow(latLngs, map) {
  if (latLngs.length < 2) return;
  const from = latLngs[Math.floor((latLngs.length - 2) / 2)];
  const to = latLngs[Math.ceil((latLngs.length - 1) / 2)];
  const angle = Math.atan2(-(to[0] - from[0]), to[1] - from[1]) * 180 / Math.PI;
  const arrow = L.divIcon({
    className: 'route-direction-leaflet-icon',
    html: `<span class="route-direction-arrow" style="transform: rotate(${angle}deg)">➤</span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11]
  });
  L.marker([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], {
    icon: arrow,
    interactive: false,
    keyboard: false
  }).addTo(map);
}

function pulseStopMarker(key) {
  const marker = stopMarkers[key];
  const wrap = marker?.getElement()?.querySelector('.stop-marker-dot');
  if (!wrap) return;
  const ring = document.createElement('div');
  ring.className = 'stop-marker-pulse-ring';
  wrap.appendChild(ring);
  ring.addEventListener('animationend', () => ring.remove(), { once: true });
}

function initPilgrimageMap() {
  const mount = document.getElementById('pilgrimageMapDiv');
  if (!mount || typeof L === 'undefined') return;

  if (pilgrimageMap) pilgrimageMap.remove();
  mount.replaceChildren();
  pilgrimageMap = null;
  liveMarker = null;
  stopMarkers = {};
  routeBounds = null;
  currentMapStageIndex = -1;
  mapFollowSuspended = false;
  isOverviewMode = false;

  const data = episode();
  try {
    pilgrimageMap = L.map(mount, { scrollWheelZoom: false, tap: true });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(pilgrimageMap);

    pilgrimageMap.on('click', () => pilgrimageMap.scrollWheelZoom.enable());
    mount.addEventListener('mouseleave', () => pilgrimageMap?.scrollWheelZoom.disable());
    pilgrimageMap.on('dragstart zoomstart', (event) => {
      if (event.originalEvent) mapFollowSuspended = true;
    });

    const allLinePoints = [];
    data.lines.forEach((line) => {
      const latLngs = line.keys.map((key) => {
        const point = data.points[key];
        const latLng = [point.lat, point.lng];
        allLinePoints.push(latLng);
        return latLng;
      });
      const ferry = line.kind === 'ferry';
      L.polyline(latLngs, {
        color: ferry ? '#daa63a' : '#ef7928',
        weight: ferry ? 3 : 4,
        opacity: ferry ? .8 : .92,
        dashArray: ferry ? '3 10' : null,
        lineJoin: 'round'
      }).addTo(pilgrimageMap);
      addRouteDirectionArrow(latLngs, pilgrimageMap);
    });

    data.stages.filter((stage) => stage.mapMarker).forEach((stage) => {
      const point = data.points[stage.pointKey || stage.key];
      if (!point) return;
      const marker = L.marker([point.lat, point.lng], {
        icon: makeStopDivIcon(stage, 'idle'),
        keyboard: true,
        title: stage.label
      })
        .addTo(pilgrimageMap)
        .bindTooltip(stage.label, { direction: 'top', offset: [0, -14] })
        .on('click', () => jumpToScene(stage.time, document.querySelector(`.rail-node[data-rail="${stage.key}"]`)));
      stopMarkers[stage.key] = marker;
    });

    if (data.goal) {
      const goalPoint = data.points[data.goal.pointKey];
      L.marker([goalPoint.lat, goalPoint.lng], {
        icon: L.divIcon({
          className: 'stop-marker-leaflet-icon',
          html: `<div class="stop-marker-dot goal-marker"><span>${data.goal.icon}</span></div>`,
          iconSize: [34, 34], iconAnchor: [17, 17]
        })
      }).addTo(pilgrimageMap).bindTooltip(data.goal.label, { direction: 'top', offset: [0, -14] });
    }

    const start = getInterpolatedPosition(0);
    liveMarker = L.marker([start.lat, start.lng], {
      icon: L.divIcon({
        className: 'live-marker-leaflet-icon',
        html: '<div class="live-marker-wrap"><div class="live-marker-pulse"></div><div class="live-marker-dot"></div></div>',
        iconSize: [22, 22], iconAnchor: [11, 11]
      }),
      zIndexOffset: 1000,
      interactive: false
    }).addTo(pilgrimageMap);

    routeBounds = L.latLngBounds(allLinePoints);
    pilgrimageMap.setView([data.initialView.lat, data.initialView.lng], data.initialView.zoom);
    const overviewButton = document.getElementById('mapOverviewBtn');
    if (overviewButton) overviewButton.textContent = '全体を見る';
    setTimeout(() => pilgrimageMap?.invalidateSize(), 250);
  } catch (error) {
    console.error('[旅の記録] 地図の初期化に失敗しました。', error);
  }
}

function bindRailButtons() {
  document.querySelectorAll('.rail-node').forEach((node) => {
    node.addEventListener('click', () => jumpToScene(Number.parseInt(node.dataset.jumpTime, 10), node));
  });
}

function showRouteOverview() {
  if (!pilgrimageMap) return;
  const button = document.getElementById('mapOverviewBtn');

  if (!isOverviewMode) {
    if (!routeBounds) return;
    isOverviewMode = true;
    mapFollowSuspended = true;
    pilgrimageMap.flyToBounds(routeBounds, { padding: [28, 28], duration: .8 });
    if (button) button.textContent = '現在地を見る';
  } else {
    isOverviewMode = false;
    mapFollowSuspended = false;
    if (liveMarker) {
      const position = liveMarker.getLatLng();
      pilgrimageMap.flyTo(position, Math.max(pilgrimageMap.getZoom(), 16), { duration: .8 });
    }
    if (button) button.textContent = '全体を見る';
  }
}

function updateMapProgress(seconds, options = {}) {
  if (episode().presentation === 'dining') return;
  const force = Boolean(options.force);
  const suppressPan = Boolean(options.suppressPan);
  const data = episode();
  const stageIndex = stageIndexFromTime(seconds);
  const stageChanged = stageIndex !== currentMapStageIndex;
  currentMapStageIndex = stageIndex;

  if (liveMarker) {
    const position = getInterpolatedPosition(seconds);
    liveMarker.setLatLng([position.lat, position.lng]);

    if (pilgrimageMap && force) {
      mapFollowSuspended = false;
      isOverviewMode = false;
      const button = document.getElementById('mapOverviewBtn');
      if (button) button.textContent = '全体を見る';
      pilgrimageMap.flyTo([position.lat, position.lng], Math.max(pilgrimageMap.getZoom(), 16), { duration: .7 });
    } else if (pilgrimageMap && !suppressPan && !mapFollowSuspended && stageChanged && stageIndex >= 0) {
      pilgrimageMap.panTo([position.lat, position.lng], { animate: true, duration: .45 });
    }
  }

  document.querySelectorAll('.rail-node').forEach((node) => {
    const index = data.stages.findIndex((stage) => stage.key === node.dataset.rail);
    node.classList.toggle('reached', index <= stageIndex && index >= 0);
    node.classList.toggle('active', index === stageIndex);
  });

  document.querySelectorAll('.rail-connector').forEach((connector, index) => {
    connector.classList.toggle('filled', stageIndex >= index + 1);
  });

  data.stages.filter((stage) => stage.mapMarker).forEach((stage) => {
    const marker = stopMarkers[stage.key];
    if (!marker) return;
    const index = data.stages.findIndex((entry) => entry.key === stage.key);
    const state = index === stageIndex ? 'active' : (index <= stageIndex && index >= 0 ? 'reached' : 'idle');
    marker.setIcon(makeStopDivIcon(stage, state));
    if (stageChanged && index === stageIndex && stageIndex >= 0) pulseStopMarker(stage.key);
  });
}

function initVideoSync() {
  window.setInterval(() => {
    if (!ainoshimaPlayer || !ainoshimaPlayerReady || typeof ainoshimaPlayer.getCurrentTime !== 'function') return;
    try {
      updateMapProgress(ainoshimaPlayer.getCurrentTime());
    } catch (_) {}
  }, 300);
}

document.addEventListener('DOMContentLoaded', () => {
  const requestedEpisode = new URLSearchParams(window.location.search).get('episode');
  const latestEpisode = Object.keys(EPISODES).sort((left, right) => Number(right) - Number(left))[0] || '1';
  setEpisode(EPISODES[requestedEpisode] ? requestedEpisode : latestEpisode);

  document.querySelectorAll('[data-episode]').forEach((button) => {
    button.addEventListener('click', () => setEpisode(button.dataset.episode, { focus: true }));
  });

  initSectionNav();
  initVideoSync();
});

(function watchForYouTubeApi() {
  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    if (ainoshimaPlayer) {
      window.clearInterval(timer);
      return;
    }
    if (typeof YT !== 'undefined' && YT.Player) {
      initAinoshimaPlayerIfNeeded();
      window.clearInterval(timer);
      return;
    }
    if (attempts >= 24) window.clearInterval(timer);
  }, 500);
})();

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closePicModal();
});
