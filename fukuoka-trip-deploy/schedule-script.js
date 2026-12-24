// BUILD: v18.8-rakuten-final-itinerary-20260829
const heroItems = [
  {
    img: "https://anihonetwallpaper.com/image/2026/04/202600513-Gakuen_idolmaster-SupportCard.jpg",
    english: "",
    japanese: "長旅おつかれさま！空の上から始まる、2人の約束。"
  },
  {
    img: "https://anihonetwallpaper.com/image/2026/04/202600542-Gakuen_idolmaster-SupportCard.jpg",
    english: "",
    japanese: "あなたとふたり、電車に揺られて目的地へ向かう。"
  },
  {
    img: "https://anihonetwallpaper.com/image/2025/01/202500041-Gakuen_idolmaster-SupportCard.jpg",
    english: "",
    japanese: "停留所で並んで待つ、心も温まるようなひととき。"
  }
];

const showtimeIdols = [
  {
    url: "https://anihonetwallpaper.com/image/2026/04/202600509-Gakuen_idolmaster-HanamiSaki.jpg",
    name: "花海 咲季",
    lines: [
      { text: "あなたにプロデュースされている", big: false },
      { text: "わたしこそが、", big: false },
      { text: "最強のわたしだもの！", big: true }
    ],
    isKotone: false
  },
  {
    url: "https://anihonetwallpaper.com/image/2026/01/202600046-Gakuen_idolmaster-TsukimuraTemari.jpg",
    name: "月村 手毬",
    lines: [
      { text: "合理的に、ストイックに、", big: false },
      { text: "がむしゃらに、私たちらしく。", big: false },
      { text: "リベンジのはじまりです！", big: true }
    ],
    isKotone: false
  },
  {
    url: "https://anihonetwallpaper.com/image/2025/08/202501273-Gakuen_idolmaster-FujitaKotone.jpg",
    name: "藤田 ことね",
    lines: [
      { text: "ただぁ・・・あたし、", big: false },
      { text: "すっごく落ち込みやすいんでぇ……", big: false },
      { text: "毎日！思いっきり！", big: false },
      { text: "甘やかして欲しいでぇ～～～す♡", big: true }
    ],
    isKotone: true
  },
  {
    url: "https://anihonetwallpaper.com/image/2025/07/202501143-Gakuen_idolmaster-ShinosawaHiro.jpg",
    name: "篠澤 広",
    lines: [
      { text: "こんなにプレッシャーを感じたのは初めて…", big: false },
      { text: "任せて、", big: false },
      { text: "死ぬ気で行ってくる。", big: true }
    ],
    isKotone: false
  },
  {
    url: "https://image02.seesaawiki.jp/g/u/gakumasu/f14e955a24821c36.png",
    name: "雨夜 燕",
    lines: [
      { text: "私は、貴様を信じている…", big: false },
      { text: "だから、", big: false },
      { text: "貴様も私を信じろ！", big: true }
    ],
    isKotone: false
  }
];

const day2VenueTransitionTypes = {
  RETURN_HOTEL: 'return-hotel',
  DIRECT_PALACE: 'direct-palace'
};

const DAY2_CONSTRAINTS = {
  liveStartMinutes: 16 * 60 + 30,
  directPalaceHardDeadlineMinutes: 16 * 60,
  returnHotelFixedDepartureMinutes: 15 * 60,
  returnHotelLatestStartMinutes: 14 * 60 + 30
};

// Day3: the real hard requirement is arrival at Fukuoka Airport DOMESTIC terminal by 13:40.
// 13:00 is no longer treated as a fixed "leave hotel" deadline when a sightseeing plan is active.
const DAY3_CONSTRAINTS = {
  flightDepartureMinutes: 14 * 60 + 10,
  domesticTerminalHardArrivalMinutes: 13 * 60 + 40,
  domesticTerminalPreferredArrivalMinutes: 13 * 60 + 15,
  shuttleMaxWaitMinutes: 7,
  shuttleTravelMinutes: 11
};

const tourPlanData = {
  day1: [
    {
      id: 'kushida-canal',
      name: '櫛田神社＋キャナルシティ',
      badge: '🛡️安定',
      image: 'https://www.crossroadfukuoka.jp/storage/special_features/760/responsive_images/3GNk1cBu9O6Vdmu0nrMr7pa0LuaBqHnIAT1VZu6u__1673_1115.jpg',
      risk: 1,
      fatigue: 1,
      margin: 5,
      safety: 5,
      description: '16:00チェックイン後、ホテル周辺で落ち着いて参拝と散策を行う。初日の移動に最も安定。',
      conditions: ['16:00チェックイン後なら基本的に実行可能'],
      cancelConditions: ['チェックインが遅れる'],
      timeline: [
        { offset: 0, duration: 20, type: 'move', label: 'ホテル出発' },
        { offset: 20, duration: 45, type: 'visit', label: '櫛田神社' },
        { offset: 65, duration: 60, type: 'visit', label: 'キャナルシティ散策' }
      ]
    },
    {
      id: 'tenjin-bay',
      name: '天神～長浜・博多湾ウォーク',
      badge: '🔥ギャンブル',
      image: 'https://yokanavi.com/rails/active_storage/representations/proxy/eyJfcmFpbHMiOnsiZGF0YSI6MjI2MDgsInB1ciI6ImJsb2JfaWQifX0=--3f9c6fad808d16acd36e4b162c99973a5edb55de/eyJfcmFpbHMiOnsiZGF0YSI6eyJmb3JtYXQiOiJ3ZWJwIiwicmVzaXplX3RvX2ZpdCI6WzE5MjAsMTA4MF0sInNhdmVyIjp7InF1YWxpdHkiOjYwfX0sInB1ciI6InZhcmlhdGlvbiJ9fQ==--9412fc59a84ab8e207844bad8d5bb62422853cb5/feature_03_yakei_06-1024x683.jpg',
      risk: 4,
      fatigue: 5,
      margin: 2,
      safety: 2,
      description: '天神から長浜・博多湾まで広く移動し、体力と時間に負荷がかかる。',
      conditions: ['チェックイン後すぐ出発', '天候が良い', '体力に余裕がある'],
      cancelConditions: ['チェックインが遅れる', '雨天', '疲れている'],
      timeline: [
        { offset: 0, duration: 25, type: 'move', label: 'ホテル出発' },
        { offset: 25, duration: 60, type: 'visit', label: '天神エリア散策' },
        { offset: 85, duration: 60, type: 'visit', label: '長浜・博多湾散策' }
      ]
    }
  ],
  day2: [
    {
      id: 'bayside-sunpalace',
      name: 'ベイサイドプレイス＋サンパレス周辺',
      badge: '🛡️安定',
      image: 'https://www.baysideplace.jp/wp-content/themes/bayside2025/img/top/slider/slide-fix03.jpg',
      risk: 1,
      fatigue: 1,
      margin: 5,
      safety: 5,
      description: 'ライブ会場に近い範囲で散策し、余裕を持ってサンパレスへ戻る基本プラン。',
      conditions: ['朝から出発できる', '天候が良い', '15:30頃までにサンパレスへ戻れる'],
      cancelConditions: ['出発が遅れる', '天候が悪い', '15:30到着が難しくなった'],
      venueTransition: {
        supportedModes: [
          day2VenueTransitionTypes.RETURN_HOTEL,
          day2VenueTransitionTypes.DIRECT_PALACE
        ],
        defaultMode: day2VenueTransitionTypes.DIRECT_PALACE
      },
      timeline: [
        { offset: 0, duration: 20, type: 'move', label: 'ホテル → ベイサイドプレイス博多' },
        { offset: 20, duration: 40, type: 'visit', label: 'ベイサイドプレイス散策' },
        { offset: 60, duration: 8, type: 'move', label: 'ベイサイドプレイス博多 → 福岡サンパレス' }
      ]
    },
    {
      id: 'seaside-mochi',
      name: 'シーサイドももち海浜公園＋福岡タワー',
      badge: '⚡挑戦',
      image: 'https://www.crossroadfukuoka.jp/storage/tourism_attractions/12437/responsive_images/qJ6e98Ao9gS3vkALUhIOwmhnZf0Ay0JntTZFnqdl__1673_1115.jpg',
      risk: 2,
      fatigue: 2,
      margin: 4,
      safety: 4,
      description: '海辺と福岡タワーを回りつつ、サンパレスへ戻る時間配分の良い中間プラン。',
      conditions: ['朝から出発できる', '天候が良い', '15:30頃までにサンパレスへ戻れる'],
      cancelConditions: ['出発が遅れる', '天候が悪い', '移動に時間がかかっている', '15:30到着が難しくなった'],
      venueTransition: {
        supportedModes: [day2VenueTransitionTypes.RETURN_HOTEL, day2VenueTransitionTypes.DIRECT_PALACE],
        defaultMode: day2VenueTransitionTypes.DIRECT_PALACE
      },
      boardingBufferMinutes: 5,
      outboundBusCandidates: [
        { departure: '10:35', arrival: '11:04', label: '西鉄バス306番' },
        { departure: '10:55', arrival: '11:24', label: '西鉄バス306番' },
        { departure: '11:15', arrival: '11:44', label: '西鉄バス306番' },
        { departure: '11:35', arrival: '12:04', label: '西鉄バス306番' },
        { departure: '12:20', arrival: '12:49', label: '西鉄バス306番', from: '博多バスターミナル', to: '福岡タワー南口', route: '306', fare: 260 }
      ],
      returnBusCandidates: [
        { departure: '13:17', arrival: '13:29', label: '西鉄バス302番' },
        { departure: '13:47', arrival: '13:59', label: '西鉄バス302番予備便' },
        { departure: '14:17', arrival: '14:29', label: '西鉄バス302番', from: '福岡タワー南口', to: '那の津口［ボートレース福岡入口］', route: '302' },
        { departure: '15:17', arrival: '15:29', label: '西鉄バス302番', from: '福岡タワー南口', to: '那の津口［ボートレース福岡入口］', route: '302' }
      ],
      hotelReturnCandidates: [
        {
          departure: '13:17',
          busArrival: '13:50',
          arrival: '14:00',
          label: '福岡タワー→ホテル（302番→博多駅→徒歩）',
          from: '福岡タワー南口',
          via: '博多駅西日本シティ銀行前F',
          to: 'BOUNCEE by RIHGA 福岡博多',
          route: '302',
          walkMinutes: 10
        },
        {
          departure: '13:47',
          busArrival: '14:20',
          arrival: '14:30',
          label: '福岡タワー→ホテル（302番→博多駅→徒歩）',
          from: '福岡タワー南口',
          via: '博多駅西日本シティ銀行前F',
          to: 'BOUNCEE by RIHGA 福岡博多',
          route: '302',
          walkMinutes: 10
        }
      ],
      timeline: [
        { offset: 0, duration: 69, type: 'move', label: 'ホテル → シーサイドももち海浜公園' },
        { offset: 69, duration: 60, type: 'visit', label: 'シーサイドももち海浜公園' },
        { offset: 129, duration: 5, type: 'move', label: 'シーサイドももち海浜公園 → 福岡タワー' },
        { offset: 134, duration: 40, type: 'visit', label: '福岡タワー' },
        { offset: 174, duration: 49, type: 'move', label: '福岡タワー → 福岡サンパレス' }
      ]
    },
    {
      id: 'shika-island',
      name: '志賀島サイクリング',
      badge: '⚡挑戦',
      image: 'https://www.crossroadfukuoka.jp/storage/tourism_attractions/12478/responsive_images/qxkydduNJq6wjmjt2I3sGlizhrXxPI800Xw8xy7u__1660_1091.jpg',
      risk: 3,
      fatigue: 4,
      margin: 3,
      safety: 3,
      description: '市営渡船またはJR香椎線＋西鉄バスで志賀島へ向かい、サイクリング後はその時点で安全な帰路を選ぶ。',
      conditions: ['朝早く出発', '天候が良い', '公共交通が通常運行', '自転車を利用できる', 'ライブに十分な余裕を残せる'],
      cancelConditions: ['出発が遅れる', '雨・強風', '渡船・JR・バスの遅延や運休', '15:00ホテル帰還または16:00会場到着が難しくなった'],
      venueTransition: {
        supportedModes: [
          day2VenueTransitionTypes.RETURN_HOTEL,
          day2VenueTransitionTypes.DIRECT_PALACE
        ],
        defaultMode: day2VenueTransitionTypes.DIRECT_PALACE
      },

      // Timetable-dependent plan settings
      mode: 'timetable',
      prepDeadline: '16:00',
      boardingBufferMinutes: 10,
      disembarkBufferMinutes: 5,
      hotelPortSlackMinutes: 5,
      cyclePickupMinutes: 10,
      cycleReturnMinutes: 10,

      timetableSources: [
        {
          label: '福岡市営渡船 時刻表・運賃',
          url: 'https://www.city.fukuoka.lg.jp/kowan/kyakusen/hakata-port/hyo.html',
          sourceType: 'official'
        },
        {
          label: '福岡市 志賀島島内線 時刻表',
          url: 'https://www.city.fukuoka.lg.jp/jutaku-toshi/chiikikotsu/machi/documents/sikanosima.pdf',
          sourceType: 'official'
        },
        {
          label: 'JR九州 駅別時刻表',
          url: 'https://www.jrkyushu-timetable.jp/',
          sourceType: 'official'
        }
      ],

      ports: {
        originPortId: 'hakata-port',
        destPortId: 'shika-island',
        boardingBufferMinutes: 10,
        disembarkBufferMinutes: 5
      },

      hotelToPort: {
        minutes: 23,
        sourceType: 'estimated',
        sourceLabel: 'ホテル→祇園町バス停→西鉄バス99番→博多ふ頭（現行経路で約23分・260円）'
      },

      portToSunpalace: {
        minutes: 8,
        sourceType: 'estimated',
        sourceLabel: '福岡サンパレス公式・ベイサイドプレイス間 徒歩約8分'
      },

      minSightseeingMinutes: 60,
      recommendedSightseeingMinutes: 90,

      timetables: {
        holiday: {
          outbound: [
            { departure: '07:00', arrival: '07:30', sourceType: 'official' },
            { departure: '08:20', arrival: '08:50', sourceType: 'official' },
            { departure: '09:40', arrival: '10:10', sourceType: 'official' },
            { departure: '10:40', arrival: '11:10', sourceType: 'official' },
            { departure: '11:40', arrival: '12:10', sourceType: 'official' },
            { departure: '13:10', arrival: '13:40', sourceType: 'official' },
            { departure: '13:50', arrival: '14:20', sourceType: 'official' },
            { departure: '14:50', arrival: '15:20', sourceType: 'official' },
            { departure: '15:20', arrival: '15:50', sourceType: 'official' }
          ],

          return: [
            { departure: '06:20', arrival: '06:50', sourceType: 'official' },
            { departure: '07:40', arrival: '08:10', sourceType: 'official' },
            { departure: '09:00', arrival: '09:30', sourceType: 'official' },
            { departure: '10:00', arrival: '10:30', sourceType: 'official' },
            { departure: '11:00', arrival: '11:30', sourceType: 'official' },
            { departure: '12:00', arrival: '12:30', sourceType: 'official' },
            { departure: '13:05', arrival: '13:35', sourceType: 'official' },
            { departure: '14:00', arrival: '14:30', sourceType: 'official' },
            { departure: '14:40', arrival: '15:10', sourceType: 'official' }
          ]
        }
      }
    },
    {
      id: 'aitoshima',
      name: '相島・猫島ショート突撃',
      badge: '🔥ギャンブル',
      image: 'https://fukuoka-yokamon.com/wp-content/uploads/2018/12/201811R0091321.jpg',
      risk: 5,
      fatigue: 3,
      margin: 2,
      safety: 2,
      description: '短時間の島散策に絞り、ライブ最優先の意識が強い場合のハイリスクプラン。',
      conditions: ['朝早く出発', '天候が良い', '渡船が通常運航', '帰りの船に確実に乗れる', '15:30頃までに戻れる'],
      cancelConditions: ['出発が遅れる', '渡船に遅延・欠航', '天候が悪い', '帰りの船に乗れない可能性がある', 'サンパレス到着が15:30を超える可能性がある'],
      venueTransition: {
        supportedModes: [
          day2VenueTransitionTypes.RETURN_HOTEL,
          day2VenueTransitionTypes.DIRECT_PALACE
        ],
        defaultMode: day2VenueTransitionTypes.DIRECT_PALACE
      },

      // Timetable-dependent plan settings
      mode: 'timetable',
      prepDeadline: '12:00',
      boardingBufferMinutes: 15,
      disembarkBufferMinutes: 5,

      timetableSources: [
        {
          label: '新宮町 相島渡船 時刻表',
          url: 'https://www.town.shingu.fukuoka.jp/soshiki/11/aitoshima.html',
          sourceType: 'official'
        }
      ],

      ports: {
        originPortId: 'shingu-port',
        destPortId: 'aitoshima-port',
        boardingBufferMinutes: 15,
        disembarkBufferMinutes: 5
      },

      hotelToPort: {
        minutes: 72,
        sourceType: 'estimated',
        sourceLabel: 'Google Maps 経路推定'
      },

      portToSunpalace: {
        minutes: 70,
        sourceType: 'estimated',
        sourceLabel: 'Google Maps 経路推定'
      },

      minSightseeingMinutes: 90,
      recommendedSightseeingMinutes: 150,

      timetables: {
        seasonal: {
          outbound: [
            { departure: '07:50', arrival: '08:07', sourceType: 'official' },
            { departure: '09:20', arrival: '09:37', sourceType: 'official' },
            { departure: '11:30', arrival: '11:47', sourceType: 'official' },
            { departure: '14:30', arrival: '14:47', sourceType: 'official' },
            { departure: '16:40', arrival: '16:57', sourceType: 'official' },
            { departure: '18:10', arrival: '18:27', sourceType: 'official' }
          ],
          return: [
            { departure: '07:00', arrival: '07:17', sourceType: 'official' },
            { departure: '08:40', arrival: '08:57', sourceType: 'official' },
            { departure: '10:50', arrival: '11:07', sourceType: 'official' },
            { departure: '13:50', arrival: '14:07', sourceType: 'official' },
            { departure: '16:00', arrival: '16:17', sourceType: 'official' },
            { departure: '17:30', arrival: '17:47', sourceType: 'official' }
          ]
        }
      }
    },
    {
      id: 'dazaifu',
      name: '太宰府天満宮',
      badge: '🔥ギャンブル',
      image: 'https://img.rurubu.jp/img_srw/andmore/images/0000522875/wXRS35Yn0gD09NOFsOLgH0w3ZKkmuRcECbiUGA6o.png',
      risk: 4,
      fatigue: 3,
      margin: 2,
      safety: 2,
      description: '移動時間が大きいため、ライブ優先なら避けたい高リスクプラン。',
      conditions: ['朝早く出発', '移動が予定通り', '15:30頃までに戻れる'],
      cancelConditions: ['出発が遅れる', '移動に時間がかかる', '15:30到着が難しくなる'],
      timeline: [
        { offset: 0, duration: 15, type: 'move', label: 'ホテル出発' },
        { offset: 15, duration: 35, type: 'move', label: '天神から太宰府へ移動' },
        { offset: 50, duration: 5, type: 'move', label: '太宰府駅から太宰府天満宮へ移動' },
        { offset: 55, duration: 40, type: 'visit', label: '太宰府天満宮観光' },
        { offset: 95, duration: 5, type: 'move', label: '太宰府天満宮から太宰府駅へ移動' },
        { offset: 100, duration: 35, type: 'move', label: '太宰府から天神へ移動' },
        { offset: 135, duration: 20, type: 'move', label: '天神から福岡サンパレスへ移動' }
      ]
    }
  ],
  day3: [
    {
      id: 'ohori',
      name: '大濠公園・水辺散策',
      badge: '🛡️安定',
      image: 'https://www.crossroadfukuoka.jp/storage/special_features/366/responsive_images/OxFeWAYRn7OMlPKRe3aGovZ9dmIKygKMLkCjl3JQ__1673_1115.jpg',
      risk: 1,
      fatigue: 2,
      margin: 5,
      safety: 5,
      implementationReady: true,
      description: '大濠公園をゆったり散策し、その後余裕を持って空港へ向かう。',
      conditions: ['朝早めに出発', '荷物の処理方法が決まっている', '空港到着に十分な余裕がある'],
      cancelConditions: ['出発が遅れる', '移動に時間がかかる', '空港到着時間に余裕がなくなる'],
      timeline: [
        { offset: 0, duration: 20, type: 'move', label: 'ホテル → 大濠公園' },
        { offset: 20, duration: 60, type: 'visit', label: '大濠公園散策' },
        { offset: 80, duration: 25, type: 'move', label: '大濠公園 → 福岡空港' }
      ]
    },
    {
      id: 'dazaifu-return',
      name: '太宰府天満宮',
      badge: '⚡挑戦',
      image: 'https://img.rurubu.jp/img_srw/andmore/images/0000522875/wXRS35Yn0gD09NOFsOLgH0w3ZKkmuRcECbiUGA6o.png',
      risk: 3,
      fatigue: 3,
      margin: 3,
      safety: 3,
      implementationReady: true,
      description: '平日の太宰府ライナーバス「旅人」を使い、帰路は太宰府から福岡空港国際線へ直行。国内線13:40到着を絶対条件に組む。',
      conditions: ['8:30頃までにホテルを出発できる', '荷物を持って移動できる、または事前に処理済み', '太宰府ライナーバス「旅人」が通常運行'],
      cancelConditions: ['ホテル出発が9:00以降になる', '旅人に大幅な道路遅延が出ている', '荷物処理で追加時間が必要になる'],
      minSightseeingMinutes: 60,
      day3Evaluator: 'dazaifu-weekday'
    },
    {
      id: 'nogi-island',
      name: '能古島弾丸',
      badge: '⚡早朝限定',
      image: 'https://www.crossroadfukuoka.jp/storage/tourism_attractions/12460/responsive_images/CKPqyyWbqsNfbcYhELu10rNzenPr3l5moup0H2Sg__1673_1255.jpg',
      risk: 4,
      fatigue: 4,
      margin: 4,
      safety: 4,
      implementationReady: true,
      description: '7:30ホテル出発限定。姪浜9:15発の市営渡船で能古島へ渡り、港周辺を80分散策。11:00能古発で戻り、福岡空港国内線へ12:30頃到着する安全側の弾丸プラン。',
      conditions: ['7:30までにホテルを出発できる', '06:30から朝食を取れる', '荷物を持って移動できる、または事前に処理済み', '福岡市営渡船が通常運航'],
      cancelConditions: ['7:30を過ぎる', '渡船の欠航・大幅な遅延', '強風・荒天', '荷物処理で追加時間が必要になる'],
      minSightseeingMinutes: 80,
      day3Evaluator: 'noko-weekday'
    }
  ]
};

const scheduleProducerUser = (() => {
  const p = new URLSearchParams(window.location.search);
  const requested = p.get('user');
  const stored = localStorage.getItem('fukuokaActiveUser');
  return requested === 'shieba' || requested === 'hinako' ? requested : (stored === 'shieba' ? 'shieba' : 'hinako');
})();
const tourPlanStateKey = `fukuokaTourPlanState:${scheduleProducerUser}`;
// v4以前の共通保存データがあれば、最初の1回だけ現在ユーザー側へ移行。
if (!localStorage.getItem(tourPlanStateKey) && localStorage.getItem('fukuokaTourPlanState')) {
  localStorage.setItem(tourPlanStateKey, localStorage.getItem('fukuokaTourPlanState'));
}
const tourPlanLocationOptions = [
  { value: 'hotel', label: 'ホテル', detail: 'ホテルを出発点にします。' },
  { value: 'hakata', label: '博多駅', detail: '博多駅を出発点にします。' },
  { value: 'current', label: '現在の観光地', detail: '今いる観光地から続けます。' },
  { value: 'airport', label: '福岡空港', detail: '空港側から動きます。' }
];
const tourPlanTimeModes = [
  { value: 'realtime', label: '現在時刻から計算', detail: '当日に今の時刻を基準にします。' },
  { value: 'custom', label: '日時を指定', detail: '事前確認や別の時刻で試算します。' }
];
const tourPlanBaseSchedules = {
  day1: [
    { time: '16:00', title: 'チェックイン・荷物整理', detail: 'ホテルへ到着して荷物を落とします。', fixed: true },
    { time: '17:30', title: 'ホテル周辺散策', detail: 'ゆっくり観光を始めます。', fixed: false }
  ],
  day2: [
    { time: '06:30', title: 'ホテル朝食', detail: '朝食と出発準備を済ませます。', fixed: true },
    { time: '10:30', title: '空き時間', detail: '観光プラン挿入候補です。', fixed: false },
    { time: '15:30', title: '福岡サンパレス周辺到着・ライブ準備', detail: 'ライブ前の準備を始めます。', fixed: true },
    { time: '16:30', title: '福岡サンパレス ホール ライブ', detail: 'ライブ本番です。', fixed: true }
  ],
  day3: [
    { time: '08:00', title: '朝食', detail: 'ホテルで朝食をとります。', fixed: true },
    { time: '09:30', title: 'チェックアウト・荷物整理', detail: 'ホテル出発前の整理です。', fixed: true },
    { time: '13:00', title: 'ホテル→福岡空港', detail: '空港へ移動します。', fixed: true },
    { time: '14:10', title: '福岡空港発', detail: 'フライト出発です。', fixed: true }
  ]
};

const tourPlanRouteDefinitions = {
  day1: {
    'kushida-canal': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: '櫛田神社',
        destinationIcon: '⛩️',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        distanceMeters: 1100,
        distanceText: '約1.1km',
        fare: 0,
        fareText: '無料',
        title: 'ホテル → 櫛田神社',
        summary: 'ホテルから櫛田神社までは徒歩移動が現実的です。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('櫛田神社') + '&travelmode=walking',
        searchLabel: '🔍 ホテル→櫛田神社を検索',
        procon: `<div class="route-pro">✔ <b>メリット:</b> ホテルから櫛田神社へは徒歩で十分到達できます。</div><div class="route-con">✖ <b>デメリット:</b> 歩行距離があるため移動時は歩きやすい靴がおすすめです。</div>`
      },
      {
        origin: '櫛田神社',
        originIcon: '⛩️',
        destination: 'キャナルシティ',
        destinationIcon: '🏬',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 10,
        fare: 0,
        fareText: '無料',
        title: '櫛田神社 → キャナルシティ',
        summary: '次の観光地への移動です。',
        recommended: false,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('櫛田神社') + '&destination=' + encodeURIComponent('キャナルシティ博多') + '&travelmode=walking',
        searchLabel: '🔍 櫛田神社→キャナルシティを検索'
      }
    ],
    'tenjin-bay': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: '天神',
        destinationIcon: '🌆',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '約1.6km',
        durationMinutes: 20,
        fare: 0,
        fareText: '無料',
        title: 'ホテル → 天神',
        summary: '徒歩を基本とし、天神へ向かいます。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('天神') + '&travelmode=walking',
        searchLabel: '🔍 ホテル→天神を検索',
        options: [
          {
            mode: 'walk',
            modeType: 'walk',
            modeIcon: '🚶',
            modeLabel: '🚶 徒歩',
            title: '徒歩',
            summary: 'ホテルから天神方面へ直進する徒歩ルートです。天神地下街方面まで歩けます。',
            durationMinutes: 20,
            distanceText: '約1.6km',
            fare: 0,
            fareText: '無料',
            recommended: true,
            searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('天神') + '&travelmode=walking',
            searchLabel: '🔍 徒歩ルートを検索'
          },
          {
            mode: 'train',
            modeType: 'train',
            modeIcon: '🚇',
            modeLabel: '🚇 地下鉄',
            title: '地下鉄',
            summary: 'ホテル近くの櫛田神社前駅から七隈線を利用し、天神南駅へ向かいます。駅までの徒歩が必要です。',
            durationMinutes: 15,
            distanceText: '約2.5km',
            fare: 210,
            fareText: '210円',
            recommended: false,
            searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('天神南駅') + '&travelmode=transit',
            searchLabel: '🔍 地下鉄ルートを検索'
          }
        ]
      },
      {
        origin: '天神',
        originIcon: '🌆',
        destination: '長浜・博多湾',
        destinationIcon: '🌊',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '約2.4km',
        durationMinutes: 20,
        fare: 0,
        fareText: '無料',
        title: '天神 → 長浜・博多湾',
        summary: '天神から長浜・博多湾へ徒歩で移動しつつ散策します。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('天神') + '&destination=' + encodeURIComponent('長浜・博多湾') + '&travelmode=walking',
        searchLabel: '🔍 天神→長浜・博多湾を検索',
        options: [
          {
            mode: 'walk',
            modeType: 'walk',
            modeIcon: '🚶',
            modeLabel: '🚶 徒歩',
            title: '徒歩',
            summary: '徒歩で福岡の街並みを楽しみながら長浜・博多湾まで移動します。',
            durationMinutes: 20,
            distanceText: '約2.4km',
            fare: 0,
            fareText: '無料',
            recommended: true,
            searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('天神') + '&destination=' + encodeURIComponent('長浜・博多湾') + '&travelmode=walking',
            searchLabel: '🔍 徒歩ルートを検索'
          },
          {
            mode: 'bus',
            modeType: 'bus',
            modeIcon: '🚌',
            modeLabel: '🚌 バス',
            title: 'バス',
            summary: '西鉄BRTなどでウォーターフロント方面へ向かいます。時間短縮が必要な場合の代替候補です。',
            durationMinutes: 15,
            distanceText: '約5.2km',
            fare: 210,
            fareText: '210円',
            recommended: false,
            searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('天神') + '&destination=' + encodeURIComponent('長浜・博多湾') + '&travelmode=transit',
            searchLabel: '🔍 バスルートを検索'
          }
        ]
      }
    ]
  },
  day2: {
    'bayside-sunpalace': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: 'ベイサイドプレイス博多',
        destinationIcon: '🏬',
        mode: 'train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚇 公共交通',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        title: 'ホテル → ベイサイドプレイス博多',
        summary: 'ホテルからベイサイドプレイス博多へは公共交通機関の利用がおすすめです。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('Bayside Place Fukuoka') + '&travelmode=transit',
        searchLabel: '🔍 ベイサイドプレイス博多への経路を検索'
      },
      {
        origin: 'ベイサイドプレイス博多',
        originIcon: '🏬',
        destination: '福岡サンパレス',
        destinationIcon: '🏛️',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        durationMinutes: 8,
        distanceMeters: null,
        distanceText: '',
        fare: 0,
        fareText: '無料',
        title: 'ベイサイドプレイス博多 → 福岡サンパレス',
        summary: 'ベイサイドプレイス博多からサンパレスまでは徒歩約8分です。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('Bayside Place Fukuoka') + '&destination=' + encodeURIComponent('Fukuoka Sunpalace') + '&travelmode=walking',
        searchLabel: '🔍 サンパレスへの徒歩ルートを検索'
      }
    ],
    'seaside-mochi': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: 'シーサイドももち海浜公園',
        destinationIcon: '🏖️',
        mode: 'bus',
        modeType: 'bus',
        modeIcon: '🚌',
        modeLabel: '🚌 306番＋徒歩',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 69,
        fare: 260,
        title: 'ホテル → シーサイドももち海浜公園',
        summary: 'ホテルから博多駅・博多バスターミナル経由で西鉄バス306番に乗車し、福岡タワー南口から徒歩でシーサイドももち海浜公園へ向かいます。',
        detail: 'ホテルから博多BTまで徒歩で移動し、306番バスで福岡タワー南口まで移動後、徒歩でシーサイドももち海浜公園へ向かいます。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('シーサイドももち海浜公園') + '&travelmode=transit',
        searchLabel: '🔍 ホテル→シーサイドももち海浜公園を検索'
      },
      {
        origin: 'シーサイドももち海浜公園',
        originIcon: '🏖️',
        destination: '福岡タワー',
        destinationIcon: '🗼',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 5,
        title: 'シーサイドももち海浜公園 → 福岡タワー',
        summary: '12:09〜12:14、徒歩で福岡タワーへ移動します。信号待ちなどを含め安全に5分確保しています。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('シーサイドももち海浜公園') + '&destination=' + encodeURIComponent('福岡タワー') + '&travelmode=walking',
        searchLabel: '🔍 ももち海浜公園→福岡タワーを検索'
      },
      {
        origin: '福岡タワー',
        originIcon: '🗼',
        destination: '福岡サンパレス',
        destinationIcon: '🏛️',
        mode: 'bus',
        modeType: 'bus',
        modeIcon: '🚌',
        modeLabel: '🚌 302番',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 49,
        fare: 260,
        title: '福岡タワー → 福岡サンパレス',
        summary: '福岡タワー南口から302番バスで那の津口へ移動し、徒歩で福岡サンパレスへ向かいます。',
        detail: '福岡タワー南口で302番バスに乗車し、那の津口から徒歩で福岡サンパレスへ移動します。',
        recommended: true,
        options: [
          {
            title: '予備便：302番 13:47発 → 13:59着',
            summary: '13:47発の302番を予備便として保持します。那の津口着13:59、徒歩14分で14:13サンパレス到着。',
            mode: 'bus',
            modeType: 'bus',
            modeIcon: '🚌',
            modeLabel: '🚌 302番予備便',
            durationMinutes: 12,
            fare: 260,
            recommended: false,
            costText: '260円',
            durationText: '12分',
            distanceText: '',
            searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('福岡タワー') + '&destination=' + encodeURIComponent('福岡サンパレス') + '&travelmode=transit',
            searchLabel: '🔍 302便予備便を検索'
          }
        ],
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('福岡タワー') + '&destination=' + encodeURIComponent('福岡サンパレス') + '&travelmode=transit',
        searchLabel: '🔍 サンパレスへの経路を検索'
      }
    ],
    'dazaifu': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: '天神',
        destinationIcon: '🌆',
        mode: 'train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚇 公共交通',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        title: 'ホテル → 天神',
        summary: 'ホテルから天神へ移動し、西鉄太宰府線への乗り換え地点とします。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('西鉄福岡（天神）駅') + '&travelmode=transit',
        searchLabel: '🔍 ホテル→天神を検索'
      },
      {
        origin: '天神',
        originIcon: '🌆',
        destination: '太宰府',
        destinationIcon: '⛩️',
        mode: 'train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚇 西鉄電車',
        modeSequence: '',
        durationMinutes: 35,
        distanceMeters: null,
        distanceText: '',
        title: '天神 → 太宰府',
        summary: '西鉄福岡（天神）駅から太宰府駅まで西鉄で約35分です。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('西鉄福岡（天神）駅') + '&destination=' + encodeURIComponent('太宰府駅') + '&travelmode=transit',
        searchLabel: '🔍 太宰府への経路を検索'
      },
      {
        origin: '太宰府駅',
        originIcon: '🚉',
        destination: '太宰府天満宮',
        destinationIcon: '⛩️',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        durationMinutes: 5,
        distanceMeters: null,
        distanceText: '',
        fare: 0,
        fareText: '無料',
        title: '太宰府駅 → 太宰府天満宮',
        summary: '太宰府駅から太宰府天満宮へは徒歩約5分です。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('太宰府駅') + '&destination=' + encodeURIComponent('太宰府天満宮') + '&travelmode=walking',
        searchLabel: '🔍 太宰府駅→天満宮を検索'
      },
      {
        origin: '太宰府天満宮',
        originIcon: '⛩️',
        destination: '太宰府駅',
        destinationIcon: '🚉',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        modeSequence: '',
        durationMinutes: 5,
        distanceMeters: null,
        distanceText: '',
        fare: 0,
        fareText: '無料',
        title: '太宰府天満宮 → 太宰府駅',
        summary: '太宰府天満宮から太宰府駅までは徒歩約5分です。',
        recommended: false,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('太宰府天満宮') + '&destination=' + encodeURIComponent('太宰府駅') + '&travelmode=walking',
        searchLabel: '🔍 天満宮→太宰府駅を検索'
      },
      {
        origin: '太宰府駅',
        originIcon: '🚉',
        destination: '天神',
        destinationIcon: '🌆',
        mode: 'train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚇 西鉄電車',
        modeSequence: '',
        durationMinutes: 35,
        distanceMeters: null,
        distanceText: '',
        title: '太宰府駅 → 天神',
        summary: '太宰府駅から西鉄で天神へ戻ります。',
        recommended: false,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('太宰府駅') + '&destination=' + encodeURIComponent('西鉄福岡（天神）駅') + '&travelmode=transit',
        searchLabel: '🔍 太宰府→天神を検索'
      },
      {
        origin: '天神',
        originIcon: '🌆',
        destination: '福岡サンパレス',
        destinationIcon: '🏛️',
        mode: 'train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚇 公共交通',
        modeSequence: '',
        distanceMeters: null,
        distanceText: '',
        title: '天神 → 福岡サンパレス',
        summary: '天神から福岡サンパレスへ戻ります。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('西鉄福岡（天神）駅') + '&destination=' + encodeURIComponent('福岡サンパレス') + '&travelmode=transit',
        searchLabel: '🔍 サンパレスへの経路を検索'
      }
    ]
  },
  day3: {
    'ohori': [
      {
        origin: 'ホテル',
        originIcon: '🏨',
        destination: '大濠公園',
        destinationIcon: '🌳',
        mode: 'train+walk',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚶 徒歩 → 🚇 地下鉄空港線 → 🚶 徒歩',
        modeSequence: '<span class="route-mode-arrow">→</span><span class="route-mode-chip walk">🚶</span><span class="route-mode-arrow">→</span><span class="route-mode-chip train">🚇</span><span class="route-mode-arrow">→</span><span class="route-mode-chip walk">🚶</span>',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 20,
        fare: 260,
        fareText: '260円',
        title: 'ホテル → 大濠公園',
        summary: 'ホテルから地下鉄空港線「祇園」駅5番出口まで徒歩約5分。祇園駅から大濠公園駅まで乗換なし約8分、大濠公園駅から公園までは徒歩約7分です。',
        detail: '徒歩5分＋地下鉄約8分＋徒歩7分。地下鉄運賃260円。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('大濠公園') + '&travelmode=transit',
        searchLabel: '🔍 ホテル→大濠公園を検索',
        procon: '<div class="route-pro">✓ <b>確認済み:</b> ホテル公式は祇園駅5番出口まで徒歩約5分。地下鉄は祇園→大濠公園が直通、大濠公園公式は駅から徒歩7分。</div><div class="route-con">△ <b>安全余裕:</b> 信号待ち・ホーム移動を含め、全体20分で計上しています。</div>'
      },
      {
        origin: '大濠公園',
        originIcon: '🌳',
        destination: '福岡空港',
        destinationIcon: '✈️',
        mode: 'walk+train',
        modeType: 'train',
        modeIcon: '🚇',
        modeLabel: '🚶 徒歩 → 🚇 地下鉄空港線',
        modeSequence: '<span class="route-mode-arrow">→</span><span class="route-mode-chip walk">🚶</span><span class="route-mode-arrow">→</span><span class="route-mode-chip train">🚇</span>',
        distanceMeters: null,
        distanceText: '',
        durationMinutes: 25,
        fare: 300,
        fareText: '300円',
        title: '大濠公園 → 福岡空港',
        summary: '大濠公園から大濠公園駅まで徒歩約7分。地下鉄空港線で福岡空港駅まで乗換なし約14〜16分です。',
        detail: '徒歩7分＋地下鉄約14〜16分。乗車待ちを含め安全側に25分確保。地下鉄運賃300円。',
        recommended: true,
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('大濠公園') + '&destination=' + encodeURIComponent('福岡空港 国内線旅客ターミナル') + '&travelmode=transit',
        searchLabel: '🔍 大濠公園→福岡空港を検索',
        procon: '<div class="route-pro">✓ <b>確認済み:</b> 大濠公園→福岡空港は地下鉄空港線で乗換なし、運賃300円。</div><div class="route-con">△ <b>安全余裕:</b> 公園から駅までの徒歩と列車待ちを含め、25分で計上しています。</div>'
      }
    ],
    'dazaifu-return': [
      {
        origin: 'ホテル', originIcon: '🏨', destination: '博多バスターミナル', destinationIcon: '🚌',
        mode: 'walk', modeType: 'walk', modeIcon: '🚶', modeLabel: '🚶 徒歩', modeSequence: '',
        fare: 0, fareText: '無料', title: 'ホテル → 博多バスターミナル', recommended: true,
        summary: 'ホテルから博多駅方面へ徒歩。ホテル公式の「JR博多駅 博多口まで徒歩約10分」を基準に、バスターミナル11番のりばまで15分を確保します。',
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('バウンシー・バイ・リーガ福岡博多, 福岡県福岡市博多区祇園町5-1') + '&destination=' + encodeURIComponent('博多バスターミナル') + '&travelmode=walking',
        searchLabel: '🔍 ホテル→博多バスターミナルを確認',
        procon: '<div class="route-pro">✓ <b>確定:</b> ホテル公式はJR博多駅 博多口まで徒歩約10分。</div><div class="route-con">△ <b>安全余裕:</b> バスターミナル館内移動を含め15分で計上。</div>'
      },
      {
        origin: '博多バスターミナル', originIcon: '🚌', destination: '太宰府', destinationIcon: '⛩️',
        mode: 'bus', modeType: 'bus', modeIcon: '🚌', modeLabel: '🚌 太宰府ライナーバス「旅人」', modeSequence: '',
        fare: 800, fareText: '800円（IC/クレカ780円）', title: '博多バスターミナル → 太宰府', recommended: true,
        summary: '西鉄「旅人」の平日ダイヤを使用。選択した開始時刻から間に合う最初の便へ接続します。',
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('博多バスターミナル') + '&destination=' + encodeURIComponent('太宰府駅') + '&travelmode=transit',
        searchLabel: '🔍 博多→太宰府を確認',
        procon: '<div class="route-pro">✓ <b>実ダイヤ:</b> 西鉄公式「旅人」平日ダイヤ。博多BT→太宰府 800円。</div><div class="route-con">△ <b>注意:</b> 道路状況により遅れる場合があります。</div>'
      },
      {
        origin: '太宰府', originIcon: '🚌', destination: '太宰府天満宮', destinationIcon: '⛩️',
        mode: 'walk', modeType: 'walk', modeIcon: '🚶', modeLabel: '🚶 徒歩', modeSequence: '',
        durationMinutes: 5, fare: 0, fareText: '無料', title: '太宰府 → 太宰府天満宮', recommended: true,
        summary: '太宰府駅・バス停から参道を通って太宰府天満宮へ徒歩約5分。',
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('太宰府駅') + '&destination=' + encodeURIComponent('太宰府天満宮') + '&travelmode=walking',
        searchLabel: '🔍 徒歩ルートを確認',
        procon: '<div class="route-pro">✓ <b>確定:</b> 太宰府天満宮公式は太宰府駅下車後徒歩5分。</div>'
      },
      {
        origin: '太宰府天満宮', originIcon: '⛩️', destination: '太宰府', destinationIcon: '🚌',
        mode: 'walk', modeType: 'walk', modeIcon: '🚶', modeLabel: '🚶 徒歩', modeSequence: '',
        durationMinutes: 5, fare: 0, fareText: '無料', title: '太宰府天満宮 → 太宰府', recommended: true,
        summary: '帰りの「旅人」に乗るため太宰府バス停へ戻ります。',
        fareText: '無料'
      },
      {
        origin: '太宰府', originIcon: '⛩️', destination: '福岡空港 国際線ターミナル', destinationIcon: '✈️',
        mode: 'bus', modeType: 'bus', modeIcon: '🚌', modeLabel: '🚌 太宰府ライナーバス「旅人」', modeSequence: '',
        durationMinutes: 25, fare: 700, fareText: '700円（IC/クレカ680円）', title: '太宰府 → 福岡空港 国際線ターミナル', recommended: true,
        summary: '第一候補は11:20太宰府発 → 11:45福岡空港国際線着。満員時は11:35発 → 12:00着をバックアップにします。',
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('太宰府駅') + '&destination=' + encodeURIComponent('福岡空港 国際線ターミナル') + '&travelmode=transit',
        searchLabel: '🔍 太宰府→福岡空港を確認',
        procon: '<div class="route-pro">✓ <b>実ダイヤ:</b> 西鉄公式 平日11:20発→11:45国際線着。満員時の次便11:35発→12:00着も確認済み。運賃700円。</div><div class="route-con">△ <b>道路・満員リスク:</b> 予約不要で満員時は乗れない場合があるため、2便を使える時間設計にしています。</div>'
      },
      {
        origin: '福岡空港 国際線ターミナル', originIcon: '🌐', destination: '福岡空港 国内線ターミナル', destinationIcon: '✈️',
        mode: 'bus', modeType: 'bus', modeIcon: '🚌', modeLabel: '🚌 無料連絡バス', modeSequence: '',
        durationMinutes: 11, fare: 0, fareText: '無料', title: '福岡空港 国際線 → 国内線ターミナル', recommended: true,
        summary: '国際線から国内線へ無料連絡バスで移動。昼間は概ね5〜7分間隔のため、最大7分の待ち時間を別枠で確保し、乗車時間は安全側に約11分で計上します。',
        searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('福岡空港 国際線ターミナル') + '&destination=' + encodeURIComponent('福岡空港 国内線ターミナル') + '&travelmode=transit',
        searchLabel: '🔍 ターミナル移動を確認',
        procon: '<div class="route-pro">✓ <b>確定:</b> 福岡空港公式では国際線→国内線は約10分、西鉄案内では約11分。安全側に11分を採用。</div><div class="route-con">△ <b>安全余裕:</b> 乗車待ち最大7分を別途確保。</div>'
      }
    ]
  }
};

function getTourPlanRouteDefinition(dayId, planId) {
  return tourPlanRouteDefinitions[dayId]?.[planId] || [];
}

function buildHotelReturnRouteInfo(segment, chosenReturn) {
  if (!chosenReturn || !segment) return null;
  const durationMinutes = (segment.end - segment.start);
  return {
    origin: '福岡タワー',
    originIcon: '🗼',
    destination: 'ホテル',
    destinationIcon: '🏨',
    mode: 'bus+walk',
    modeType: 'bus+walk',
    modeIcon: '🚌→🚶',
    modeLabel: '🚌 302番 → 🚶 徒歩',
    modeSequence: '',
    distanceMeters: null,
    distanceText: '',
    durationMinutes: durationMinutes,
    durationText: `${durationMinutes}分`,
    fare: 260,
    title: '福岡タワー → ホテル',
    summary: `西鉄バス302番で${chosenReturn.via || '博多駅'}まで移動し、${chosenReturn.walkMinutes || 10}分の徒歩でホテルへ向かいます。`,
    detail: chosenReturn.label || `バス ${formatMinutes(chosenReturn.departure)}発 → ${formatMinutes(chosenReturn.busArrival)}着、徒歩${chosenReturn.walkMinutes || 10}分`,
    recommended: true,
    options: [],
    searchUrl: 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent('福岡タワー') + '&destination=' + encodeURIComponent('BOUNCEE by RIHGA 福岡博多') + '&travelmode=transit',
    searchLabel: '🔍 ホテルへの帰還ルートを検索'
  };
}

function getTourPlanRouteInfo(dayId, planId, routeIndex, segment, preview) {
  const definitions = getTourPlanRouteDefinition(dayId, planId);

  if (
    dayId === 'day2' &&
    preview &&
    preview.transitionMode === day2VenueTransitionTypes.RETURN_HOTEL
  ) {
    if (
      planId === 'seaside-mochi' &&
      segment &&
      segment.title &&
      segment.title.includes('ホテル') &&
      segment.title.includes('福岡タワー')
    ) {
      return buildHotelReturnRouteInfo(segment, preview.chosenReturn);
    }

    if (
      planId === 'bayside-sunpalace' &&
      segment?.title === 'ベイサイドプレイス博多 → 博多駅'
    ) {
      return {
        origin: 'ベイサイドプレイス博多',
        originIcon: '🏬',
        destination: '博多駅',
        destinationIcon: '🚉',
        mode: 'bus',
        modeType: 'bus',
        modeIcon: '🚌',
        modeLabel: '🚌 無料送迎バス',
        durationMinutes: 30,
        fare: 0,
        fareText: '無料',
        title: 'ベイサイドプレイス博多 → 博多駅',
        summary: 'ベイサイドプレイス博多の無料送迎バスで博多駅へ戻ります。',
        recommended: true
      };
    }

    if (
      planId === 'bayside-sunpalace' &&
      segment?.title === '博多駅 → ホテル'
    ) {
      return {
        origin: '博多駅',
        originIcon: '🚉',
        destination: 'ホテル',
        destinationIcon: '🏨',
        mode: 'walk',
        modeType: 'walk',
        modeIcon: '🚶',
        modeLabel: '🚶 徒歩',
        durationMinutes: 10,
        fare: 0,
        fareText: '無料',
        title: '博多駅 → ホテル',
        summary: '博多駅からホテルへ徒歩で戻ります。',
        recommended: true
      };
    }
  }

  return definitions[routeIndex] ? { ...definitions[routeIndex] } : null;
}

function buildTourPlanRouteData(routeInfo, segment) {
  if (!routeInfo) return null;
  const defaultDurationMinutes = (typeof segment.start === 'number' && typeof segment.end === 'number')
    ? segment.end - segment.start
    : null;
  const durationMinutes = routeInfo.durationMinutes != null ? routeInfo.durationMinutes : defaultDurationMinutes;
  const durationText = routeInfo.durationText || (durationMinutes != null ? `${durationMinutes}分` : '');
  const costText = routeInfo.costText
    || routeInfo.fareText
    || (routeInfo.fare != null ? `${routeInfo.fare}円` : '')
    || (routeInfo.modeType === 'walk' || routeInfo.mode === 'walk' ? '無料' : '');
  const start = typeof segment.start === 'number' ? segment.start : null;
  const end = durationMinutes != null && start != null ? start + durationMinutes : segment.end;
  const options = Array.isArray(routeInfo.options) ? routeInfo.options.map(option => {
    const optionDuration = option.durationMinutes != null ? option.durationMinutes : durationMinutes;
    return {
      ...option,
      durationMinutes: optionDuration,
      durationText: option.durationText || (optionDuration != null ? `${optionDuration}分` : ''),
      costText: option.costText || option.fareText || (option.fare != null ? `${option.fare}円` : ''),
      distanceText: option.distanceText || ''
    };
  }) : [];
  const originLabel = routeInfo.originLabel || routeInfo.origin || '';
  const destinationLabel = routeInfo.destinationLabel || routeInfo.destination || '';
  return {
    ...routeInfo,
    originLabel,
    destinationLabel,
    start,
    end,
    durationMinutes,
    durationText,
    costText,
    options
  };
}

let currentSelectedHero = heroItems[0];
let modalTimeoutIds = [];

let tourPlanState = {
  day1: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '' },
  day2: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '', venueTransitionMode: day2VenueTransitionTypes.DIRECT_PALACE },
  day3: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '' }
};

function getPlanSupportedTransitionModes(plan) {
  if (plan && Array.isArray(plan.venueTransition?.supportedModes) && plan.venueTransition.supportedModes.length) {
    return plan.venueTransition.supportedModes.slice();
  }
  if (plan && Array.isArray(plan.supportedTransitionModes) && plan.supportedTransitionModes.length) {
    return plan.supportedTransitionModes.slice();
  }
  const fallbackMap = {
    'bayside-sunpalace': [day2VenueTransitionTypes.RETURN_HOTEL, day2VenueTransitionTypes.DIRECT_PALACE],
    'seaside-mochi': [day2VenueTransitionTypes.RETURN_HOTEL, day2VenueTransitionTypes.DIRECT_PALACE],
    'aitoshima': [
      day2VenueTransitionTypes.RETURN_HOTEL,
      day2VenueTransitionTypes.DIRECT_PALACE
    ],
    'shika-island': [
      day2VenueTransitionTypes.RETURN_HOTEL,
      day2VenueTransitionTypes.DIRECT_PALACE
    ]
  };
  return fallbackMap[plan?.id] || [day2VenueTransitionTypes.DIRECT_PALACE];
}

function getDefaultDay2TransitionMode(plan) {
  const supported = getPlanSupportedTransitionModes(plan);
  if (supported.includes(day2VenueTransitionTypes.DIRECT_PALACE)) {
    return day2VenueTransitionTypes.DIRECT_PALACE;
  }
  return supported[0] || day2VenueTransitionTypes.DIRECT_PALACE;
}

function resolveDay2TransitionMode(dayId, plan, explicitMode) {
  if (dayId !== 'day2' || !plan) return null;
  const supported = getPlanSupportedTransitionModes(plan);
  const mode = supported.includes(explicitMode) ? explicitMode : getDefaultDay2TransitionMode(plan);
  if (plan && Array.isArray(plan.venueTransition?.supportedModes) && !plan.venueTransition.supportedModes.includes(mode)) {
    return getDefaultDay2TransitionMode(plan);
  }
  return mode;
}

function getTourPlanState(dayId) {
  if (!tourPlanState[dayId]) {
    tourPlanState[dayId] = { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '', venueTransitionMode: dayId === 'day2' ? day2VenueTransitionTypes.DIRECT_PALACE : '' };
  }
  if (dayId === 'day2' && !tourPlanState[dayId].venueTransitionMode) {
    tourPlanState[dayId].venueTransitionMode = day2VenueTransitionTypes.DIRECT_PALACE;
  }
  return tourPlanState[dayId];
}

function saveTourPlanState() {
  localStorage.setItem(tourPlanStateKey, JSON.stringify(tourPlanState));
}

function loadTourPlanState() {
  try {
    const raw = localStorage.getItem(tourPlanStateKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      tourPlanState = {
        day1: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '', ...(parsed.day1 || {}) },
        day2: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '', venueTransitionMode: day2VenueTransitionTypes.DIRECT_PALACE, ...(parsed.day2 || {}) },
        day3: { planId: null, location: null, applied: false, timeMode: 'realtime', customDateTime: '', ...(parsed.day3 || {}) }
      };
      if (tourPlanState.day2.venueTransitionMode == null) {
        tourPlanState.day2.venueTransitionMode = day2VenueTransitionTypes.DIRECT_PALACE;
      }
    }
  } catch (error) {
    console.warn('観光プラン状態の復元に失敗しました', error);
  }
}

function getLocationLabel(location) {
  const map = {
    hotel: 'ホテル',
    hakata: '博多駅',
    current: '現在の観光地',
    airport: '福岡空港'
  };
  return map[location] || '未指定';
}

function parseTimeToMinutes(value) {
  if (typeof value === 'number') return value;
  if (!value) return 0;
  const [hours, minutes] = String(value).split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

function formatMinutes(value) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function padTwoDigits(value) {
  return String(value).padStart(2, '0');
}

function getTourPlanDateBase(dayId) {
  const target = getTourPlanTarget(dayId);
  if (!target) return new Date();
  return new Date(target.getFullYear(), target.getMonth(), target.getDate(), 0, 0, 0);
}

function formatDateTimeLocalValue(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${padTwoDigits(date.getMonth() + 1)}-${padTwoDigits(date.getDate())}T${padTwoDigits(date.getHours())}:${padTwoDigits(date.getMinutes())}`;
}

function parseDateTimeLocalValue(value) {
  if (!value) return null;
  const normalized = String(value).replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isThirtyMinuteAligned(value) {
  const parsed = parseDateTimeLocalValue(value);
  return parsed ? parsed.getMinutes() % 30 === 0 : false;
}

function getDay2AbsoluteLatestStartMinutes(plan, transitionMode) {
  if (!plan) return DAY2_CONSTRAINTS.directPalaceHardDeadlineMinutes;

  const mode = resolveDay2TransitionMode(
    'day2',
    plan,
    transitionMode || getDefaultDay2TransitionMode(plan)
  );

  return mode === day2VenueTransitionTypes.RETURN_HOTEL
    ? DAY2_CONSTRAINTS.returnHotelLatestStartMinutes
    : DAY2_CONSTRAINTS.directPalaceHardDeadlineMinutes;
}

function getTourPlanReferenceCandidates(dayId, plan = null, transitionMode = null) {
  const baseDate = getTourPlanDateBase(dayId);
  const candidates = [];

  const latestStartMinutes = dayId === 'day2'
    ? getDay2AbsoluteLatestStartMinutes(plan, transitionMode)
    : dayId === 'day3'
      ? DAY3_CONSTRAINTS.domesticTerminalHardArrivalMinutes
      : (24 * 60 - 30);

  // Day3 candidate windows depend on the plan.
  const earliestStartMinutes = dayId === 'day3'
    ? (plan?.id === 'ohori' ? parseTimeToMinutes('09:30')
      : plan?.id === 'dazaifu-return' ? parseTimeToMinutes('08:00')
        : plan?.id === 'nogi-island' ? parseTimeToMinutes('07:30')
          : parseTimeToMinutes('06:30'))
    : 0;

  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += 30) {
      const minuteOfDay = hour * 60 + minute;

      if (minuteOfDay < earliestStartMinutes || minuteOfDay > latestStartMinutes) continue;

      const candidate = new Date(baseDate);
      candidate.setHours(hour, minute, 0, 0);
      candidates.push(candidate);
    }
  }

  return candidates;
}

function buildTourPlanTimeOptionsMarkup(dayId, plan, location, currentCustomDateTime, transitionMode = null) {
  if (dayId === 'day3' && plan?.implementationReady === false) {
    return '<option value="" selected disabled>交通経路を調査・実装後に利用できます</option>';
  }
  const currentValue = currentCustomDateTime
    ? String(currentCustomDateTime).replace(' ', 'T')
    : '';

  const resolvedTransitionMode = dayId === 'day2'
    ? resolveDay2TransitionMode(
      dayId,
      plan,
      transitionMode ||
      getTourPlanState(dayId).venueTransitionMode ||
      getDefaultDay2TransitionMode(plan)
    )
    : null;

  const candidates = getTourPlanReferenceCandidates(
    dayId,
    plan,
    resolvedTransitionMode
  );

  const validOptions = [];
  for (const optionDate of candidates) {
    const value = formatDateTimeLocalValue(optionDate);
    const validation = validateTourPlanSelection(dayId, 'custom', value, location);
    if (!validation.valid) continue;
    const preview = getTourPlanPreview(dayId, plan, location, optionDate);
    if (!preview || !preview.fits) continue;
    validOptions.push({ value, label: formatMinutes(optionDate.getHours() * 60 + optionDate.getMinutes()) });
  }

  if (!validOptions.length) {
    return '<option value="" selected disabled>このプランでは利用可能な開始時刻がありません</option>';
  }

  const selectedValue = validOptions.some(option => option.value === currentValue)
    ? currentValue
    : validOptions[0].value;

  return validOptions.map(({ value, label }) => `
        <option value="${value}" ${selectedValue === value ? 'selected' : ''}>${label}</option>
      `).join('');
}

function buildTourPlanCustomTimeSelector(
  dayId,
  plan,
  location,
  currentCustomDateTime,
  isVisible,
  transitionMode = null
) {
  return `
    <div class="tour-plan-question-card tour-plan-custom-date-card tp18-custom-time" ${isVisible ? '' : 'style="display:none;"'}>
      <div class="tour-plan-question-title tp18-subquestion-title"><span aria-hidden="true">⌚</span><b>開始時刻</b></div>
      <select id="tour-custom-datetime" class="tour-plan-input tour-plan-time-select">
        ${buildTourPlanTimeOptionsMarkup(
    dayId,
    plan,
    location,
    currentCustomDateTime,
    transitionMode
  )}
      </select>
      <div class="tour-plan-time-note">30分刻みで選択できます。交通時刻は実際のダイヤで判定します。</div>
    </div>
  `;
}

function updateTourPlanTimeOptions(dayId, planId) {
  const body = document.getElementById('tourPlanModalBody');
  if (!body) return;

  const wrapper = body.querySelector('.tour-plan-custom-date-card');
  const plan = (tourPlanData[dayId] || []).find(item => item.id === planId);

  if (!wrapper || !plan) return;

  const state = getTourPlanState(dayId);

  const location =
    body.querySelector('input[name="tour-location"]:checked')?.value ||
    'hotel';

  const currentValue =
    body.querySelector('#tour-custom-datetime')?.value ||
    state.customDateTime?.replace(' ', 'T') ||
    '';

  const selectedTransitionMode = dayId === 'day2'
    ? body.querySelector('input[name="tour-venue-transition"]:checked')?.value ||
    state.venueTransitionMode ||
    getDefaultDay2TransitionMode(plan)
    : null;

  if (dayId === 'day2') {
    state.venueTransitionMode = resolveDay2TransitionMode(
      dayId,
      plan,
      selectedTransitionMode
    );
  }

  wrapper.innerHTML = `
    <div class="tour-plan-question-title tp18-subquestion-title"><span aria-hidden="true">⌚</span><b>開始時刻</b></div>
    <select id="tour-custom-datetime" class="tour-plan-input tour-plan-time-select">
      ${buildTourPlanTimeOptionsMarkup(
    dayId,
    plan,
    location,
    currentValue,
    selectedTransitionMode
  )}
    </select>
    <div class="tour-plan-time-note">30分刻みで選択できます。交通時刻は実際のダイヤで判定します。</div>
  `;
}

function getCurrentTimeMinutes(now = new Date()) {
  return now.getHours() * 60 + now.getMinutes();
}

function getDay2TransitionOptionsMarkup(plan, currentMode) {
  const supported = getPlanSupportedTransitionModes(plan);
  const options = [
    { value: day2VenueTransitionTypes.RETURN_HOTEL, icon: '🏨', label: 'ホテルに戻る', detail: '荷物整理や休憩を挟む' },
    { value: day2VenueTransitionTypes.DIRECT_PALACE, icon: '🎤', label: '会場へ直行', detail: 'そのまま福岡サンパレスへ' }
  ];
  const mode = currentMode || getDefaultDay2TransitionMode(plan);
  return `
        <section class="tour-plan-question-card tp18-condition-block tp18-condition-block--transition">
          <header class="tp18-condition-head">
            <span class="tp18-step-mark" aria-hidden="true">03</span>
            <div><h3>観光のあと</h3><p>ライブまでの動きを選びます</p></div>
          </header>
          <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--two">
            ${options.map(option => {
    const enabled = supported.includes(option.value);
    const checked = mode === option.value ? 'checked' : '';
    return `
                <label class="tour-plan-option tp18-choice tp18-choice--wide ${enabled ? '' : 'disabled'}">
                  <input type="radio" name="tour-venue-transition" value="${option.value}" ${checked} ${enabled ? '' : 'disabled'}>
                  <span class="tp18-choice-icon" aria-hidden="true">${option.icon}</span>
                  <span class="tour-choice-copy"><b>${option.label}${enabled ? '' : '（利用不可）'}</b><small>${option.detail}</small></span>
                </label>
              `;
  }).join('')}
          </div>
        </section>
      `;
}

function hideDay2FixedVenueTransitionStops(section, transitionMode) {
  if (!section) return;
  const dayStops = Array.from(section.querySelectorAll('.stop'));
  dayStops.forEach(stop => {
    const text = stop.textContent || '';
    const showHotelDeparture = transitionMode === day2VenueTransitionTypes.RETURN_HOTEL;
    const shouldHide = !showHotelDeparture && (
      text.includes('ホテルからライブ会場への移動') ||
      text.includes('福岡サンパレス周辺到着・ライブ準備') ||
      text.includes('ホテルからサンパレスへ') ||
      text.includes('ホテル→サンパレス')
    );
    if (shouldHide) {
      stop.remove();
    }
  });
  const day2Stop = Array.from(section.querySelectorAll('.stop')).find(stop => {
    const body = stop.querySelector('.stop-body');
    return body && body.textContent.includes('福岡サンパレス ホール ライブ');
  });
  if (day2Stop && transitionMode === day2VenueTransitionTypes.DIRECT_PALACE) {
    const previous = day2Stop.previousElementSibling;
    if (previous && previous.textContent.includes('福岡サンパレス周辺到着')) {
      previous.remove();
    }
  }
}

function getReferenceDateTime(state) {
  if (state?.timeMode === 'custom' && state.customDateTime) {
    const normalized = String(state.customDateTime).replace(' ', 'T');
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function isSameCalendarDay(a, b) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

function isRealtimeModeAvailable(dayId, now = new Date()) {
  const target = getTourPlanTarget(dayId);
  return target ? isSameCalendarDay(now, target) : false;
}

function getLocationArrivalMinute(dayId, location) {
  const arrivalMap = {
    day1: {
      hotel: parseTimeToMinutes('16:00'),
      airport: parseTimeToMinutes('15:15'),
      hakata: parseTimeToMinutes('15:25'),
      current: null
    }
  };
  return arrivalMap[dayId]?.[location] ?? null;
}

function getTourPlanLocationValidity(dayId, location, referenceDate) {
  const arrivalMinute = getLocationArrivalMinute(dayId, location);
  if (arrivalMinute == null) return { valid: true };
  const referenceMinute = getCurrentTimeMinutes(referenceDate);
  if (referenceMinute >= arrivalMinute) {
    return { valid: true };
  }
  return {
    valid: false,
    message: `${getLocationLabel(location)}に到達する予定は${formatMinutes(arrivalMinute)}です。現在の基準時刻では選択できません。`
  };
}

function validateTourPlanSelection(dayId, timeMode, customDateTime, location) {
  const errors = [];
  const now = new Date();
  if (timeMode === 'realtime') {
    if (!isRealtimeModeAvailable(dayId, now)) {
      errors.push('現在時刻を起点にしたプラン追加は、対象日の当日になってから利用できます。');
    }
  }

  let referenceDate = now;
  if (timeMode === 'custom') {
    const normalized = String(customDateTime).replace(' ', 'T');
    const parsed = new Date(normalized);
    if (!customDateTime || Number.isNaN(parsed.getTime())) {
      errors.push('有効な指定日時を入力してください。');
    } else {
      referenceDate = parsed;
    }
  }

  const locationValidity = getTourPlanLocationValidity(dayId, location, referenceDate);
  if (!locationValidity.valid) {
    errors.push(locationValidity.message);
  }

  return { valid: errors.length === 0, errors, referenceDate };
}

function getLocationTravelMinutes(location) {
  const travelMap = {
    hotel: 10,
    hakata: 20,
    current: 0,
    airport: 25
  };
  return travelMap[location] || 10;
}

function getAitoshimaRouteSegments(direction) {
  if (direction === 'outbound') {
    return [
      { title: 'ホテル→JR博多駅', duration: 10, type: 'move', detail: '徒歩' },
      { title: 'JR博多駅→JR福工大前駅', duration: 20, type: 'move', detail: 'JR鹿児島本線' },
      { title: 'JR福工大前駅→新宮港', duration: 10, type: 'move', detail: 'マリンクス' }
    ];
  }
  return [
    { title: 'JR福工大前駅→JR博多駅', duration: 20, type: 'move', detail: 'JR鹿児島本線' },
    { title: 'JR博多駅→福岡サンパレス', duration: 22, type: 'move', detail: '徒歩＋西鉄バス（博多駅F→国際会議場サンパレス前）' }
  ];
}

function getAitoshimaRouteTotalMinutes(direction) {
  return getAitoshimaRouteSegments(direction).reduce((sum, leg) => sum + leg.duration, 0);
}

function isAitoshimaAuxiliaryPrepSegment(item) {
  return item && item.type === 'prep' && /待ち|待機|乗船準備|乗換/.test(`${item.title || ''}${item.detail || ''}`);
}

function getAitoshimaOutboundTrainOptions() {
  // 2026-09-06(日)に、日祝マリンクスへ無理なく乗り継げるJR便だけを採用。
  // 08:40福工大前着→08:40バス発のような同時刻接続は候補から外し、乗換余裕を確保する。
  return [
    { departure: parseTimeToMinutes('06:36'), arrival: parseTimeToMinutes('06:53'), fare: 340, label: 'JR鹿児島本線 区間快速', sourceType: 'official' },
    { departure: parseTimeToMinutes('07:59'), arrival: parseTimeToMinutes('08:20'), fare: 340, label: 'JR鹿児島本線 普通', sourceType: 'official' },
    { departure: parseTimeToMinutes('10:32'), arrival: parseTimeToMinutes('10:47'), fare: 340, label: 'JR鹿児島本線 区間快速', sourceType: 'official' }
  ];
}

function getAitoshimaMarlinksOutboundOptions() {
  return [
    { departure: parseTimeToMinutes('07:14'), arrival: parseTimeToMinutes('07:24'), fare: 100, label: 'マリンクス' },
    { departure: parseTimeToMinutes('08:40'), arrival: parseTimeToMinutes('08:50'), fare: 100, label: 'マリンクス' },
    { departure: parseTimeToMinutes('11:00'), arrival: parseTimeToMinutes('11:10'), fare: 100, label: 'マリンクス' },
    { departure: parseTimeToMinutes('14:00'), arrival: parseTimeToMinutes('14:10'), fare: 100, label: 'マリンクス' },
    { departure: parseTimeToMinutes('16:04'), arrival: parseTimeToMinutes('16:14'), fare: 100, label: 'マリンクス' },
    { departure: parseTimeToMinutes('17:35'), arrival: parseTimeToMinutes('17:45'), fare: 100, label: 'マリンクス' }
  ];
}

function getAitoshimaReturnRouteSpecs() {
  return {
    [parseTimeToMinutes('07:00')]: {
      ferryDeparture: parseTimeToMinutes('07:00'),
      ferryArrival: parseTimeToMinutes('07:17'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('07:29'),
      marlinksArrival: parseTimeToMinutes('07:40'),
      marlinksFare: 100,
      reason: ''
    },
    [parseTimeToMinutes('08:40')]: {
      ferryDeparture: parseTimeToMinutes('08:40'),
      ferryArrival: parseTimeToMinutes('08:57'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('09:07'),
      marlinksArrival: parseTimeToMinutes('09:18'),
      marlinksFare: 100,
      reason: ''
    },
    [parseTimeToMinutes('10:50')]: {
      ferryDeparture: parseTimeToMinutes('10:50'),
      ferryArrival: parseTimeToMinutes('11:07'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('11:24'),
      marlinksArrival: parseTimeToMinutes('11:35'),
      marlinksFare: 100,
      trainDeparture: parseTimeToMinutes('11:45'),
      trainArrival: parseTimeToMinutes('11:59'),
      transferMode: '徒歩＋西鉄バス（博多駅F→国際会議場サンパレス前）',
      transferFare: 260,
      reason: ''
    },
    [parseTimeToMinutes('13:50')]: {
      ferryDeparture: parseTimeToMinutes('13:50'),
      ferryArrival: parseTimeToMinutes('14:07'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('14:29'),
      marlinksArrival: parseTimeToMinutes('14:40'),
      marlinksFare: 100,
      trainDeparture: parseTimeToMinutes('14:50'),
      trainArrival: parseTimeToMinutes('15:09'),
      transferMode: '徒歩＋西鉄バス（博多駅F→国際会議場サンパレス前）',
      transferFare: 260,
      reason: ''
    },
    [parseTimeToMinutes('16:00')]: {
      ferryDeparture: parseTimeToMinutes('16:00'),
      ferryArrival: parseTimeToMinutes('16:17'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('16:29'),
      marlinksArrival: parseTimeToMinutes('16:40'),
      marlinksFare: 100,
      trainDeparture: parseTimeToMinutes('16:50'),
      trainArrival: parseTimeToMinutes('17:09'),
      transferMode: '徒歩＋西鉄バス（博多駅F→国際会議場サンパレス前）',
      transferFare: 260,
      reason: ''
    },
    [parseTimeToMinutes('17:30')]: {
      ferryDeparture: parseTimeToMinutes('17:30'),
      ferryArrival: parseTimeToMinutes('17:47'),
      ferryFare: 480,
      marlinksDeparture: parseTimeToMinutes('17:59'),
      marlinksArrival: parseTimeToMinutes('18:10'),
      marlinksFare: 100,
      reason: ''
    }
  };
}

function getAitoshimaReturnBusConnection(arrivalMinutes, dayType) {
  const defaultConnections = {
    437: { departure: parseTimeToMinutes('07:30'), arrival: parseTimeToMinutes('07:42') },
    537: { departure: parseTimeToMinutes('09:05'), arrival: parseTimeToMinutes('09:17') },
    667: { departure: parseTimeToMinutes('11:25'), arrival: parseTimeToMinutes('11:37') },
    977: { departure: parseTimeToMinutes('16:30'), arrival: parseTimeToMinutes('16:42') },
    1067: { departure: parseTimeToMinutes('18:00'), arrival: parseTimeToMinutes('18:12') }
  };
  const holidayConnections = {
    847: { departure: parseTimeToMinutes('14:30'), arrival: parseTimeToMinutes('14:42') }
  };
  const weekdayConnections = {
    847: { departure: parseTimeToMinutes('14:25'), arrival: parseTimeToMinutes('14:37') }
  };
  if (arrivalMinutes in defaultConnections) return defaultConnections[arrivalMinutes];
  if (arrivalMinutes in (dayType === 'holiday' ? holidayConnections : weekdayConnections)) {
    return (dayType === 'holiday' ? holidayConnections : weekdayConnections)[arrivalMinutes];
  }
  return null;
}

function getAitoshimaOutboundLatestHotelDeparture(outboundDeparture) {
  const knownDepartures = {
    470: parseTimeToMinutes('06:55'), // 07:50 出港へ向けた最終ホテル発
    560: parseTimeToMinutes('07:55')  // 09:20 出港へ向けた最終ホテル発
  };
  return knownDepartures[outboundDeparture] ?? null;
}

function evaluateAitoshimaTimetablePlan(plan, dayType, prepDeadline, referenceDate, transitionMode) {
  // Aitoshima の実運行接続を厳格に評価し、推定値に頼らない候補のみを採用します。
  // 正確な乗り継ぎデータが揃わない場合、候補なしとして扱います。
  const departurePrepDuration = 15;
  const breakfastEarliestStart = parseTimeToMinutes('06:30');
  const breakfastLatestEnd = parseTimeToMinutes('10:00');
  const hotelWalkMinutes = 10;
  const timetableSet = plan.timetables && (plan.timetables[dayType] || plan.timetables[Object.keys(plan.timetables)[0]]);
  if (!timetableSet || !Array.isArray(timetableSet.outbound) || !Array.isArray(timetableSet.return)) return null;

  const trainOptions = getAitoshimaOutboundTrainOptions();
  const busOptions = getAitoshimaMarlinksOutboundOptions();
  const returnSpecs = getAitoshimaReturnRouteSpecs();
  const boardingBuffer = typeof plan.boardingBufferMinutes === 'number' ? plan.boardingBufferMinutes : 15;
  const disembarkBuffer = typeof plan.disembarkBufferMinutes === 'number' ? plan.disembarkBufferMinutes : 5;
  const preferredArrivalMinutes = parseTimeToMinutes('15:30');
  const hardArrivalMinutes = parseTimeToMinutes('16:00');
  const hotelReturnDeadline = parseTimeToMinutes('15:00');
  const mode = transitionMode === day2VenueTransitionTypes.RETURN_HOTEL ? day2VenueTransitionTypes.RETURN_HOTEL : day2VenueTransitionTypes.DIRECT_PALACE;
  const outboundList = timetableSet.outbound.map(item => ({ departure: parseTimeToMinutes(item.departure), arrival: parseTimeToMinutes(item.arrival), raw: item }));
  const returnList = timetableSet.return.map(item => ({ departure: parseTimeToMinutes(item.departure), arrival: parseTimeToMinutes(item.arrival), raw: item }));

  const candidates = [];
  const hotelTransferMinutes = 10;
  const palaceTransferMinutes = 22;
  for (const out of outboundList) {
    const availableBuses = busOptions
      .filter(bus => bus.arrival + boardingBuffer <= out.departure)
      .sort((a, b) => b.departure - a.departure);
    if (!availableBuses.length) continue;

    // 同じ船に間に合うなら、無駄に早い便ではなく直近の接続を使う。
    const outboundBus = availableBuses[0];
    const availableTrains = trainOptions
      .filter(train => train.arrival <= outboundBus.departure)
      .sort((a, b) => b.departure - a.departure);
    if (!availableTrains.length) continue;

    const outboundTrain = availableTrains[0];
    {
        const departHotel = outboundTrain.departure - hotelWalkMinutes;
        const prepStart = departHotel - departurePrepDuration;
        const breakfastDuration = 45;
        let breakfastEnd = Math.min(breakfastLatestEnd, prepStart);
        let breakfastStart = Math.max(breakfastEarliestStart, breakfastEnd - breakfastDuration);
        // If breakfast window is infeasible, mark breakfast as unavailable
        // but do not reject the candidate entirely.
        if (breakfastEnd < breakfastStart) {
          breakfastStart = null;
          breakfastEnd = null;
        }

        for (const ret of returnList) {
          if (ret.departure <= out.arrival) continue;
          const spec = returnSpecs[ret.departure];
          if (!spec) continue;

          const isValidReturnConnection = spec.marlinksDeparture >= ret.arrival + disembarkBuffer;
          if (!isValidReturnConnection) continue;

          const sightseeingEnd = ret.departure - boardingBuffer;
          const islandStay = sightseeingEnd - out.arrival;
          const meetsSightseeing = typeof plan.minSightseeingMinutes === 'number'
            ? islandStay >= plan.minSightseeingMinutes
            : true;
          if (!meetsSightseeing) continue;

          const hotelArrival = spec.trainArrival + hotelTransferMinutes;
          const sunpalaceArrival = spec.trainArrival + palaceTransferMinutes;
          const ferryCrowdingRisk = ret.departure === parseTimeToMinutes('13:50');

          let fitsTime;
          let safetyLevel;
          let score;
          let marginToDeadline;
          if (mode === day2VenueTransitionTypes.RETURN_HOTEL) {
            fitsTime = hotelArrival <= hotelReturnDeadline;
            safetyLevel = fitsTime ? 'comfortable' : 'unsafe';

            // ホテル帰還は15:00までに戻れる範囲で評価
            score = hotelArrival;
            marginToDeadline = hotelReturnDeadline - hotelArrival;
          } else {
            fitsTime = sunpalaceArrival <= hardArrivalMinutes;

            safetyLevel =
              sunpalaceArrival <= preferredArrivalMinutes
                ? 'comfortable'
                : sunpalaceArrival <= hardArrivalMinutes
                  ? 'acceptable'
                  : 'unsafe';

            // 相島は「15:30ギリギリに戻る」より安全余裕を優先。
            // 最低観光時間を満たした候補の中で、
            // サンパレスへ早く戻れる候補ほど優先する。
            score = sunpalaceArrival;

            marginToDeadline =
              hardArrivalMinutes - sunpalaceArrival;
          }
          if (!fitsTime) continue;

          candidates.push({
            out,
            ret,
            outboundTrain,
            outboundBus,
            spec,
            departHotel,
            prepStart,
            breakfastStart,
            breakfastEnd,
            islandStay,
            sightseeingEnd,
            sunpalaceArrival,
            hotelArrival,
            safetyLevel,
            ferryCrowdingRisk,
            marginToDeadline,
            shortSight: 0,
            timeOver: mode === day2VenueTransitionTypes.RETURN_HOTEL ? Math.max(0, hotelArrival - hotelReturnDeadline) : Math.max(0, sunpalaceArrival - preferredArrivalMinutes),
            targetOver: mode === day2VenueTransitionTypes.RETURN_HOTEL ? Math.max(0, hotelArrival - hotelReturnDeadline) : Math.max(0, sunpalaceArrival - hardArrivalMinutes),
            score,
            fitsTime,
            isSoftFit: mode === day2VenueTransitionTypes.RETURN_HOTEL ? hotelArrival <= hotelReturnDeadline : sunpalaceArrival <= preferredArrivalMinutes,
            valid: true
          });
        }
    }
  }

  if (!candidates.length) return null;

  const targetDateObj = getTourPlanTarget('day2') || new Date();
  function minutesToDateOnTarget(minutes, targetDate) {
    const dayOffset = Math.floor(minutes / 1440);
    let mins = ((minutes % 1440) + 1440) % 1440;
    const d = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
    d.setDate(d.getDate() + dayOffset);
    d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
    return d;
  }

  let referenceEffective = referenceDate instanceof Date ? referenceDate : new Date();
  if (!isSameCalendarDay(referenceEffective, targetDateObj)) {
    referenceEffective = new Date(targetDateObj.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate(), referenceEffective.getHours(), referenceEffective.getMinutes(), 0, 0);
  }

  const afterReferenceCandidates = candidates.filter(c => minutesToDateOnTarget(c.departHotel, targetDateObj) >= referenceEffective);
  if (!afterReferenceCandidates.length) {
    return {
      segments: [],
      fits: false,
      reason: '指定した基準日時より前に出発する便のみが候補です。基準日時を変更するか、別のプランを選択してください。',
      deadlineMinutes: hardArrivalMinutes,
      targetDeadlineMinutes: preferredArrivalMinutes,
      candidates: candidates.map(c => ({
        outbound: c.out.raw,
        inbound: c.ret.raw,
        departHotel: c.departHotel,
        islandStay: c.islandStay,
        sunpalaceArrival: c.sunpalaceArrival,
        safetyLevel: c.safetyLevel,
        ferryCrowdingRisk: c.ferryCrowdingRisk,
        meetsMinSightseeing: c.shortSight === 0,
        fitsTime: c.fitsTime,
        marginToDeadline: c.marginToDeadline
      }))
    };
  }

  afterReferenceCandidates.sort((a, b) => a.score - b.score || (b.sunpalaceArrival || 0) - (a.sunpalaceArrival || 0) || b.hotelArrival - a.hotelArrival || a.departHotel - b.departHotel);
  const validCandidates = afterReferenceCandidates.filter(c => c.valid);
  if (!validCandidates.length) {
    return {
      segments: [],
      fits: false,
      reason: '候補なし：16:00までに福岡サンパレスへ到着できる便が見つかりません。',
      deadlineMinutes: hardArrivalMinutes,
      targetDeadlineMinutes: preferredArrivalMinutes,
      candidates: afterReferenceCandidates.map(c => ({
        outbound: c.out.raw,
        inbound: c.ret.raw,
        islandStay: c.islandStay,
        sunpalaceArrival: c.sunpalaceArrival,
        safetyLevel: c.safetyLevel,
        ferryCrowdingRisk: c.ferryCrowdingRisk,
        meetsMinSightseeing: c.shortSight === 0,
        fitsTime: c.fitsTime,
        softFit: c.isSoftFit,
        valid: c.valid,
        score: c.score,
        reason: c.spec.reason
      }))
    };
  }

  const chosen = validCandidates[0];
  const segments = [];
  segments.push({
    title: 'ホテル→JR博多駅',
    start: chosen.departHotel,
    end: chosen.outboundTrain.departure,
    type: 'move',
    detail: '徒歩',
    modeLabel: '徒歩',
    fareText: '無料',
    sourceType: 'estimated',
    sourceLabel: 'ホテル公式：JR博多駅から徒歩約10分'
  });
  segments.push({
    title: 'JR博多駅→JR福工大前駅',
    start: chosen.outboundTrain.departure,
    end: chosen.outboundTrain.arrival,
    type: 'move',
    detail: chosen.outboundTrain.label,
    modeLabel: chosen.outboundTrain.label,
    fareText: `${chosen.outboundTrain.fare}円`,
    sourceType: 'official',
    sourceLabel: 'JR九州 2026年時刻表',
    sourceUrl: 'https://www.jrkyushu-timetable.jp/'
  });
  if (chosen.outboundBus.departure > chosen.outboundTrain.arrival) {
    segments.push({
      title: 'JR福工大前駅で乗換待ち',
      start: chosen.outboundTrain.arrival,
      end: chosen.outboundBus.departure,
      type: 'prep',
      detail: 'マリンクス乗車待ち',
      modeLabel: '待機',
      fareText: ''
    });
  }
  segments.push({
    title: 'JR福工大前駅→新宮港',
    start: chosen.outboundBus.departure,
    end: chosen.outboundBus.arrival,
    type: 'move',
    detail: chosen.outboundBus.label,
    modeLabel: chosen.outboundBus.label,
    fareText: `${chosen.outboundBus.fare}円`,
    sourceType: 'official',
    sourceLabel: '新宮町 JR福工大前駅⇔相島 乗継案内',
    sourceUrl: 'https://www.town.shingu.fukuoka.jp/soshiki/sangyo_shinko/8/1/2/2_1/5960.html'
  });
  if (chosen.out.arrival > chosen.outboundBus.arrival) {
    segments.push({
      title: '新宮港で乗船待ち',
      start: chosen.outboundBus.arrival,
      end: chosen.out.departure,
      type: 'prep',
      detail: '渡船待ち',
      modeLabel: '待機',
      fareText: ''
    });
  }
  segments.push({
    title: '新宮港→相島',
    start: chosen.out.departure,
    end: chosen.out.arrival,
    type: 'move',
    detail: '渡船',
    modeLabel: '渡船',
    fareText: '480円',
    sourceType: 'official',
    sourceLabel: '新宮町 相島渡船 夏ダイヤ',
    sourceUrl: 'https://www.town.shingu.fukuoka.jp/kurashi/doro_kotsuu/2/2/3257.html'
  });
  segments.push({
    title: '相島観光',
    start: chosen.out.arrival,
    end: chosen.sightseeingEnd,
    type: 'visit',
    detail: `島内観光 ${chosen.islandStay}分`,
    modeLabel: '観光',
    fareText: ''
  });
  segments.push({
    title: '相島港で乗船準備',
    start: chosen.sightseeingEnd,
    end: chosen.ret.departure,
    type: 'prep',
    detail: `出港${boardingBuffer}分前までに港へ戻る`,
    modeLabel: '乗船準備',
    fareText: '',
    sourceType: 'estimated',
    sourceLabel: `安全余裕として${boardingBuffer}分確保`
  });
  segments.push({
    title: '相島→新宮港',
    start: chosen.ret.departure,
    end: chosen.ret.arrival,
    type: 'move',
    detail: '渡船',
    modeLabel: '渡船',
    fareText: '480円',
    sourceType: 'official',
    sourceLabel: '新宮町 相島渡船 夏ダイヤ',
    sourceUrl: 'https://www.town.shingu.fukuoka.jp/kurashi/doro_kotsuu/2/2/3257.html'
  });
  if (chosen.spec.marlinksDeparture > chosen.ret.arrival) {
    segments.push({
      title: '新宮港で乗車待ち',
      start: chosen.ret.arrival,
      end: chosen.spec.marlinksDeparture,
      type: 'prep',
      detail: 'マリンクス乗り場で待機',
      modeLabel: '待機',
      fareText: ''
    });
  }
  segments.push({
    title: '新宮港→JR福工大前駅',
    start: chosen.spec.marlinksDeparture,
    end: chosen.spec.marlinksArrival,
    type: 'move',
    detail: 'マリンクス',
    modeLabel: 'マリンクス',
    fareText: `${chosen.spec.marlinksFare}円`,
    sourceType: 'official',
    sourceLabel: '新宮町 相島→JR福工大前駅 乗継案内',
    sourceUrl: 'https://www.town.shingu.fukuoka.jp/soshiki/sangyo_shinko/8/1/2/2_1/5960.html'
  });
  segments.push({
    title: 'JR福工大前駅→JR博多駅',
    start: chosen.spec.trainDeparture,
    end: chosen.spec.trainArrival,
    type: 'move',
    detail: 'JR鹿児島本線',
    modeLabel: 'JR',
    fareText: '340円',
    sourceType: 'official',
    sourceLabel: 'JR九州 2026年時刻表',
    sourceUrl: 'https://www.jrkyushu-timetable.jp/'
  });
  if (mode === day2VenueTransitionTypes.RETURN_HOTEL) {
    // ホテル帰還モード
    segments.push({
      title: 'JR博多駅→ホテル',
      start: chosen.spec.trainArrival,
      end: chosen.hotelArrival,
      type: 'move',
      detail: '博多駅からホテルへ徒歩約10分',
      modeLabel: '徒歩',
      fareText: '無料',
      sourceType: 'estimated',
      sourceLabel: 'ホテル公式：JR博多駅から徒歩約10分'
    });
  } else {
    // サンパレス直行モード
    segments.push({
      title: 'JR博多駅→福岡サンパレス',
      start: chosen.spec.trainArrival,
      end: chosen.sunpalaceArrival,
      type: 'move',
      detail: '博多駅西日本シティ銀行前F → 国際会議場サンパレス前。徒歩・待ち時間込み約22分の目安。',
      modeLabel: '🚌 西鉄バス',
      fareText: '260円',
      sourceType: 'estimated',
      sourceLabel: '現行経路検索：片道260円・約21〜22分（便時刻は旅行直前に再確認）'
    });
  }

  const isReturnHotel =
    mode === day2VenueTransitionTypes.RETURN_HOTEL;

  const reason = isReturnHotel
    ? `${formatMinutes(chosen.hotelArrival)}にホテルへ戻る予定です。15:00のホテル出発に間に合います。`
    : chosen.safetyLevel === 'comfortable'
      ? `15:30までに福岡サンパレス到着予定です。`
      : `16:00までに福岡サンパレス到着予定です。ライブまでの余裕が少なめです。`;

  return {
    segments,
    fits: true,
    transitionMode: mode,
    safetyLevel: chosen.safetyLevel,
    ferryCrowdingRisk: chosen.ferryCrowdingRisk,
    reason,

    deadlineMinutes: isReturnHotel
      ? hotelReturnDeadline
      : hardArrivalMinutes,

    targetDeadlineMinutes: isReturnHotel
      ? hotelReturnDeadline
      : preferredArrivalMinutes,

    startMinutes: chosen.departHotel,

    breakfastStart: chosen.breakfastStart,
    breakfastEnd: chosen.breakfastEnd,
    prepStart: chosen.prepStart,
    departurePrepDuration,

    chosenOutbound: chosen.out.raw,
    chosenReturn: chosen.ret.raw,

    islandStayMinutes: chosen.islandStay,
    marginToDeadline: chosen.marginToDeadline,
    meetsMinSightseeing: true,

    hotelReturnTime: isReturnHotel
      ? chosen.hotelArrival
      : null,

    palaceArrival: isReturnHotel
      ? null
      : chosen.sunpalaceArrival
  };
}

function getFixedFutureEvents(dayId) {
  const items = (tourPlanBaseSchedules[dayId] || []).filter(item => item.fixed);
  return items.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
}

function getTourPlanAnchorStartMinutes(dayId, now, state) {
  // `now` is deliberately supplied by the time-option evaluator. Prefer it so
  // an old customDateTime cannot poison every candidate after a plan is removed.
  const explicitReference = now instanceof Date && !Number.isNaN(now.getTime()) ? now : null;
  const storedReference = state?.timeMode === 'custom' && state.customDateTime
    ? new Date(String(state.customDateTime).replace(' ', 'T'))
    : null;
  const referenceDate = explicitReference || (storedReference && !Number.isNaN(storedReference.getTime()) ? storedReference : new Date());
  return getCurrentTimeMinutes(referenceDate);
}


function getShikaLandOutboundConnections() {
  const officialBusUrl = 'https://www.city.fukuoka.lg.jp/jutaku-toshi/chiikikotsu/machi/documents/sikanosima.pdf';
  const jrUrl = 'https://www.jrkyushu-timetable.jp/';
  const make = (id, hotelDepart, hakataDepart, kashiiArrive, kashiiDepart, saitozakiArrive, busDepart, busArrive) => ({
    id,
    mode: 'land',
    label: '🚃 JR鹿児島本線＋香椎線 → 🚌 西鉄バス1番',
    departHotel: parseTimeToMinutes(hotelDepart),
    islandArrival: parseTimeToMinutes(busArrive),
    verified: true,
    legs: [
      {
        title: 'ホテル → JR博多駅',
        start: parseTimeToMinutes(hotelDepart),
        end: parseTimeToMinutes(hakataDepart),
        type: 'move',
        detail: '徒歩約10分',
        modeLabel: '🚶 徒歩',
        fareText: '無料',
        sourceType: 'estimated',
        sourceLabel: 'ホテル公式：JR博多駅から徒歩約10分'
      },
      {
        title: 'JR博多駅 → JR香椎駅',
        start: parseTimeToMinutes(hakataDepart),
        end: parseTimeToMinutes(kashiiArrive),
        type: 'move',
        detail: 'JR鹿児島本線（香椎で香椎線へ乗換。博多→西戸崎は通し運賃）',
        modeLabel: '🚃 JR鹿児島本線',
        fareText: '560円（博多→西戸崎 通し）',
        sourceType: 'official',
        sourceLabel: '時刻：JR九州 2026年時刻表／現行IC運賃：560円',
        sourceUrl: jrUrl
      },
      {
        title: 'JR香椎駅で乗換',
        start: parseTimeToMinutes(kashiiArrive),
        end: parseTimeToMinutes(kashiiDepart),
        type: 'prep',
        detail: '香椎線 西戸崎行へ乗換',
        modeLabel: '乗換',
        sourceType: 'official',
        sourceLabel: 'JR九州 2026年時刻表',
        sourceUrl: jrUrl
      },
      {
        title: 'JR香椎駅 → JR西戸崎駅',
        start: parseTimeToMinutes(kashiiDepart),
        end: parseTimeToMinutes(saitozakiArrive),
        type: 'move',
        detail: 'JR香椎線（博多→西戸崎の560円通し運賃に含む）',
        modeLabel: '🚃 JR香椎線',
        fareText: '通し運賃に含む',
        sourceType: 'official',
        sourceLabel: '時刻：JR九州 2026年時刻表／博多→西戸崎の通し運賃に含む',
        sourceUrl: jrUrl
      },
      {
        title: 'JR西戸崎駅でバス待ち',
        start: parseTimeToMinutes(saitozakiArrive),
        end: parseTimeToMinutes(busDepart),
        type: 'prep',
        detail: '志賀島島内線1番へ乗換',
        modeLabel: '乗換',
        sourceType: 'official',
        sourceLabel: '福岡市 志賀島島内線 日祝ダイヤ',
        sourceUrl: officialBusUrl
      },
      {
        title: 'JR西戸崎駅 → 志賀島',
        start: parseTimeToMinutes(busDepart),
        end: parseTimeToMinutes(busArrive),
        type: 'move',
        detail: '西鉄バス 志賀島島内線1番',
        modeLabel: '🚌 西鉄バス1番',
        fareText: '260円',
        sourceType: 'official',
        sourceLabel: '福岡市 志賀島島内線 日祝ダイヤ・運賃表',
        sourceUrl: officialBusUrl
      }
    ]
  });

  // 2026-09-06(日)に使える、福岡市の島内線日祝ダイヤとJR九州2026年時刻表の接続。
  return [
    make('land-out-0821', '07:04', '07:14', '07:25', '07:36', '08:00', '08:10', '08:21'),
    make('land-out-1015', '08:52', '09:02', '09:15', '09:29', '09:49', '10:04', '10:15'),
    make('land-out-1217', '10:52', '11:02', '11:14', '11:39', '11:58', '12:06', '12:17'),
    make('land-out-1445', '13:31', '13:41', '13:53', '14:09', '14:29', '14:34', '14:45')
  ];
}

function getShikaLandReturnConnections() {
  const officialBusUrl = 'https://www.city.fukuoka.lg.jp/jutaku-toshi/chiikikotsu/machi/documents/sikanosima.pdf';
  const jrUrl = 'https://www.jrkyushu-timetable.jp/';
  const make = (id, busDepart, busArrive, saitozakiDepart, kashiiArrive, kashiiDepart, hakataArrive) => ({
    id,
    mode: 'land',
    label: '🚌 西鉄バス1番 → 🚃 JR香椎線＋鹿児島本線',
    departure: parseTimeToMinutes(busDepart),
    hakataArrival: parseTimeToMinutes(hakataArrive),
    verified: true,
    legs: [
      {
        title: '志賀島 → JR西戸崎駅',
        start: parseTimeToMinutes(busDepart),
        end: parseTimeToMinutes(busArrive),
        type: 'move',
        detail: '西鉄バス 志賀島島内線1番',
        modeLabel: '🚌 西鉄バス1番',
        fareText: '260円',
        sourceType: 'official',
        sourceLabel: '福岡市 志賀島島内線 日祝ダイヤ・運賃表',
        sourceUrl: officialBusUrl
      },
      {
        title: 'JR西戸崎駅でJR待ち',
        start: parseTimeToMinutes(busArrive),
        end: parseTimeToMinutes(saitozakiDepart),
        type: 'prep',
        detail: 'JR香椎線 香椎行へ乗換',
        modeLabel: '乗換',
        sourceType: 'official',
        sourceLabel: '福岡市掲載のJR接続時刻＋JR九州時刻表',
        sourceUrl: jrUrl
      },
      {
        title: 'JR西戸崎駅 → JR香椎駅',
        start: parseTimeToMinutes(saitozakiDepart),
        end: parseTimeToMinutes(kashiiArrive),
        type: 'move',
        detail: 'JR香椎線（西戸崎→博多は通し運賃）',
        modeLabel: '🚃 JR香椎線',
        fareText: '560円（西戸崎→博多 通し）',
        sourceType: 'official',
        sourceLabel: '時刻：JR九州 2026年時刻表／現行IC運賃：560円',
        sourceUrl: jrUrl
      },
      {
        title: 'JR香椎駅で乗換',
        start: parseTimeToMinutes(kashiiArrive),
        end: parseTimeToMinutes(kashiiDepart),
        type: 'prep',
        detail: '鹿児島本線 博多方面へ乗換',
        modeLabel: '乗換',
        sourceType: 'official',
        sourceLabel: 'JR九州 2026年時刻表',
        sourceUrl: jrUrl
      },
      {
        title: 'JR香椎駅 → JR博多駅',
        start: parseTimeToMinutes(kashiiDepart),
        end: parseTimeToMinutes(hakataArrive),
        type: 'move',
        detail: 'JR鹿児島本線（西戸崎→博多の560円通し運賃に含む）',
        modeLabel: '🚃 JR鹿児島本線',
        fareText: '通し運賃に含む',
        sourceType: 'official',
        sourceLabel: 'JR九州 2026年時刻表／西戸崎→博多の通し運賃に含む',
        sourceUrl: jrUrl
      }
    ]
  });

  return [
    make('land-ret-0902', '07:53', '08:05', '08:13', '08:34', '08:42', '09:02'),
    make('land-ret-1053', '09:42', '09:54', '10:09', '10:30', '10:38', '10:53'),
    make('land-ret-1258', '11:47', '11:59', '12:09', '12:29', '12:48', '12:58'),
    make('land-ret-1458', '13:45', '13:57', '14:09', '14:29', '14:48', '14:58')
  ];
}

function cloneShikaLegs(legs) {
  return (legs || []).map(leg => ({ ...leg }));
}

function evaluateShikaIslandPlan(plan, dayType, referenceDate, transitionMode) {
  const departurePrepDuration = 15;
  const breakfastDuration = 45;
  const breakfastEarliestStart = parseTimeToMinutes('06:30');
  const breakfastLatestEnd = parseTimeToMinutes('10:00');
  const boardingBuffer = typeof plan.boardingBufferMinutes === 'number' ? plan.boardingBufferMinutes : 10;
  const hotelPortSlack = typeof plan.hotelPortSlackMinutes === 'number' ? plan.hotelPortSlackMinutes : 5;
  const cyclePickupMinutes = typeof plan.cyclePickupMinutes === 'number' ? plan.cyclePickupMinutes : 10;
  const cycleReturnMinutes = typeof plan.cycleReturnMinutes === 'number' ? plan.cycleReturnMinutes : 10;
  const hotelToPortMinutes = plan.hotelToPort && typeof plan.hotelToPort.minutes === 'number' ? plan.hotelToPort.minutes : 23;
  const portToPalaceMinutes = plan.portToSunpalace && typeof plan.portToSunpalace.minutes === 'number' ? plan.portToSunpalace.minutes : 8;
  const minSightseeingMinutes = typeof plan.minSightseeingMinutes === 'number' ? plan.minSightseeingMinutes : 60;
  const preferredPalaceArrival = DAY2_CONSTRAINTS.directPalaceHardDeadlineMinutes - 30;
  const hardPalaceArrival = DAY2_CONSTRAINTS.directPalaceHardDeadlineMinutes;
  const hotelReturnDeadline = DAY2_CONSTRAINTS.returnHotelFixedDepartureMinutes;
  const mode = transitionMode === day2VenueTransitionTypes.RETURN_HOTEL
    ? day2VenueTransitionTypes.RETURN_HOTEL
    : day2VenueTransitionTypes.DIRECT_PALACE;

  const timetableSet = plan.timetables && (plan.timetables[dayType] || plan.timetables.holiday || plan.timetables[Object.keys(plan.timetables)[0]]);
  if (!timetableSet || !Array.isArray(timetableSet.outbound) || !Array.isArray(timetableSet.return)) return null;

  const targetDateObj = getTourPlanTarget('day2') || new Date(2026, 8, 6);
  let referenceEffective = referenceDate instanceof Date ? new Date(referenceDate) : new Date(targetDateObj);
  if (!isSameCalendarDay(referenceEffective, targetDateObj)) {
    referenceEffective = new Date(
      targetDateObj.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate(),
      referenceEffective.getHours(), referenceEffective.getMinutes(), 0, 0
    );
  }
  const referenceMinutes = getCurrentTimeMinutes(referenceEffective);

  const buildBreakfast = departHotel => {
    const prepStart = departHotel - departurePrepDuration;
    let breakfastEnd = Math.min(breakfastLatestEnd, prepStart);
    let breakfastStart = Math.max(breakfastEarliestStart, breakfastEnd - breakfastDuration);
    if (breakfastEnd - breakfastStart < breakfastDuration || breakfastEnd <= breakfastEarliestStart) {
      breakfastStart = null;
      breakfastEnd = null;
    }
    return { prepStart, breakfastStart, breakfastEnd };
  };

  const ferryUrl = 'https://www.city.fukuoka.lg.jp/kowan/kyakusen/hakata-port/hyo.html';
  const outboundOptions = [];

  timetableSet.outbound.forEach(item => {
    const ferryDeparture = parseTimeToMinutes(item.departure);
    const ferryArrival = parseTimeToMinutes(item.arrival);
    const departHotel = ferryDeparture - hotelToPortMinutes - boardingBuffer - hotelPortSlack;
    if (departHotel < referenceMinutes) return;
    outboundOptions.push({
      id: `ferry-out-${item.departure}`,
      mode: 'ferry',
      label: '⛴️ 福岡市営渡船',
      departHotel,
      islandArrival: ferryArrival,
      sightseeingStart: ferryArrival + cyclePickupMinutes,
      raw: item,
      legs: [
        {
          title: 'ホテル → 博多ふ頭',
          start: departHotel,
          end: departHotel + hotelToPortMinutes,
          type: 'move',
          detail: 'ホテル→祇園町バス停→西鉄バス99番→博多ふ頭。徒歩込み約23分の目安。',
          modeLabel: '🚌 西鉄バス99番＋徒歩',
          fareText: '260円',
          sourceType: 'estimated',
          sourceLabel: '現行経路検索：祇園町→博多ふ頭は99番・片道260円（便時刻は旅行直前に再確認）'
        },
        {
          title: '博多ふ頭で乗船準備',
          start: departHotel + hotelToPortMinutes,
          end: ferryDeparture,
          type: 'prep',
          detail: `出港前の余裕 ${boardingBuffer + hotelPortSlack}分`,
          modeLabel: '乗船準備',
          sourceType: 'estimated',
          sourceLabel: '安全余裕として確保'
        },
        {
          title: '博多ふ頭 → 志賀島',
          start: ferryDeparture,
          end: ferryArrival,
          type: 'move',
          detail: '福岡市営渡船 志賀島航路（日祝ダイヤ）',
          modeLabel: '⛴️ 市営渡船',
          fareText: '680円',
          sourceType: 'official',
          sourceLabel: '福岡市営渡船 日祝ダイヤ',
          sourceUrl: ferryUrl
        }
      ]
    });
  });

  getShikaLandOutboundConnections().forEach(connection => {
    if (connection.departHotel < referenceMinutes) return;
    outboundOptions.push({
      ...connection,
      sightseeingStart: connection.islandArrival + cyclePickupMinutes
    });
  });

  const returnOptions = [];
  timetableSet.return.forEach(item => {
    returnOptions.push({
      id: `ferry-ret-${item.departure}`,
      mode: 'ferry',
      label: '⛴️ 福岡市営渡船',
      departure: parseTimeToMinutes(item.departure),
      hakataArrival: parseTimeToMinutes(item.arrival),
      raw: item,
      sourceType: 'official'
    });
  });
  getShikaLandReturnConnections().forEach(connection => returnOptions.push(connection));

  const candidates = [];
  outboundOptions.forEach(outbound => {
    returnOptions.forEach(ret => {
      const sightseeingEnd = ret.departure - cycleReturnMinutes;
      const islandStay = sightseeingEnd - outbound.sightseeingStart;
      if (islandStay < minSightseeingMinutes) return;

      let finalArrival;
      let finalLeg;
      if (ret.mode === 'ferry') {
        if (mode === day2VenueTransitionTypes.RETURN_HOTEL) {
          finalArrival = ret.hakataArrival + hotelToPortMinutes;
          finalLeg = {
            title: '博多ふ頭 → ホテル',
            start: ret.hakataArrival,
            end: finalArrival,
            type: 'move',
            detail: '博多ふ頭→祇園町方面を西鉄バス＋徒歩。約23分を確保。',
            modeLabel: '🚌 西鉄バス＋徒歩',
            fareText: '260円',
            sourceType: 'estimated',
            sourceLabel: '現行バス運賃260円。便時刻は旅行直前に再確認'
          };
        } else {
          finalArrival = ret.hakataArrival + portToPalaceMinutes;
          finalLeg = {
            title: '博多ふ頭 → 福岡サンパレス',
            start: ret.hakataArrival,
            end: finalArrival,
            type: 'move',
            detail: '徒歩約8分',
            modeLabel: '🚶 徒歩',
            fareText: '無料',
            sourceType: 'estimated',
            sourceLabel: '福岡サンパレス公式：ベイサイドプレイス博多から徒歩約8分'
          };
        }
      } else {
        if (mode === day2VenueTransitionTypes.RETURN_HOTEL) {
          finalArrival = ret.hakataArrival + 10;
          finalLeg = {
            title: 'JR博多駅 → ホテル',
            start: ret.hakataArrival,
            end: finalArrival,
            type: 'move',
            detail: '徒歩約10分',
            modeLabel: '🚶 徒歩',
            fareText: '無料',
            sourceType: 'estimated',
            sourceLabel: 'ホテル公式：JR博多駅から徒歩約10分'
          };
        } else {
          // JR区間は接続表・JR時刻表。博多駅から会場は西鉄バスを明示し、徒歩・待ち時間込み22分を確保。
          finalArrival = ret.hakataArrival + 22;
          finalLeg = {
            title: 'JR博多駅 → 福岡サンパレス',
            start: ret.hakataArrival,
            end: finalArrival,
            type: 'move',
            detail: '博多駅西日本シティ銀行前F → 国際会議場サンパレス前。徒歩・待ち時間込み約22分の目安。',
            modeLabel: '🚌 西鉄バス',
            fareText: '260円',
            sourceType: 'estimated',
            sourceLabel: '現行経路検索：片道260円・約21〜22分（便時刻は旅行直前に再確認）'
          };
        }
      }

      const deadline = mode === day2VenueTransitionTypes.RETURN_HOTEL ? hotelReturnDeadline : hardPalaceArrival;
      if (finalArrival > deadline) return;

      const breakfast = buildBreakfast(outbound.departHotel);
      const landCount = (outbound.mode === 'land' ? 1 : 0) + (ret.mode === 'land' ? 1 : 0);
      candidates.push({
        outbound,
        ret,
        sightseeingEnd,
        islandStay,
        finalArrival,
        finalLeg,
        breakfast,
        landCount,
        score: finalArrival + landCount * 3
      });
    });
  });

  if (!candidates.length) {
    return {
      segments: [],
      fits: false,
      transitionMode: mode,
      reason: mode === day2VenueTransitionTypes.RETURN_HOTEL
        ? '実ダイヤで最低60分のサイクリング時間と返却準備を確保すると、15:00までにホテルへ戻れる経路がありません。'
        : '実ダイヤで最低60分のサイクリング時間と返却準備を確保すると、16:00までに福岡サンパレスへ到着できる経路がありません。',
      deadlineMinutes: mode === day2VenueTransitionTypes.RETURN_HOTEL ? hotelReturnDeadline : hardPalaceArrival,
      targetDeadlineMinutes: mode === day2VenueTransitionTypes.RETURN_HOTEL ? hotelReturnDeadline : preferredPalaceArrival,
      safetyLevel: 'unsafe',
      hotelReturnTime: null,
      palaceArrival: null
    };
  }

  candidates.sort((a, b) => {
    if (a.score !== b.score) return a.score - b.score;
    if (a.landCount !== b.landCount) return a.landCount - b.landCount;
    return b.islandStay - a.islandStay;
  });
  const chosen = candidates[0];
  const segments = [];

  if (chosen.breakfast.prepStart < chosen.outbound.departHotel) {
    segments.push({
      title: '出発準備',
      start: chosen.breakfast.prepStart,
      end: chosen.outbound.departHotel,
      type: 'prep',
      detail: '志賀島へ向かう準備'
    });
  }

  cloneShikaLegs(chosen.outbound.legs).forEach(leg => segments.push(leg));
  segments.push({
    title: 'レンタサイクル受取・準備',
    start: chosen.outbound.islandArrival,
    end: chosen.outbound.sightseeingStart,
    type: 'prep',
    detail: `自転車受取・調整 ${cyclePickupMinutes}分を確保`,
    modeLabel: '🚲 サイクル準備',
    sourceType: 'estimated',
    sourceLabel: '安全余裕として10分確保'
  });
  segments.push({
    title: '志賀島サイクリング',
    start: chosen.outbound.sightseeingStart,
    end: chosen.sightseeingEnd,
    type: 'visit',
    detail: `実走・観光時間 ${chosen.islandStay}分`,
    modeLabel: '🚲 サイクリング'
  });
  segments.push({
    title: chosen.ret.mode === 'ferry' ? '自転車返却・乗船準備' : '自転車返却・バス停へ移動',
    start: chosen.sightseeingEnd,
    end: chosen.ret.departure,
    type: 'prep',
    detail: `復路出発の${cycleReturnMinutes}分前にサイクリング終了`,
    modeLabel: '🚲 返却準備',
    sourceType: 'estimated',
    sourceLabel: '安全余裕として10分確保'
  });

  if (chosen.ret.mode === 'ferry') {
    segments.push({
      title: '志賀島 → 博多ふ頭',
      start: chosen.ret.departure,
      end: chosen.ret.hakataArrival,
      type: 'move',
      detail: '福岡市営渡船 志賀島航路（日祝ダイヤ）',
      modeLabel: '⛴️ 市営渡船',
      fareText: '680円',
      sourceType: 'official',
      sourceLabel: '福岡市営渡船 日祝ダイヤ',
      sourceUrl: ferryUrl
    });
  } else {
    cloneShikaLegs(chosen.ret.legs).forEach(leg => segments.push(leg));
  }
  segments.push(chosen.finalLeg);

  const isReturnHotel = mode === day2VenueTransitionTypes.RETURN_HOTEL;
  const safetyLevel = isReturnHotel
    ? (chosen.finalArrival <= parseTimeToMinutes('14:30') ? 'comfortable' : 'acceptable')
    : (chosen.finalArrival <= preferredPalaceArrival ? 'comfortable' : 'acceptable');
  const routeCombination = `${chosen.outbound.label} → ${chosen.ret.label}`;
  const reason = `${routeCombination}を実ダイヤで接続。サイクリング${chosen.islandStay}分＋返却準備${cycleReturnMinutes}分を確保し、${formatMinutes(chosen.finalArrival)}に${isReturnHotel ? 'ホテル' : '福岡サンパレス'}到着予定です。徒歩と博多市街の西鉄バス区間は所要時間の目安です。`;

  return {
    segments,
    fits: true,
    transitionMode: mode,
    reason,
    safetyLevel,
    deadlineMinutes: isReturnHotel ? hotelReturnDeadline : hardPalaceArrival,
    targetDeadlineMinutes: isReturnHotel ? hotelReturnDeadline : preferredPalaceArrival,
    startMinutes: chosen.outbound.departHotel,
    breakfastStart: chosen.breakfast.breakfastStart,
    breakfastEnd: chosen.breakfast.breakfastEnd,
    prepStart: chosen.breakfast.prepStart,
    departurePrepDuration,
    chosenOutbound: chosen.outbound.raw || { mode: chosen.outbound.mode, id: chosen.outbound.id, verified: true },
    chosenReturn: chosen.ret.raw || { mode: chosen.ret.mode, id: chosen.ret.id, verified: true },
    chosenOutboundMode: chosen.outbound.mode,
    chosenReturnMode: chosen.ret.mode,
    routeCombination,
    landRouteEstimated: false,
    timetableVerified: true,
    verificationNote: '船・志賀島島内線・JR接続は掲載ダイヤを使用。徒歩・博多市街の西鉄バス・自転車受返却時間は安全側の目安。旅行直前に再確認。',
    islandStayMinutes: chosen.islandStay,
    meetsMinSightseeing: chosen.islandStay >= minSightseeingMinutes,
    marginToDeadline: (isReturnHotel ? hotelReturnDeadline : hardPalaceArrival) - chosen.finalArrival,
    hotelReturnTime: isReturnHotel ? chosen.finalArrival : null,
    palaceArrival: isReturnHotel ? null : chosen.finalArrival
  };
}


function evaluateDay3DazaifuPlan(location, referenceDate) {
  const startMinutes = getCurrentTimeMinutes(referenceDate instanceof Date ? referenceDate : new Date());
  const hardArrival = DAY3_CONSTRAINTS.domesticTerminalHardArrivalMinutes;
  const preferredArrival = DAY3_CONSTRAINTS.domesticTerminalPreferredArrivalMinutes;
  const minSightseeingMinutes = 60;
  const boardingBufferMinutes = 10;
  const hotelToBusTerminalMinutes = 15;
  const shrineWalkMinutes = 5;
  const shrineLeaveMinutes = parseTimeToMinutes('11:00');
  const returnBusDeparture = parseTimeToMinutes('11:20');
  const returnAirportArrival = parseTimeToMinutes('11:45');
  const backupReturnBusDeparture = parseTimeToMinutes('11:35');
  const backupReturnAirportArrival = parseTimeToMinutes('12:00');
  const shuttleWaitEnd = returnAirportArrival + DAY3_CONSTRAINTS.shuttleMaxWaitMinutes;
  const domesticArrival = shuttleWaitEnd + DAY3_CONSTRAINTS.shuttleTravelMinutes;
  const backupDomesticArrival = backupReturnAirportArrival + DAY3_CONSTRAINTS.shuttleMaxWaitMinutes + DAY3_CONSTRAINTS.shuttleTravelMinutes;

  if (location !== 'hotel') {
    return {
      segments: [], fits: false, startMinutes,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: 'Day3の太宰府プランは、ホテル出発から空港到着まで一続きの確定ルートとして組んでいます。出発地はホテルを選択してください。'
    };
  }

  if (startMinutes < parseTimeToMinutes('08:00')) {
    return {
      segments: [], fits: false, startMinutes,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: '朝食とチェックアウト時間を確保するため、太宰府プランは08:00以降を開始時刻にしてください。'
    };
  }

  // 西鉄公式「旅人」平日ダイヤ（2025-10-01適用ダイヤ。2026-09-07は月曜）。
  const outboundCandidates = [
    ['08:00', '08:33'],
    ['08:15', '08:57'],
    ['08:30', '09:12'],
    ['08:45', '09:27'],
    ['09:00', '09:42'],
    ['09:12', '09:54'],
    ['09:24', '10:06'],
    ['09:36', '10:18'],
    ['09:48', '10:30'],
    ['10:00', '10:42']
  ].map(([departure, arrival]) => ({
    departure: parseTimeToMinutes(departure),
    arrival: parseTimeToMinutes(arrival)
  }));

  const approachMinutes = hotelToBusTerminalMinutes;
  const earliestBoardable = startMinutes + approachMinutes + boardingBufferMinutes;
  const chosenOutbound = outboundCandidates.find(candidate => candidate.departure >= earliestBoardable);

  if (!chosenOutbound) {
    return {
      segments: [], fits: false, startMinutes,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: 'この開始時刻からは、13:40国内線到着を守りながら十分な太宰府観光時間を確保できる往路便に接続できません。'
    };
  }

  const shrineArrival = chosenOutbound.arrival + shrineWalkMinutes;
  const sightseeingMinutes = shrineLeaveMinutes - shrineArrival;
  if (sightseeingMinutes < minSightseeingMinutes) {
    return {
      segments: [], fits: false, startMinutes,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: `この開始時刻では太宰府天満宮の観光時間が${Math.max(0, sightseeingMinutes)}分しか取れません。最低${minSightseeingMinutes}分を確保するため、もっと早い開始時刻を選んでください。`
    };
  }

  const segments = [];
  let cursor = startMinutes;

  if (location === 'hotel') {
    segments.push({
      title: 'ホテル → 博多バスターミナル', start: cursor, end: cursor + hotelToBusTerminalMinutes,
      type: 'move', detail: '徒歩。ホテル公式の博多駅徒歩約10分＋館内移動の安全余裕。',
      modeLabel: '🚶 徒歩', fareText: '無料', sourceType: 'estimated',
      sourceLabel: 'ホテル公式：JR博多駅 博多口まで徒歩約10分。BT11番のりばまで15分計上。',
      sourceUrl: 'https://www.rihga.co.jp/bouncee-fukuoka-hakata/access/'
    });
    cursor += hotelToBusTerminalMinutes;
  }

  if (chosenOutbound.departure > cursor) {
    segments.push({
      title: '博多バスターミナルで乗車待ち', start: cursor, end: chosenOutbound.departure,
      type: 'prep', detail: '1階11番のりば。「旅人」乗車前の待機・乗車余裕。', modeLabel: '待機'
    });
  }

  segments.push({
    title: '博多バスターミナル → 太宰府', start: chosenOutbound.departure, end: chosenOutbound.arrival,
    type: 'move', detail: `太宰府ライナーバス「旅人」 ${formatMinutes(chosenOutbound.departure)}発 → ${formatMinutes(chosenOutbound.arrival)}着`,
    modeLabel: '🚌 太宰府ライナーバス「旅人」', fareText: '800円（IC/クレカ780円）', sourceType: 'official',
    sourceLabel: '西鉄公式「旅人」平日ダイヤ・運賃',
    sourceUrl: 'https://www.nishitetsu.jp/bus/rosen/dazaihu_liner/'
  });
  segments.push({
    title: '太宰府 → 太宰府天満宮', start: chosenOutbound.arrival, end: shrineArrival,
    type: 'move', detail: '太宰府駅・バス停から徒歩約5分', modeLabel: '🚶 徒歩', fareText: '無料',
    sourceType: 'official', sourceLabel: '太宰府天満宮公式：太宰府駅下車後徒歩5分',
    sourceUrl: 'https://www.dazaifutenmangu.or.jp/access'
  });
  segments.push({
    title: '太宰府天満宮・参道散策', start: shrineArrival, end: shrineLeaveMinutes,
    type: 'visit', detail: `参拝・参道散策 ${sightseeingMinutes}分。帰りの11:20便に十分早く戻ります。`
  });
  segments.push({
    title: '太宰府天満宮 → 太宰府', start: shrineLeaveMinutes, end: shrineLeaveMinutes + shrineWalkMinutes,
    type: 'move', detail: '太宰府バス停へ徒歩約5分', modeLabel: '🚶 徒歩', fareText: '無料',
    sourceType: 'official', sourceLabel: '太宰府天満宮公式：太宰府駅から徒歩5分'
  });
  segments.push({
    title: '太宰府で空港行き乗車待ち', start: shrineLeaveMinutes + shrineWalkMinutes, end: returnBusDeparture,
    type: 'prep', detail: '第一候補11:20便の15分前までにバス停へ戻る安全設定。', modeLabel: '待機'
  });
  segments.push({
    title: '太宰府 → 福岡空港 国際線ターミナル', start: returnBusDeparture, end: returnAirportArrival,
    type: 'move', detail: '太宰府ライナーバス「旅人」11:20発 → 11:45国際線着（平日ダイヤ）。満員時は11:35発→12:00着をバックアップにします。',
    modeLabel: '🚌 太宰府ライナーバス「旅人」', fareText: '700円（IC/クレカ680円）', sourceType: 'official',
    sourceLabel: '西鉄公式「旅人」平日通過時刻表・運賃',
    sourceUrl: 'https://www.nishitetsu.jp/bus/rosen/dazaihu_liner/'
  });
  segments.push({
    title: '福岡空港 国際線で連絡バス待ち', start: returnAirportArrival, end: shuttleWaitEnd,
    type: 'prep', detail: '無料連絡バスは昼間5〜7分程度の間隔。安全側に最大7分待ちを計上。', modeLabel: '待機',
    sourceType: 'official', sourceLabel: '福岡空港公式 国内線・国際線連絡バス'
  });
  segments.push({
    title: '福岡空港 国際線 → 国内線ターミナル', start: shuttleWaitEnd, end: domesticArrival,
    type: 'move', detail: '無料連絡バス 約10〜11分（安全側に11分計上）', modeLabel: '🚌 無料連絡バス', fareText: '無料',
    sourceType: 'official', sourceLabel: '福岡空港公式：約10分／西鉄案内：約11分。安全側に11分計上',
    sourceUrl: 'https://www.fukuoka-airport.jp/access/bus2.html'
  });
  if (domesticArrival < hardArrival) {
    segments.push({
      title: '国内線ターミナル到着後の余裕', start: domesticArrival, end: hardArrival,
      type: 'free', detail: `13:40の必達時刻まで${hardArrival - domesticArrival}分の安全余裕。保安検査・買い物等に使用できます。`
    });
  }

  const margin = hardArrival - domesticArrival;
  const breakfastEnd = startMinutes - 30;
  const breakfastStart = breakfastEnd - 45;
  const checkoutTime = breakfastEnd;

  return {
    segments,
    fits: domesticArrival <= hardArrival,
    reason: `${formatMinutes(domesticArrival)}頃に福岡空港 国内線ターミナル到着見込み。13:40必達まで${margin}分の安全余裕があります。第一候補の11:20便に乗れなくても、11:35便なら${formatMinutes(backupDomesticArrival)}頃に国内線到着見込みです。太宰府天満宮は約${sightseeingMinutes}分観光できます。`,
    deadlineMinutes: hardArrival,
    targetDeadlineMinutes: preferredArrival,
    airportArrival: domesticArrival,
    marginToDeadline: margin,
    startMinutes,
    breakfastStart,
    breakfastEnd,
    checkoutTime,
    safetyLevel: margin >= 45 ? 'comfortable' : margin >= 20 ? 'acceptable' : 'unsafe',
    timetableVerified: true,
    verificationNote: '西鉄「旅人」平日ダイヤと福岡空港公式連絡バス情報を使用。帰路11:20便を第一候補、11:35便を満員時バックアップとして確保。道路遅延は大きな到着余裕で吸収。',
    transportCapacityWarning: true,
    chosenOutbound,
    chosenReturn: { departure: returnBusDeparture, airportArrival: returnAirportArrival },
    backupReturn: { departure: backupReturnBusDeparture, airportArrival: backupReturnAirportArrival, domesticArrival: backupDomesticArrival }
  };
}


function evaluateDay3NokoPlan(location, referenceDate) {
  const referenceMinutes = getCurrentTimeMinutes(referenceDate instanceof Date ? referenceDate : new Date());
  const hardArrival = DAY3_CONSTRAINTS.domesticTerminalHardArrivalMinutes;
  const preferredArrival = DAY3_CONSTRAINTS.domesticTerminalPreferredArrivalMinutes;

  // 2026-09-07(月)用。安全側に「早朝1パターン」だけ採用する。
  const breakfastStart = parseTimeToMinutes('06:30');
  const breakfastEnd = parseTimeToMinutes('07:15');
  const checkoutTime = parseTimeToMinutes('07:20');
  const hotelDeparture = parseTimeToMinutes('07:30');
  const gionArrival = parseTimeToMinutes('07:35');
  const subwayOutboundDeparture = parseTimeToMinutes('07:44');
  const meinohamaArrival = parseTimeToMinutes('08:02');
  const outboundBusDeparture = parseTimeToMinutes('08:16');
  const outboundBusArrival = parseTimeToMinutes('08:25');
  const outboundFerryDeparture = parseTimeToMinutes('09:15');
  const nokoArrival = parseTimeToMinutes('09:25');
  const sightseeingEnd = parseTimeToMinutes('10:45');
  const returnFerryDeparture = parseTimeToMinutes('11:00');
  const returnFerryArrival = parseTimeToMinutes('11:10');
  const returnBusDeparture = parseTimeToMinutes('11:36');
  const returnBusArrival = parseTimeToMinutes('11:50');
  const airportSubwayDeparture = parseTimeToMinutes('12:00');
  const airportStationArrival = parseTimeToMinutes('12:25');
  const domesticTerminalArrival = parseTimeToMinutes('12:30');
  const sightseeingMinutes = sightseeingEnd - nokoArrival;
  const margin = hardArrival - domesticTerminalArrival;

  if (location !== 'hotel') {
    return {
      segments: [], fits: false, startMinutes: hotelDeparture,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: 'Day3の能古島プランは、ホテルから能古島を経由して福岡空港へ直行する一続きの安全ルートです。出発地はホテルを選択してください。'
    };
  }

  if (referenceMinutes > hotelDeparture) {
    return {
      segments: [], fits: false, startMinutes: hotelDeparture,
      deadlineMinutes: hardArrival, targetDeadlineMinutes: preferredArrival,
      reason: '能古島プランは07:30ホテル出発限定です。07:30を過ぎると、島内80分と13:40国内線必達の両方を安全側で満たせないため追加しません。'
    };
  }

  const ferryUrl = 'https://www.city.fukuoka.lg.jp/kowan/kyakusen/hakata-port/hyo.html';
  const ferryQaUrl = 'https://www.city.fukuoka.lg.jp/kowan/kyakusen/hakata-port/qa_1.html';
  const subwayTimetableUrl = 'https://subway.city.fukuoka.lg.jp/schedule/date/kukohakozaki_timetable_r_0401.pdf';
  const subwayPassUrl = 'https://subway.city.fukuoka.lg.jp/fare/card/oneday.php';
  const airportSubwayUrl = 'https://www.fukuoka-airport.jp/access/subway.html';

  const segments = [
    {
      title: '出発準備', start: checkoutTime, end: hotelDeparture,
      type: 'prep', detail: 'チェックアウト後、07:30にホテルを出られる状態にします。', modeLabel: '準備'
    },
    {
      title: 'ホテル → 地下鉄 祇園駅', start: hotelDeparture, end: gionArrival,
      type: 'move', detail: 'ホテル公式：地下鉄空港線「祇園」駅5番出口まで徒歩約5分。',
      modeLabel: '🚶 徒歩', fareText: '無料', sourceType: 'official',
      sourceLabel: 'BOUNCEE by RIHGA 福岡博多 公式アクセス：祇園駅5番出口から徒歩約5分',
      sourceUrl: 'https://www.rihga.co.jp/bouncee-fukuoka-hakata/access/'
    },
    {
      title: '祇園駅で地下鉄待ち', start: gionArrival, end: subwayOutboundDeparture,
      type: 'prep', detail: '07:44発 姪浜行まで9分。ホーム移動を含む安全余裕。', modeLabel: '待機'
    },
    {
      title: '地下鉄 祇園駅 → 姪浜駅', start: subwayOutboundDeparture, end: meinohamaArrival,
      type: 'move', detail: '福岡市地下鉄 空港線 07:44発 → 08:02着（平日ダイヤ）。',
      modeLabel: '🚇 福岡市地下鉄 空港線', fareText: '640円（地下鉄1日乗車券）', sourceType: 'official',
      sourceLabel: '福岡市地下鉄 2026年4月1日改正・平日時刻表／1日乗車券640円',
      sourceUrl: subwayTimetableUrl
    },
    {
      title: '姪浜駅でバス待ち', start: meinohamaArrival, end: outboundBusDeparture,
      type: 'prep', detail: '姪浜駅北口から能古渡船場行きバスへ。14分の乗換余裕。', modeLabel: '待機'
    },
    {
      title: '姪浜駅北口 → 能古渡船場', start: outboundBusDeparture, end: outboundBusArrival,
      type: 'move', detail: '西鉄バス1番 08:16発 → 08:25着。福岡市公式でも姪浜駅北口から1・98番利用を案内。',
      modeLabel: '🚌 西鉄バス1番', fareText: '210円', sourceType: 'estimated',
      sourceLabel: '福岡市公式：1・98番で能古渡船場へ／現行西鉄バス時刻検索：08:16→08:25・210円',
      sourceUrl: ferryQaUrl
    },
    {
      title: '能古渡船場で乗船待ち', start: outboundBusArrival, end: outboundFerryDeparture,
      type: 'prep', detail: '09:15発まで50分。切符購入・乗船列・遅延吸収のため大きく余裕を確保。', modeLabel: '乗船準備'
    },
    {
      title: '姪浜 → 能古島', start: outboundFerryDeparture, end: nokoArrival,
      type: 'move', detail: '福岡市営渡船 能古～姪浜航路 09:15発 → 09:25着。所要10分。',
      modeLabel: '⛴️ 福岡市営渡船', fareText: '230円', sourceType: 'official',
      sourceLabel: '福岡市営渡船 公式時刻表・運賃表', sourceUrl: ferryUrl
    },
    {
      title: '能古島・港周辺散策', start: nokoArrival, end: sightseeingEnd,
      type: 'visit', detail: `能古島に上陸して港周辺を${sightseeingMinutes}分散策。今回はアイランドパークへは行かず、帰り11:00便を最優先にします。`
    },
    {
      title: '能古島港で乗船準備', start: sightseeingEnd, end: returnFerryDeparture,
      type: 'prep', detail: '11:00発の15分前に港へ戻る安全設定。', modeLabel: '乗船準備'
    },
    {
      title: '能古島 → 姪浜', start: returnFerryDeparture, end: returnFerryArrival,
      type: 'move', detail: '福岡市営渡船 11:00発 → 11:10着。所要10分。',
      modeLabel: '⛴️ 福岡市営渡船', fareText: '230円', sourceType: 'official',
      sourceLabel: '福岡市営渡船 公式時刻表・運賃表', sourceUrl: ferryUrl
    },
    {
      title: '能古渡船場でバス待ち', start: returnFerryArrival, end: returnBusDeparture,
      type: 'prep', detail: '11:15発は接続5分のため採用せず、11:36発を利用。26分の安全余裕。', modeLabel: '待機'
    },
    {
      title: '能古渡船場 → 姪浜駅北口', start: returnBusDeparture, end: returnBusArrival,
      type: 'move', detail: '西鉄バス98番 11:36発 → 11:50着。',
      modeLabel: '🚌 西鉄バス98番', fareText: '210円', sourceType: 'estimated',
      sourceLabel: '福岡市公式：1・98番が姪浜駅～能古渡船場を運行／現行西鉄バス時刻検索：11:36→11:50・210円',
      sourceUrl: ferryQaUrl
    },
    {
      title: '姪浜駅で地下鉄乗換', start: returnBusArrival, end: airportSubwayDeparture,
      type: 'prep', detail: '11:53便は乗換3分しかないため使わず、12:00発を採用。10分の乗換余裕。', modeLabel: '待機'
    },
    {
      title: '姪浜駅 → 福岡空港駅', start: airportSubwayDeparture, end: airportStationArrival,
      type: 'move', detail: '福岡市地下鉄 空港線 12:00発 → 12:25着（福岡空港行）。',
      modeLabel: '🚇 福岡市地下鉄 空港線', fareText: '1日乗車券に含む', sourceType: 'official',
      sourceLabel: '福岡市地下鉄 2026年4月1日改正・平日時刻表。往路で購入した1日乗車券を使用。',
      sourceUrl: subwayTimetableUrl
    },
    {
      title: '福岡空港駅 → 国内線ターミナル', start: airportStationArrival, end: domesticTerminalArrival,
      type: 'move', detail: '地下鉄改札から国内線旅客ターミナルへ直結。エスカレーター・館内移動として安全側に5分確保。',
      modeLabel: '🚶 徒歩・館内移動', fareText: '無料', sourceType: 'official',
      sourceLabel: '福岡空港公式：地下鉄福岡空港駅と国内線旅客ターミナルは直結', sourceUrl: airportSubwayUrl
    }
  ];

  return {
    segments,
    fits: domesticTerminalArrival <= hardArrival && sightseeingMinutes >= 80,
    reason: `${formatMinutes(domesticTerminalArrival)}頃に福岡空港 国内線ターミナル到着見込み。13:40必達まで${margin}分の安全余裕があります。能古島の散策時間は${sightseeingMinutes}分です。11:15の帰りバスや11:53の地下鉄には頼らず、余裕のある11:36バス＋12:00地下鉄で組んでいます。交通費は地下鉄1日乗車券640円＋西鉄バス往復420円＋渡船往復460円＝合計1,520円です。`,
    deadlineMinutes: hardArrival,
    targetDeadlineMinutes: preferredArrival,
    airportArrival: domesticTerminalArrival,
    marginToDeadline: margin,
    startMinutes: hotelDeparture,
    breakfastStart,
    breakfastEnd,
    checkoutTime,
    safetyLevel: margin >= 45 ? 'comfortable' : margin >= 20 ? 'acceptable' : 'unsafe',
    timetableVerified: true,
    verificationNote: '福岡市営渡船公式、福岡市地下鉄2026年4月改正平日ダイヤ、福岡市公式の渡船場アクセス案内を使用。西鉄バスの個別発着時刻・210円運賃は現行時刻検索で照合したため、旅行直前に西鉄バスナビで再確認。',
    ferryWeatherWarning: true,
    islandStayMinutes: sightseeingMinutes,
    meetsMinSightseeing: sightseeingMinutes >= 80,
    transportCostText: '1,520円',
    chosenOutbound: { ferryDeparture: outboundFerryDeparture, ferryArrival: nokoArrival, busDeparture: outboundBusDeparture },
    chosenReturn: { ferryDeparture: returnFerryDeparture, ferryArrival: returnFerryArrival, busDeparture: returnBusDeparture, subwayDeparture: airportSubwayDeparture }
  };
}

function getTourPlanPreview(dayId, plan, location, now = new Date()) {
  const state = getTourPlanState(dayId);

  if (dayId === 'day3' && plan?.id === 'dazaifu-return') {
    return evaluateDay3DazaifuPlan(location, now);
  }
  if (dayId === 'day3' && plan?.id === 'nogi-island') {
    return evaluateDay3NokoPlan(location, now);
  }

  const transitionMode = dayId === 'day2'
    ? resolveDay2TransitionMode(dayId, plan, state.venueTransitionMode || getDefaultDay2TransitionMode(plan))
    : null;
  function evaluateTimetablePlan(plan, dayType, prepDeadline, referenceDate) {
    const departurePrepDuration = 15;
    const breakfastEarliestStart = parseTimeToMinutes('06:30');
    const breakfastLatestEnd = parseTimeToMinutes('10:00');
    const timetableSet =
      plan.timetables &&
      (
        plan.timetables[dayType] ||
        plan.timetables[Object.keys(plan.timetables)[0]]
      );

    if (
      !timetableSet ||
      !Array.isArray(timetableSet.outbound) ||
      !Array.isArray(timetableSet.return)
    ) {
      return null;
    }
    if (plan.id === 'aitoshima') {
      return evaluateAitoshimaTimetablePlan(plan, dayType, prepDeadline, referenceDate, transitionMode);
    }

    if (plan.id === 'shika-island') {
      return evaluateShikaIslandPlan(plan, dayType, referenceDate, transitionMode);
    }

    const outboundRouteSegments = plan.id === 'aitoshima' ? getAitoshimaRouteSegments('outbound') : null;
    const returnRouteSegments = plan.id === 'aitoshima' ? getAitoshimaRouteSegments('return') : null;
    const hotelToPortMinutes = outboundRouteSegments
      ? getAitoshimaRouteTotalMinutes('outbound')
      : (plan.hotelToPort && typeof plan.hotelToPort.minutes === 'number')
        ? plan.hotelToPort.minutes
        : (typeof plan.hotelToPortFallbackMinutes === 'number' ? plan.hotelToPortFallbackMinutes : getLocationTravelMinutes('hotel'));

    const stationToSunpalaceMinutes = returnRouteSegments
      ? getAitoshimaRouteTotalMinutes('return')
      : (plan.portToSunpalace && typeof plan.portToSunpalace.minutes === 'number')
        ? plan.portToSunpalace.minutes
        : (plan.portToSunpalace && typeof plan.portToSunpalace.minutes === 'undefined' ? 7 : 7);

    const boardingBuffer = typeof plan.boardingBufferMinutes === 'number'
      ? plan.boardingBufferMinutes
      : (plan.ports && plan.ports.boardingBufferMinutes) || 10;
    const disembarkBuffer = typeof plan.disembarkBufferMinutes === 'number'
      ? plan.disembarkBufferMinutes
      : (plan.ports && plan.ports.disembarkBufferMinutes) || 5;

    const baseDeadlineMinutes = parseTimeToMinutes(prepDeadline || '16:00');
    const profile = getPlanProfile(plan, dayId);
    const targetLabel = profile && typeof profile.targetLabel === 'string' ? profile.targetLabel : '';
    const targetLabelMinutes = (() => {
      const match = String(targetLabel).match(/(\d{1,2})(?::|時)(\d{2})/);
      return match ? parseTimeToMinutes(`${match[1].padStart(2, '0')}:${match[2]}`) : null;
    })();
    const softDeadlineMinutes = (typeof targetLabelMinutes === 'number' && targetLabelMinutes > baseDeadlineMinutes)
      ? targetLabelMinutes
      : baseDeadlineMinutes + 30;
    const hardDeadlineMinutes = softDeadlineMinutes + 30;

    const outboundList = timetableSet.outbound.map(item => ({
      departure: parseTimeToMinutes(item.departure),
      arrival: parseTimeToMinutes(item.arrival),
      raw: item
    }));
    const returnList = timetableSet.return.map(item => ({
      departure: parseTimeToMinutes(item.departure),
      arrival: parseTimeToMinutes(item.arrival),
      raw: item
    }));

    const candidates = [];
    for (const out of outboundList) {
      for (const ret of returnList) {
        if (ret.arrival <= out.arrival) continue; // nonsense

        // Calculate hotel departure to catch outbound
        const departHotel = out.departure - hotelToPortMinutes - boardingBuffer - (plan.hotelPortSlackMinutes || 0);
        const outboundLatestHotelDeparture = outboundRouteSegments ? getAitoshimaOutboundLatestHotelDeparture(out.departure) : null;
        if (outboundLatestHotelDeparture != null && departHotel > outboundLatestHotelDeparture) continue;
        const prepStart = departHotel - departurePrepDuration;

        const breakfastEnd = Math.min(breakfastLatestEnd, departHotel - departurePrepDuration);
        const breakfastStart = Math.max(breakfastEarliestStart, breakfastEnd - 45);

        const islandStay = ret.departure - out.arrival;
        const portArrival = ret.arrival;
        let sunpalaceArrival = null;
        let returnBusConnection = null;
        let returnRouteSafe = true;
        if (returnRouteSegments) {
          returnBusConnection = getAitoshimaReturnBusConnection(portArrival, dayType);
          if (!returnBusConnection || returnBusConnection.departure < portArrival + disembarkBuffer) {
            returnRouteSafe = false;
          } else {
            const routeAfterStation = getAitoshimaRouteTotalMinutes('return');
            sunpalaceArrival = returnBusConnection.arrival + routeAfterStation;
          }
        } else {
          sunpalaceArrival = portArrival + (plan.portToSunpalace && plan.portToSunpalace.minutes ? plan.portToSunpalace.minutes : stationToSunpalaceMinutes);
        }
        if (!returnRouteSafe) continue;

        const marginToDeadline = hardDeadlineMinutes - sunpalaceArrival;
        const shortSight = typeof plan.minSightseeingMinutes === 'number' ? Math.max(0, plan.minSightseeingMinutes - islandStay) : 0;
        const timeOver = Math.max(0, sunpalaceArrival - softDeadlineMinutes);
        const targetOver = Math.max(0, sunpalaceArrival - hardDeadlineMinutes);
        const score = (shortSight > 0 ? 100000 + shortSight * 1000 : 0) + timeOver * 100 + targetOver * 1000 - marginToDeadline;
        const fitsTime = sunpalaceArrival <= hardDeadlineMinutes;
        const isSoftFit = sunpalaceArrival <= softDeadlineMinutes;
        const valid = fitsTime;

        candidates.push({
          out,
          ret,
          departHotel,
          prepStart,
          breakfastStart,
          breakfastEnd,
          islandStay,
          sunpalaceArrival,
          marginToDeadline,
          shortSight,
          timeOver,
          targetOver,
          score,
          fitsTime,
          isSoftFit,
          valid
        });
      }
    }

    if (!candidates.length) return null;

    // --- 基準日時によるホテル出発フィルタ ---
    // referenceDate は getTourPlanPreview() から渡される Date オブジェクト
    const targetDateObj = getTourPlanTarget(dayId) || new Date();
    function minutesToDateOnTarget(minutes, targetDate) {
      const dayOffset = Math.floor(minutes / 1440);
      let mins = ((minutes % 1440) + 1440) % 1440;
      const d = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate());
      d.setDate(d.getDate() + dayOffset);
      d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
      return d;
    }

    // referenceDate の時刻を対象日の同じ時刻に合わせた参照日時を作る
    let referenceEffective = referenceDate instanceof Date ? referenceDate : new Date();
    if (!isSameCalendarDay(referenceEffective, targetDateObj)) {
      referenceEffective = new Date(targetDateObj.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate(), referenceEffective.getHours(), referenceEffective.getMinutes(), 0, 0);
    }

    const afterReferenceCandidates = candidates.filter(c => {
      const departDt = minutesToDateOnTarget(c.departHotel, targetDateObj);
      return departDt >= referenceEffective;
    });

    if (!afterReferenceCandidates.length) {
      return {
        segments: [],
        fits: false,
        reason: '指定した基準日時より前に出発する便のみが候補です。基準日時を変更するか、別のプランを選択してください。',
        deadlineMinutes: hardDeadlineMinutes,
        targetDeadlineMinutes: softDeadlineMinutes,
        candidates: candidates.map(c => ({
          outbound: c.out.raw,
          inbound: c.ret.raw,
          departHotel: c.departHotel,
          departHotelDate: minutesToDateOnTarget(c.departHotel, targetDateObj).toString(),
          islandStay: c.islandStay,
          sunpalaceArrival: c.sunpalaceArrival,
          meetsMinSightseeing: c.shortSight === 0,
          fitsTime: c.fitsTime,
          marginToDeadline: c.marginToDeadline
        }))
      };
    }

    afterReferenceCandidates.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      if (b.marginToDeadline !== a.marginToDeadline) return b.marginToDeadline - a.marginToDeadline;
      if (a.departHotel !== b.departHotel) return b.departHotel - a.departHotel;
      return 0;
    });

    const validCandidates = afterReferenceCandidates.filter(c => c.fitsTime && c.shortSight === 0);
    if (!validCandidates.length) {
      return {
        segments: [],
        fits: false,
        reason: '候補なし：安全に成立する便が見つかりません。',
        deadlineMinutes: baseDeadlineMinutes,
        targetDeadlineMinutes: softDeadlineMinutes,
        candidates: afterReferenceCandidates.map(c => ({
          outbound: c.out.raw,
          inbound: c.ret.raw,
          islandStay: c.islandStay,
          sunpalaceArrival: c.sunpalaceArrival,
          meetsMinSightseeing: c.shortSight === 0,
          fitsTime: c.fitsTime,
          softFit: c.isSoftFit,
          safeReturn: c.returnRouteSafe,
          valid: c.fitsTime && c.shortSight === 0 && c.returnRouteSafe,
          score: c.score
        }))
      };
    }

    const chosen = validCandidates[0];
    const segments = [];
    segments.push({ title: '出発準備', start: chosen.prepStart, end: chosen.departHotel, type: 'prep' });

    if (outboundRouteSegments) {
      let segmentStart = chosen.departHotel;
      outboundRouteSegments.forEach((leg) => {
        const segmentEnd = segmentStart + leg.duration;
        segments.push({
          title: leg.title,
          start: segmentStart,
          end: segmentEnd,
          type: leg.type || 'move',
          detail: leg.detail || ''
        });
        segmentStart = segmentEnd;
      });
      if (boardingBuffer > 0 && segmentStart < chosen.out.departure) {
        segments.push({
          title: '乗船準備',
          start: segmentStart,
          end: chosen.out.departure,
          type: 'prep',
          detail: '乗船開始までの準備時間'
        });
      }
    } else {
      segments.push({ title: 'ホテル→港へ移動', start: chosen.departHotel, end: chosen.out.departure, type: 'move' });
    }

    segments.push({ title: '渡船（往路）', start: chosen.out.departure, end: chosen.out.arrival, type: 'move' });
    segments.push({ title: '島内観光', start: chosen.out.arrival, end: chosen.ret.departure, type: 'visit' });
    segments.push({ title: '渡船（復路）', start: chosen.ret.departure, end: chosen.ret.arrival, type: 'move' });

    if (returnRouteSegments) {
      const busConnection = getAitoshimaReturnBusConnection(chosen.ret.arrival, dayType);
      if (busConnection && busConnection.departure >= chosen.ret.arrival + disembarkBuffer) {
        if (chosen.ret.arrival < busConnection.departure) {
          segments.push({
            title: '新宮港で待機',
            start: chosen.ret.arrival,
            end: busConnection.departure,
            type: 'prep',
            detail: `バス出発まで待機`
          });
        }
        segments.push({
          title: '新宮港→西鉄新宮駅',
          start: busConnection.departure,
          end: busConnection.arrival,
          type: 'move',
          detail: `バス ${formatMinutes(busConnection.departure)}〜${formatMinutes(busConnection.arrival)}`
        });
        let segmentStart = busConnection.arrival;
        returnRouteSegments.forEach((leg) => {
          const segmentEnd = segmentStart + leg.duration;
          segments.push({
            title: leg.title,
            start: segmentStart,
            end: segmentEnd,
            type: leg.type || 'move',
            detail: leg.detail || ''
          });
          segmentStart = segmentEnd;
        });
      } else {
        segments.push({ title: '港→サンパレスへ移動', start: chosen.ret.arrival, end: chosen.sunpalaceArrival, type: 'move' });
      }
    } else {
      segments.push({ title: '港→サンパレスへ移動', start: chosen.ret.arrival, end: chosen.sunpalaceArrival, type: 'move' });
    }

    const reason = chosen.safetyLevel === 'comfortable'
      ? `朝食は${formatMinutes(chosen.breakfastStart)}〜${formatMinutes(chosen.breakfastEnd)}で、15:30までにサンパレスへ戻る予定です。`
      : `朝食は${formatMinutes(chosen.breakfastStart)}〜${formatMinutes(chosen.breakfastEnd)}で、16:00までにサンパレスへ戻る予定です。ライブまでの余裕が少なめです。`;

    return {
      segments,
      fits: true,
      reason,
      deadlineMinutes: baseDeadlineMinutes,
      targetDeadlineMinutes: softDeadlineMinutes,
      startMinutes: chosen.departHotel,
      breakfastStart: chosen.breakfastStart,
      breakfastEnd: chosen.breakfastEnd,
      prepStart: chosen.prepStart,
      departurePrepDuration,
      chosenOutbound: chosen.out.raw,
      chosenReturn: chosen.ret.raw,
      islandStayMinutes: chosen.islandStay,
      marginToDeadline: chosen.marginToDeadline,
      meetsMinSightseeing: true
    };
  }

  function evaluateSeasideMochiPlan(plan, referenceDate, transitionMode) {
    const departurePrepDuration = 15;
    const breakfastDuration = 45;
    const breakfastEarliestStart = parseTimeToMinutes('06:30');
    const hotelWalkMinutes = 10;
    const terminalTransferMinutes = 2;
    const boardingBufferMinutes = Math.max(5, typeof plan.boardingBufferMinutes === 'number' ? plan.boardingBufferMinutes : 5);
    const towerWalkMinutes = 5;
    const palaceWalkMinutes = 14;
    const sightseeing1Minutes = 60;
    const sightseeing2Minutes = 40;
    const preferredArrivalMinutes = parseTimeToMinutes('15:30');
    const hardArrivalMinutes = parseTimeToMinutes('16:00');
    const hotelReturnDeadline = parseTimeToMinutes('15:00');

    const outboundCandidates = Array.isArray(plan.outboundBusCandidates)
      ? plan.outboundBusCandidates.map(item => ({
        departure: parseTimeToMinutes(item.departure),
        arrival: parseTimeToMinutes(item.arrival),
        label: item.label || item.departure
      }))
      : [];
    const returnCandidates = Array.isArray(plan.returnBusCandidates)
      ? plan.returnBusCandidates.map(item => ({
        departure: parseTimeToMinutes(item.departure),
        arrival: parseTimeToMinutes(item.arrival),
        label: item.label || item.departure
      }))
      : [];
    const hotelReturnCandidates = Array.isArray(plan.hotelReturnCandidates)
      ? plan.hotelReturnCandidates.map(item => ({
        departure: parseTimeToMinutes(item.departure),
        arrival: parseTimeToMinutes(item.arrival),
        label: item.label || item.departure
      }))
      : [];
    if (!outboundCandidates.length || !returnCandidates.length) return null;

    const targetDateObj = getTourPlanTarget('day2') || new Date();
    let referenceEffective = referenceDate instanceof Date ? new Date(referenceDate) : new Date();
    if (!isSameCalendarDay(referenceEffective, targetDateObj)) {
      referenceEffective = new Date(targetDateObj.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate(), referenceEffective.getHours(), referenceEffective.getMinutes(), 0, 0);
    }
    const referenceMinutes = getCurrentTimeMinutes(referenceEffective);

    const departHotel = referenceMinutes;
    const prepStart = departHotel - departurePrepDuration;
    const breakfastEnd = prepStart;
    const breakfastStart = Math.max(breakfastEarliestStart, breakfastEnd - breakfastDuration);
    if (breakfastEnd < breakfastEarliestStart) {
      return null;
    }

    const outboundTransitMinutes = hotelWalkMinutes + terminalTransferMinutes + boardingBufferMinutes;
    const availableOutbounds = outboundCandidates
      .filter(outbound => outbound.departure >= referenceMinutes + outboundTransitMinutes)
      .sort((a, b) => a.departure - b.departure);
    if (!availableOutbounds.length) return null;

    const chooseDirectReturn = (towerVisitEnd) => {
      const candidates = returnCandidates
        .map(ret => ({
          ...ret,
          palaceArrival: ret.arrival + palaceWalkMinutes
        }))
        .filter(ret => ret.departure >= towerVisitEnd + boardingBufferMinutes)
        .filter(ret => ret.palaceArrival <= hardArrivalMinutes);
      if (!candidates.length) return null;

      return candidates.reduce((best, candidate) => {
        if (!best) return candidate;
        const bestDiff = Math.abs(best.palaceArrival - preferredArrivalMinutes);
        const candidateDiff = Math.abs(candidate.palaceArrival - preferredArrivalMinutes);
        if (candidateDiff < bestDiff) return candidate;
        if (candidateDiff > bestDiff) return best;
        // tie-breaker: later arrival is preferred
        return candidate.palaceArrival > best.palaceArrival ? candidate : best;
      }, null);
    };

    const chooseHotelReturn = (towerVisitEnd) => {
      if (!hotelReturnCandidates.length) return null;
      const candidates = hotelReturnCandidates
        .filter(ret => ret.departure >= towerVisitEnd + boardingBufferMinutes)
        .filter(ret => ret.arrival <= hotelReturnDeadline)
        .sort((a, b) => a.arrival - b.arrival);
      if (!candidates.length) return null;
      return candidates.reduce((best, candidate) => {
        if (!best) return candidate;
        return candidate.arrival > best.arrival ? candidate : best;
      }, null);
    };

    let chosen = null;
    let mode = transitionMode || day2VenueTransitionTypes.DIRECT_PALACE;

    for (const outbound of availableOutbounds) {
      const parkArrival = outbound.arrival + towerWalkMinutes;
      const visit1End = parkArrival + sightseeing1Minutes;
      const towerArrive = visit1End + 5;
      const towerVisitEnd = towerArrive + sightseeing2Minutes;

      if (mode === day2VenueTransitionTypes.DIRECT_PALACE) {
        const ret = chooseDirectReturn(towerVisitEnd);
        if (!ret) continue;
        chosen = {
          mode,
          outbound,
          ret,
          departHotel,
          prepStart,
          breakfastStart,
          breakfastEnd,
          parkArrival,
          visit1End,
          towerArrive,
          towerVisitEnd,
          palaceArrival: ret.palaceArrival
        };
        break;
      }

      if (mode === day2VenueTransitionTypes.RETURN_HOTEL) {
        const hotelReturn = chooseHotelReturn(towerVisitEnd);
        if (!hotelReturn) continue;
        chosen = {
          mode,
          outbound,
          hotelReturn,
          departHotel,
          prepStart,
          breakfastStart,
          breakfastEnd,
          parkArrival,
          visit1End,
          towerArrive,
          towerVisitEnd
        };
        break;
      }
    }

    if (!chosen) {
      if (transitionMode === day2VenueTransitionTypes.RETURN_HOTEL && !hotelReturnCandidates.length) {
        return {
          segments: [],
          fits: false,
          reason: '福岡タワーからホテルへの帰還ルート候補が定義されていません。',
          deadlineMinutes: hotelReturnDeadline,
          targetDeadlineMinutes: preferredArrivalMinutes,
          transitionMode: day2VenueTransitionTypes.RETURN_HOTEL
        };
      }
      return {
        segments: [],
        fits: false,
        reason: transitionMode === day2VenueTransitionTypes.RETURN_HOTEL
          ? '福岡タワーから15:00までにホテルへ戻れる候補が見つかりません。'
          : '福岡サンパレス直行できる302番バスの候補が見つかりません。',
        deadlineMinutes: hardArrivalMinutes,
        targetDeadlineMinutes: preferredArrivalMinutes,
        transitionMode: mode
      };
    }

    if (chosen.mode === day2VenueTransitionTypes.DIRECT_PALACE) {
      const segments = [];
      segments.push({ title: '出発準備', start: chosen.prepStart, end: chosen.departHotel, type: 'prep' });
      segments.push({
        title: 'ホテル→シーサイドももち海浜公園',
        start: chosen.departHotel,
        end: chosen.parkArrival,
        type: 'move',
        detail: `${chosen.outbound.label} ${formatMinutes(chosen.outbound.departure)}〜${formatMinutes(chosen.outbound.arrival)}`
      });
      segments.push({ title: 'シーサイドももち海浜公園観光', start: chosen.parkArrival, end: chosen.visit1End, type: 'visit' });
      segments.push({ title: 'シーサイドももち海浜公園→福岡タワー', start: chosen.visit1End, end: chosen.towerArrive, type: 'move', detail: '徒歩' });
      segments.push({ title: '福岡タワー観光', start: chosen.towerArrive, end: chosen.towerVisitEnd, type: 'visit' });

      if (chosen.ret.departure > chosen.towerVisitEnd) {
        segments.push({
          title: '福岡タワー周辺・自由時間',
          start: chosen.towerVisitEnd,
          end: chosen.ret.departure,
          type: 'free',
          detail: '帰りの302番バスまで、福岡タワー周辺で時間を過ごします。'
        });
      }

      segments.push({ title: chosen.ret.label, start: chosen.ret.departure, end: chosen.ret.arrival, type: 'move' });
      segments.push({ title: '那の津口→福岡サンパレス', start: chosen.ret.arrival, end: chosen.palaceArrival, type: 'move', detail: '徒歩' });

      const reason = chosen.palaceArrival <= hardArrivalMinutes
        ? `朝食は${formatMinutes(chosen.breakfastStart)}〜${formatMinutes(chosen.breakfastEnd)}で、${formatMinutes(chosen.palaceArrival)}に福岡サンパレス到着予定です。`
        : `朝食は${formatMinutes(chosen.breakfastStart)}〜${formatMinutes(chosen.breakfastEnd)}で、16:00までに福岡サンパレスへ到着できません。`;

      return {
        segments,
        fits: chosen.palaceArrival <= hardArrivalMinutes,
        reason,
        transitionMode: day2VenueTransitionTypes.DIRECT_PALACE,
        palaceArrival: chosen.palaceArrival,
        safetyLevel: chosen.palaceArrival <= preferredArrivalMinutes ? 'comfortable' : 'acceptable',
        deadlineMinutes: hardArrivalMinutes,
        targetDeadlineMinutes: preferredArrivalMinutes,
        startMinutes: chosen.departHotel,
        breakfastStart: chosen.breakfastStart,
        breakfastEnd: chosen.breakfastEnd,
        prepStart: chosen.prepStart,
        departurePrepDuration,
        chosenOutbound: chosen.outbound,
        chosenReturn: chosen.ret,
        islandStayMinutes: sightseeing1Minutes + sightseeing2Minutes,
        marginToDeadline: hardArrivalMinutes - chosen.palaceArrival,
        meetsMinSightseeing: true
      };
    }

    const hotelReturn = chosen.hotelReturn;
    const segments = [];
    segments.push({ title: '出発準備', start: chosen.prepStart, end: chosen.departHotel, type: 'prep' });
    segments.push({
      title: 'ホテル→シーサイドももち海浜公園',
      start: chosen.departHotel,
      end: chosen.parkArrival,
      type: 'move',
      detail: `${chosen.outbound.label} ${formatMinutes(chosen.outbound.departure)}〜${formatMinutes(chosen.outbound.arrival)}`
    });
    segments.push({ title: 'シーサイドももち海浜公園観光', start: chosen.parkArrival, end: chosen.visit1End, type: 'visit' });
    segments.push({ title: 'シーサイドももち海浜公園→福岡タワー', start: chosen.visit1End, end: chosen.towerArrive, type: 'move', detail: '徒歩' });
    segments.push({ title: '福岡タワー観光', start: chosen.towerArrive, end: chosen.towerVisitEnd, type: 'visit' });

    if (hotelReturn.departure > chosen.towerVisitEnd) {
      segments.push({
        title: '福岡タワー周辺・自由時間',
        start: chosen.towerVisitEnd,
        end: hotelReturn.departure,
        type: 'free',
        detail: 'ホテルに戻る前に、福岡タワー周辺で時間を使います。'
      });
    }

    segments.push({ title: '福岡タワー→ホテル', start: hotelReturn.departure, end: hotelReturn.arrival, type: 'move', detail: hotelReturn.label });

    if (hotelReturn.arrival < hotelReturnDeadline) {
      segments.push({
        title: 'ホテルで休憩・準備',
        start: hotelReturn.arrival,
        end: hotelReturnDeadline,
        type: 'free',
        detail: 'ライブ前までホテルで休憩します。'
      });
    }

    return {
      segments,
      fits: true,
      reason: `朝食は${formatMinutes(chosen.breakfastStart)}〜${formatMinutes(chosen.breakfastEnd)}で、${formatMinutes(hotelReturn.arrival)}にホテルへ戻れます。15:00まで休憩できます。`,
      transitionMode: day2VenueTransitionTypes.RETURN_HOTEL,
      hotelReturnTime: hotelReturn.arrival,
      deadlineMinutes: hotelReturnDeadline,
      targetDeadlineMinutes: preferredArrivalMinutes,
      startMinutes: chosen.departHotel,
      breakfastStart: chosen.breakfastStart,
      breakfastEnd: chosen.breakfastEnd,
      prepStart: chosen.prepStart,
      departurePrepDuration,
      chosenOutbound: chosen.outbound,
      chosenReturn: hotelReturn,
      islandStayMinutes: sightseeing1Minutes + sightseeing2Minutes,
      marginToDeadline: hotelReturnDeadline - hotelReturn.arrival,
      meetsMinSightseeing: true
    };
  }

  const timeline = plan.timeline || [];
  let startMinutes = getTourPlanAnchorStartMinutes(dayId, now, state);
  const segments = [];

  if (dayId === 'day2') {
    const breakfastEarliestStart = parseTimeToMinutes('06:30');
    const breakfastLatestEnd = parseTimeToMinutes('10:00');
    const preferredPalaceArrival = parseTimeToMinutes('15:30');
    const hardPalaceArrivalDeadline = parseTimeToMinutes('16:00');
    const hotelReturnDeadline = parseTimeToMinutes('15:00');
    const breakfastDuration = 45;
    const departurePrepDuration = 15;
    const totalPlanDuration = timeline.length ? timeline[timeline.length - 1].offset + timeline[timeline.length - 1].duration : 0;
    const latestStart = hotelReturnDeadline - totalPlanDuration;
    const earliestDeparture = breakfastEarliestStart + breakfastDuration + departurePrepDuration;

    const referenceDate = now instanceof Date ? now : new Date();
    const targetDateObj = getTourPlanTarget(dayId) || new Date();
    const normalizedReference = new Date(referenceDate);
    if (!isSameCalendarDay(normalizedReference, targetDateObj)) {
      normalizedReference.setFullYear(targetDateObj.getFullYear(), targetDateObj.getMonth(), targetDateObj.getDate());
    }
    const customStartMinutes = getCurrentTimeMinutes(normalizedReference);
    const isCustomDeparture = state?.timeMode === 'custom' && state.customDateTime;
    const transitionMode = resolveDay2TransitionMode(dayId, plan, state.venueTransitionMode || getDefaultDay2TransitionMode(plan));

    if (plan.mode === 'timetable') {
      const dayType = plan.timetables && plan.timetables.holiday ? 'holiday' : Object.keys(plan.timetables || {})[0];
      const evaluated = evaluateTimetablePlan(plan, dayType, '16:00', now, transitionMode);
      if (evaluated) return evaluated;
      return {
        segments: [],
        fits: false,
        reason: '時刻表による候補が見つかりません。',
        deadlineMinutes: hardPalaceArrivalDeadline,
        targetDeadlineMinutes: preferredPalaceArrival,
        transitionMode
      };
    }

    if (plan.id === 'seaside-mochi') {
      const evaluated = evaluateSeasideMochiPlan(plan, now, transitionMode);
      if (evaluated) return evaluated;
      return {
        segments: [],
        fits: false,
        reason: '指定した基準日時では、シーサイドももち海浜公園への306番バスに間に合う候補が見つかりません。',
        deadlineMinutes: hotelReturnDeadline,
        targetDeadlineMinutes: preferredPalaceArrival,
        transitionMode
      };
    }

    startMinutes = isCustomDeparture ? customStartMinutes : Math.max(latestStart, earliestDeparture);
    let breakfastEnd = Math.min(breakfastLatestEnd, startMinutes - departurePrepDuration);
    const breakfastStart = Math.max(breakfastEarliestStart, breakfastEnd - breakfastDuration);
    const prepStart = startMinutes - departurePrepDuration;
    const requiredBreakfastStart = startMinutes - departurePrepDuration - breakfastDuration;

    const arrivalResult = timeline.reduce((acc, step) => {
      const start = startMinutes + (step.offset || 0);
      const end = start + step.duration;
      acc.push({ title: step.label, start, end, type: step.type, detail: `${step.label}を行います。` });
      if (step.type === 'move') acc.lastMoveEnd = end;
      if (step.type === 'visit') acc.lastVisitEnd = end;
      return acc;
    }, []);
    // 太宰府専用：
    // 観光後の「太宰府駅 → 天神 → サンパレス」を
    // 必ず時系列どおりに処理する
    if (
      plan.id === 'dazaifu' &&
      transitionMode === day2VenueTransitionTypes.DIRECT_PALACE
    ) {
      const dazaifuVisit = timeline.find(
        step => step.type === 'visit' && step.label.includes('太宰府天満宮')
      );

      const visitEndOffset = dazaifuVisit
        ? (dazaifuVisit.offset || 0) + dazaifuVisit.duration
        : 0;

      // 通常どおり進んだ場合のサンパレス到着
      const basePalaceArrival = startMinutes + totalPlanDuration;

      // 早く着きすぎる場合だけ太宰府で滞在時間を延ばし、
      // 15:30頃のサンパレス到着を狙う
      const extraStayMinutes = Math.max(
        0,
        preferredPalaceArrival - basePalaceArrival
      );

      const dazaifuSegments = [];

      timeline.forEach(step => {
        // 観光終了後の移動は、追加滞在時間ぶん全部後ろへずらす
        const shiftMinutes =
          (step.offset || 0) >= visitEndOffset
            ? extraStayMinutes
            : 0;

        const stepStart =
          startMinutes +
          (step.offset || 0) +
          shiftMinutes;

        const stepEnd = stepStart + step.duration;

        dazaifuSegments.push({
          title: step.label,
          start: stepStart,
          end: stepEnd,
          type: step.type,
          detail: `${step.label}を行います。`
        });

        // 太宰府観光後に時間が余る場合は自由時間として表示
        if (
          step === dazaifuVisit &&
          extraStayMinutes > 0
        ) {
          dazaifuSegments.push({
            title: '太宰府天満宮周辺・自由時間',
            start: stepEnd,
            end: stepEnd + extraStayMinutes,
            type: 'free',
            detail: 'ライブ会場への到着時刻を調整しながら太宰府周辺で過ごします。'
          });
        }
      });

      const finalPalaceArrival =
        basePalaceArrival + extraStayMinutes;

      const safetyLevel =
        finalPalaceArrival <= preferredPalaceArrival
          ? 'comfortable'
          : finalPalaceArrival <= hardPalaceArrivalDeadline
            ? 'acceptable'
            : 'unsafe';

      const fits =
        finalPalaceArrival <= hardPalaceArrivalDeadline &&
        requiredBreakfastStart >= breakfastEarliestStart;

      const reason = !fits
        ? 'この開始時刻では16:00までに福岡サンパレスへ到着できません。'
        : `${formatMinutes(finalPalaceArrival)}に福岡サンパレス到着予定です。`;

      return {
        segments: dazaifuSegments,
        fits,
        transitionMode,
        palaceArrival: finalPalaceArrival,
        safetyLevel,
        reason,
        deadlineMinutes: hardPalaceArrivalDeadline,
        targetDeadlineMinutes: preferredPalaceArrival,
        startMinutes,
        breakfastStart,
        breakfastEnd,
        prepStart,
        departurePrepDuration,
        hotelReturnTime: null
      };
    }

    if (transitionMode === day2VenueTransitionTypes.DIRECT_PALACE) {
      const lastMove = [...timeline].reverse().find(step => step.type === 'move');
      const lastVisit = [...timeline].reverse().find(step => step.type === 'visit');
      const lastVisitEnd = lastVisit ? startMinutes + (lastVisit.offset || 0) + lastVisit.duration : startMinutes;
      const moveDuration = lastMove ? lastMove.duration : 0;
      const preferredMoveStart = preferredPalaceArrival - moveDuration;

      // 最低観光終了前に会場へ移動することは絶対にできない。
      // 15:30到着を狙えるなら滞在時間を延ばし、
      // すでに遅い場合は観光終了直後に会場へ向かう。
      const actualMoveStart = Math.max(
        lastVisitEnd,
        preferredMoveStart
      );

      const freeTimeMinutes = Math.max(
        0,
        actualMoveStart - lastVisitEnd
      );

      const finalPalaceArrival = actualMoveStart + moveDuration;
      const safetyLevel = finalPalaceArrival <= preferredPalaceArrival ? 'comfortable' : (finalPalaceArrival <= hardPalaceArrivalDeadline ? 'acceptable' : 'unsafe');
      const fits = finalPalaceArrival <= hardPalaceArrivalDeadline && requiredBreakfastStart >= breakfastEarliestStart;
      const directSegments = [];
      timeline.forEach(step => {
        if (step.type === 'move' && step === lastMove) return;
        const stepStart = startMinutes + (step.offset || 0);
        const stepEnd = stepStart + step.duration;
        directSegments.push({ title: step.label, start: stepStart, end: stepEnd, type: step.type, detail: `${step.label}を行います。` });
      });
      if (freeTimeMinutes > 0 && lastVisit) {
        const freeTitle = /福岡タワー|観光/.test(lastVisit.label) ? `${lastVisit.label}周辺・自由時間` : '自由時間';
        const freeStart = lastVisitEnd;
        const freeEnd = actualMoveStart;
        directSegments.push({ title: freeTitle, start: freeStart, end: freeEnd, type: 'free', detail: 'ライブ前まで余裕を持って滞在します。' });
      }
      if (lastMove) {
        directSegments.push({ title: lastMove.label, start: actualMoveStart, end: actualMoveStart + moveDuration, type: 'move', detail: '福岡サンパレス方面へ移動' });
      }
      const reason = !fits
        ? 'このプランはサンパレス直行では16:00までに到着できません。'
        : (safetyLevel === 'comfortable'
          ? `朝食は${formatMinutes(breakfastStart)}〜${formatMinutes(breakfastEnd)}で、${formatMinutes(finalPalaceArrival)}に福岡サンパレス到着予定です。`
          : `朝食は${formatMinutes(breakfastStart)}〜${formatMinutes(breakfastEnd)}で、${formatMinutes(finalPalaceArrival)}に福岡サンパレス到着予定です。ライブまでの余裕はわずかです。`);
      return {
        segments: directSegments,
        fits,
        transitionMode,
        palaceArrival: finalPalaceArrival,
        safetyLevel,
        reason,
        deadlineMinutes: hardPalaceArrivalDeadline,
        targetDeadlineMinutes: preferredPalaceArrival,
        startMinutes,
        breakfastStart,
        breakfastEnd,
        prepStart,
        departurePrepDuration,
        hotelReturnTime: null
      };
    }

    // ↓↓↓ ここに追加 ↓↓↓
    if (
      plan.id === 'bayside-sunpalace' &&
      transitionMode === day2VenueTransitionTypes.RETURN_HOTEL
    ) {
      const hotelToBaysideMinutes = 20;
      const minStayMinutes = 40;
      const hakataToHotelWalkMinutes = 10;

      const returnCandidates = [
        {
          departure: parseTimeToMinutes('09:20'),
          hakataArrival: parseTimeToMinutes('09:50'),
          hotelArrival: parseTimeToMinutes('10:00')
        },
        {
          departure: parseTimeToMinutes('10:20'),
          hakataArrival: parseTimeToMinutes('10:50'),
          hotelArrival: parseTimeToMinutes('11:00')
        },
        {
          departure: parseTimeToMinutes('12:15'),
          hakataArrival: parseTimeToMinutes('12:45'),
          hotelArrival: parseTimeToMinutes('12:55')
        },
        {
          departure: parseTimeToMinutes('13:15'),
          hakataArrival: parseTimeToMinutes('13:45'),
          hotelArrival: parseTimeToMinutes('13:55')
        },
        {
          departure: parseTimeToMinutes('14:15'),
          hakataArrival: parseTimeToMinutes('14:45'),
          hotelArrival: parseTimeToMinutes('14:55')
        }
      ];

      const baysideArrival = startMinutes + hotelToBaysideMinutes;
      const minStayEnd = baysideArrival + minStayMinutes;

      const chosenReturn = returnCandidates
        .filter(candidate =>
          candidate.departure >= minStayEnd &&
          candidate.hotelArrival <= hotelReturnDeadline
        )
        .sort((a, b) => b.departure - a.departure)[0];

      if (!chosenReturn) {
        return {
          segments: [],
          fits: false,
          transitionMode,
          hotelReturnTime: null,
          reason: '最低40分観光した後、15:00までにホテルへ戻れる便がありません。',
          deadlineMinutes: hotelReturnDeadline,
          targetDeadlineMinutes: preferredPalaceArrival,
          startMinutes,
          breakfastStart,
          breakfastEnd,
          prepStart,
          departurePrepDuration,
          palaceArrival: null,
          safetyLevel: 'unsafe'
        };
      }

      const returnSegments = [
        {
          title: 'ホテル → ベイサイドプレイス博多',
          start: startMinutes,
          end: baysideArrival,
          type: 'move',
          detail: 'ホテルからベイサイドプレイス博多へ移動'
        },
        {
          title: 'ベイサイドプレイス散策',
          start: baysideArrival,
          end: minStayEnd,
          type: 'visit',
          detail: '最低40分の観光時間'
        }
      ];

      if (chosenReturn.departure > minStayEnd) {
        returnSegments.push({
          title: 'ベイサイドプレイス自由時間',
          start: minStayEnd,
          end: chosenReturn.departure,
          type: 'free',
          detail: 'ホテルへ戻る便までベイサイドで過ごします。'
        });
      }

      returnSegments.push(
        {
          title: 'ベイサイドプレイス博多 → 博多駅',
          start: chosenReturn.departure,
          end: chosenReturn.hakataArrival,
          type: 'move',
          detail: '無料送迎バス'
        },
        {
          title: '博多駅 → ホテル',
          start: chosenReturn.hakataArrival,
          end: chosenReturn.hotelArrival,
          type: 'move',
          detail: `徒歩${hakataToHotelWalkMinutes}分`
        }
      );

      return {
        segments: returnSegments,
        fits: true,
        transitionMode,
        hotelReturnTime: chosenReturn.hotelArrival,
        chosenReturn,
        reason: `${formatMinutes(chosenReturn.hotelArrival)}にホテルへ戻れます。`,
        deadlineMinutes: hotelReturnDeadline,
        targetDeadlineMinutes: preferredPalaceArrival,
        startMinutes,
        breakfastStart,
        breakfastEnd,
        prepStart,
        departurePrepDuration,
        palaceArrival: null,
        safetyLevel: 'comfortable'
      };
    }
    // ↑↑↑ ここまで追加 ↑↑↑

    const hotelReturnTime = startMinutes + totalPlanDuration;
    const fits = hotelReturnTime <= hotelReturnDeadline && requiredBreakfastStart >= breakfastEarliestStart;
    const reason = !fits
      ? 'このプランは16:00までにホテルへ戻れないため、ホテル帰還モードでは成立しません。'
      : `朝食は${formatMinutes(breakfastStart)}〜${formatMinutes(breakfastEnd)}で、${formatMinutes(hotelReturnTime)}にホテルへ戻れます。`;

    return {
      segments: arrivalResult,
      fits,
      transitionMode,
      hotelReturnTime,
      reason,
      deadlineMinutes: hotelReturnDeadline,
      targetDeadlineMinutes: preferredPalaceArrival,
      startMinutes,
      breakfastStart,
      breakfastEnd,
      prepStart,
      departurePrepDuration,
      palaceArrival: null,
      safetyLevel: hotelReturnTime <= hotelReturnDeadline ? 'comfortable' : 'unsafe'
    };
  }

  startMinutes = getTourPlanAnchorStartMinutes(dayId, now, state);
  timeline.forEach(step => {
    const start = startMinutes + (step.offset || 0);
    const end = start + step.duration;
    segments.push({
      title: step.label,
      start,
      end,
      type: step.type,
      detail: `${step.label}を行います。`
    });
  });

  const planEnd = segments.length ? segments[segments.length - 1].end : startMinutes;

  if (dayId === 'day3') {
    const deadlineMinutes = DAY3_CONSTRAINTS.domesticTerminalHardArrivalMinutes;
    if (!segments.length) {
      return {
        segments: [], fits: false, startMinutes,
        deadlineMinutes,
        targetDeadlineMinutes: DAY3_CONSTRAINTS.domesticTerminalPreferredArrivalMinutes,
        reason: 'このDay3プランは、空港まで含めた実行可能な旅程データがまだ生成されていません。'
      };
    }
    const fits = planEnd <= deadlineMinutes;
    const marginToDeadline = deadlineMinutes - planEnd;
    const reason = fits
      ? `${formatMinutes(planEnd)}に福岡空港 国内線ターミナル到着予定です。13:40まで${marginToDeadline}分の余裕があります。`
      : `福岡空港 国内線ターミナル到着が${formatMinutes(planEnd)}となり、13:40の必達時刻を超えます。`;
    return {
      segments, fits, reason, deadlineMinutes, startMinutes,
      targetDeadlineMinutes: DAY3_CONSTRAINTS.domesticTerminalPreferredArrivalMinutes,
      airportArrival: planEnd,
      marginToDeadline,
      safetyLevel: fits ? (marginToDeadline >= 30 ? 'comfortable' : 'acceptable') : 'unsafe'
    };
  }

  const fixedEvents = getFixedFutureEvents(dayId).filter(event => parseTimeToMinutes(event.time) > startMinutes);
  const nextFixedEvent = fixedEvents[0];
  const deadlineMinutes = nextFixedEvent ? parseTimeToMinutes(nextFixedEvent.time) : null;
  const fits = deadlineMinutes === null ? true : planEnd <= deadlineMinutes;
  const reason = deadlineMinutes === null
    ? '観光枠に合わせて日程を組みました。'
    : fits
      ? '観光枠に合わせて日程を組みました。'
      : 'このプランを追加すると時間が足りません。';

  return { segments, fits, reason, deadlineMinutes, startMinutes };
}

const originalDaySchedules = {};

function captureOriginalDaySchedules() {
  ['day1', 'day2', 'day3'].forEach(dayId => {
    const section = document.getElementById(dayId);
    if (!section) return;
    const parts = Array.from(section.children).slice(1);
    originalDaySchedules[dayId] = parts.map(node => node.outerHTML).join('');
  });
}

function restoreOriginalDaySchedule(dayId) {
  const section = document.getElementById(dayId);
  if (!section || !originalDaySchedules[dayId]) return;
  const dayHead = section.querySelector('.day-head');
  if (!dayHead) return;
  while (dayHead.nextSibling) {
    dayHead.nextSibling.remove();
  }
  section.insertAdjacentHTML('beforeend', originalDaySchedules[dayId]);
}

function getStopByBodyText(section, needle) {
  return Array.from(section.querySelectorAll('.stop')).find(stop => {
    const body = stop.querySelector('.stop-body');
    return body && body.textContent.trim().includes(needle);
  });
}

function createTourPlanStopElement(segment) {
  const stop = document.createElement('div');
  stop.className = 'stop tour-plan-inserted-stop';
  let tag = 'プラン';
  if (segment.type === 'visit') tag = '観光';
  else if (segment.type === 'move') tag = '移動';
  else if (segment.type === 'prep') tag = '準備';
  else if (segment.type === 'free') tag = '自由時間';
  const timeRange = (typeof segment.start === 'number' && typeof segment.end === 'number' && segment.end > segment.start)
    ? `${formatMinutes(segment.start)}–${formatMinutes(segment.end)}`
    : `${formatMinutes(segment.start)}`;
  const durationMinutes = (typeof segment.start === 'number' && typeof segment.end === 'number') ? segment.end - segment.start : null;
  const durationText = durationMinutes != null ? `⏱ ${durationMinutes}分` : '';
  const notes = [];
  if (segment.detail) notes.push(segment.detail);
  if (segment.modeLabel && segment.modeLabel !== segment.detail) notes.push(segment.modeLabel);
  const noteText = notes.length ? notes.join(' • ') : '';
  const inferredWalk = segment.type === 'move' && /徒歩/.test(`${segment.modeLabel || ''} ${segment.detail || ''} ${segment.title || ''}`);
  const effectiveFareText = segment.fareText || (inferredWalk ? '無料' : '');
  const fareDisplay = effectiveFareText ? `💴 ${effectiveFareText}` : '';
  stop.innerHTML = `
        <div class="stop-time">${timeRange}</div>
        <div class="stop-main">
          <span class="stop-tag">${tag}</span>
          <div class="stop-body">${segment.title}</div>
          ${noteText ? `<div class="stop-note">${noteText}</div>` : ''}
          ${durationText || fareDisplay ? `<div class="stop-meta">${[durationText, fareDisplay].filter(Boolean).join(' • ')}</div>` : ''}
        </div>
      `;
  return stop;
}


function createTourPlanRouteElement(route) {
  // Use the same route-accordion component for island routes and normal routes.
  // Island-specific information is kept in route.legs / route.modeSequence.
  const stop = document.createElement('div');
  stop.className = 'stop highlight tour-plan-inserted-stop';
  const timeRange = route.end && route.end > route.start
    ? `${formatMinutes(route.start)}–${formatMinutes(route.end)}`
    : `${formatMinutes(route.start)}`;
  stop.innerHTML = `
        <div class="stop-time">${timeRange}</div>
        <div class="stop-main">
          <span class="stop-tag">移動</span>
          <div class="stop-body">${route.title}</div>
          <div class="stop-note">${route.summary || route.detail || ''}</div>
          <div class="route-accordion" style="margin-top:10px;">
            <div class="route-accordion-item ${route.recommended ? 'recommended' : ''}">
              <button type="button" class="route-accordion-toggle" onclick="toggleRoute(this)">
                <span class="route-accordion-toggle-main">
                  <span class="route-title-wrapper">
                    ${route.recommended ? `<span class="route-recommended-badge">🏅 おすすめ</span>` : ''}
                    <span class="route-accordion-toggle-title">${route.title}</span>
                    <span class="route-mode-preview">
                      <span class="route-mode-chip ${route.modeType}">${route.modeIcon}</span>
                      ${route.modeSequence || ''}
                    </span>
                  </span>
                  <span class="route-info-pills">
                    <span class="route-pill time"><span class="route-metric-icon" aria-hidden="true">⏱</span><span class="route-metric-value">${route.durationText}</span></span>
                    ${route.distanceText ? `<span class="route-pill distance"><span class="route-metric-icon" aria-hidden="true">↔</span><span class="route-metric-value">${route.distanceText}</span></span>` : ''}
                    ${route.costText ? `<span class="route-pill cost"><span class="route-metric-icon" aria-hidden="true">¥</span><span class="route-metric-value">${route.costText}</span></span>` : ''}
                  </span>
                </span>
                <span class="route-accordion-action">詳細を見る ▾</span>
              </button>
              <div class="route-accordion-body">
                <div class="route-accordion-body-inner">
                  <div class="route-flow">
                    <div class="route-flow-node endpoint">
                      <div class="route-flow-node-time">${formatMinutes(route.start)}</div>
                      <div class="route-flow-icon">${route.originIcon}</div>
                      <div class="route-flow-node-label">${route.originLabel}</div>
                    </div>
                    <div class="route-flow-connector">
                      <div class="route-flow-connector-spacer"></div>
                      <div class="route-flow-connector-line"></div>
                      <div class="route-flow-connector-content">
                        <span class="route-flow-mode-tag ${route.modeType}">${route.modeLabel}</span>
                        <span class="route-flow-sub">${route.durationText}</span>
                        ${route.searchUrl ? `<a href="${route.searchUrl}" target="_blank" class="route-flow-search-link">${route.searchLabel || '🔍 経路を検索'}<span class="arrow">↗</span></a>` : ''}
                      </div>
                    </div>
                    <div class="route-flow-node endpoint">
                      <div class="route-flow-node-time">${route.end && route.end > route.start ? formatMinutes(route.end) : formatMinutes(route.start)}</div>
                      <div class="route-flow-icon">${route.destinationIcon}</div>
                      <div class="route-flow-node-label">${route.destinationLabel}</div>
                    </div>
                  </div>
                  ${route.legs && route.legs.length ? `
                    <div class="route-alternatives">
                      <div class="route-alternatives-head">経路内訳</div>
                      ${route.legs.map(leg => `
                        <div class="route-alternative">
                          <div class="route-alternative-title">
                            <span class="route-alternative-mode ${leg.type === 'prep' ? 'prep' : (leg.modeType || '')}">${leg.modeIcon || ''} ${leg.modeLabel || (leg.type === 'prep' ? '待機' : '移動')}</span>
                            <span class="route-alternative-name">${leg.title}</span>
                          </div>
                          <div class="route-alternative-summary">
                            ${formatMinutes(leg.start)}–${formatMinutes(leg.end)}
                            ${leg.detail ? ` • ${leg.detail}` : ''}
                            ${(leg.fareText || (leg.type === 'move' && leg.modeType === 'walk' ? '無料' : '')) ? ` • 💴 ${leg.fareText || '無料'}` : ''}
                          </div>
                          ${(leg.sourceType || leg.sourceLabel || leg.sourceUrl || leg.searchUrl) ? `
                            <div class="route-leg-source-row">
                              ${leg.sourceType ? `<span class="route-source-badge ${leg.sourceType}">${leg.sourceType === 'official' ? '✓ 確定' : '△ 目安'}</span>` : ''}
                              ${leg.sourceLabel ? `<span class="route-source-label">${leg.sourceLabel}</span>` : ''}
                              ${leg.sourceUrl ? `<a href="${leg.sourceUrl}" target="_blank" rel="noopener" class="route-leg-link" onclick="event.stopPropagation()">根拠 ↗</a>` : ''}
                              ${leg.searchUrl ? `<a href="${leg.searchUrl}" target="_blank" rel="noopener" class="route-leg-link" onclick="event.stopPropagation()">地図 ↗</a>` : ''}
                            </div>
                          ` : ''}
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                  <div class="route-meta-row">
                    <div class="route-meta-box">
                      <div class="route-meta-label">トータル時間</div>
                      <div class="route-meta-val">${route.durationText}</div>
                    </div>
                    <div class="route-meta-box">
                      <div class="route-meta-label">コスト</div>
                      <div class="route-meta-val">${route.costText}</div>
                    </div>
                  </div>
                  ${route.options && route.options.length ? `
                    <div class="route-alternatives">
                      <div class="route-alternatives-head">他の候補</div>
                      ${route.options.map(option => `
                        <div class="route-alternative route-accordion-item${option.recommended ? ' recommended' : ''}">
                          <div class="route-alternative-title">
                            <span class="route-alternative-mode${option.modeType ? ` ${option.modeType}` : ''}">${option.modeLabel}</span>
                            ${option.title ? `<span class="route-alternative-name">${option.title}</span>` : ''}
                            ${option.recommended ? '<span class="route-alternative-badge">🏅 推奨</span>' : ''}
                          </div>
                          <div class="route-alternative-summary">${option.summary || ''}</div>
                          <div class="route-info-pills">
                            <span class="route-pill time"><span class="route-metric-icon" aria-hidden="true">⏱</span><span class="route-metric-value">${option.durationText}</span></span>
                            ${option.distanceText ? `<span class="route-pill distance"><span class="route-metric-icon" aria-hidden="true">↔</span><span class="route-metric-value">${option.distanceText}</span></span>` : ''}
                            <span class="route-pill cost"><span class="route-metric-icon" aria-hidden="true">¥</span><span class="route-metric-value">${option.costText}</span></span>
                          </div>
                          ${option.searchUrl ? `<a href="${option.searchUrl}" target="_blank" class="route-alternative-search-link">${option.searchLabel || '🔍 経路を検索'}<span class="arrow">↗</span></a>` : ''}
                        </div>
                      `).join('')}
                    </div>
                  ` : ''}
                  ${route.procon ? `<div class="route-procon">${route.procon}</div>` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
  return stop;
}

function getIslandGroupedRouteIcon(label) {
  const value = String(label || '');
  if (value.includes('ホテル')) return '🏨';
  if (value.includes('福岡サンパレス') || value.includes('サンパレス')) return '🏛️';
  if (value.includes('福岡空港') || value.includes('国内線ターミナル')) return '✈️';
  if (value.includes('相島')) return '🐈';
  if (value.includes('志賀島')) return '🚲';
  if (value.includes('能古島')) return '🏝️';
  if (value.includes('博多ふ頭') || value.includes('新宮港') || value.includes('港')) return '⚓';
  if (value.includes('駅')) return '🚉';
  return '📍';
}

function getGroupedRouteEndpoints(title) {
  const parts = String(title || '')
    .split(/\s*→\s*/)
    .map(value => value.trim())
    .filter(Boolean);

  if (parts.length < 2) {
    return { origin: '', destination: '' };
  }

  return {
    origin: parts[0],
    destination: parts[parts.length - 1]
  };
}

function getIslandSegmentModeType(segment) {
  const value = [
    segment?.title,
    segment?.detail,
    segment?.modeLabel
  ].filter(Boolean).join(' ');

  if (segment?.type === 'prep' || /待機|乗船準備|乗換待ち|準備/.test(value)) return 'wait';
  if (/徒歩/.test(value)) return 'walk';
  if (/渡船|フェリー|船/.test(value)) return 'ferry';
  if (/バス|マリンクス/.test(value)) return 'bus';
  if (/JR|電車|鉄道|地下鉄|空港線|香椎線|鹿児島本線/.test(value)) return 'train';
  if (/タクシー/.test(value)) return 'taxi';
  return 'move';
}

function getIslandSegmentModeIcon(type) {
  const map = {
    walk: '🚶',
    ferry: '⛴️',
    bus: '🚌',
    train: '🚃',
    taxi: '🚕',
    wait: '⏳',
    move: '↔'
  };
  return map[type] || '↔';
}

function getIslandSegmentModeLabel(segment, type) {
  if (type === 'wait') return '待機・乗換';
  const raw = String(segment?.modeLabel || segment?.detail || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
  const value = `${raw} ${segment?.title || ''} ${segment?.detail || ''}`;

  if (/マリンクス/.test(value)) return 'マリンクス';
  if (/鹿児島本線/.test(value)) return 'JR鹿児島本線';
  if (/香椎線/.test(value)) return 'JR香椎線';
  if (/志賀島島内線|西鉄バス1番/.test(value)) return '西鉄バス1番';
  if (/99番|国際会議場サンパレス前/.test(value)) return '西鉄バス99番等';
  if (/市営渡船/.test(value)) return '福岡市営渡船';
  if (/相島.*渡船|渡船/.test(value) && type === 'ferry') return '相島渡船';
  if (/徒歩/.test(value) && /バス/.test(value)) return '徒歩＋西鉄バス';
  if (raw && raw.length <= 20) return raw;

  const fallback = {
    walk: '徒歩',
    ferry: '渡船',
    bus: '西鉄バス',
    train: 'JR',
    taxi: 'タクシー',
    move: '移動'
  };
  return fallback[type] || '移動';
}

function getIslandMapPlace(label) {
  const value = String(label || '').trim();
  if (!value) return '';

  if (value.includes('ホテル')) {
    return 'BOUNCEE by RIHGA 福岡博多, 福岡県福岡市博多区祇園町5-1';
  }
  if (value.includes('福岡サンパレス') || value.includes('サンパレス')) {
    return '福岡サンパレス';
  }
  if (value.includes('相島')) {
    return '相島 福岡県糟屋郡新宮町';
  }
  if (value.includes('志賀島')) {
    return '志賀島 福岡県福岡市東区';
  }
  if (value.includes('能古島')) {
    return '能古島 福岡県福岡市西区';
  }
  if (value.includes('能古渡船場') || value.includes('姪浜旅客待合所')) {
    return '姪浜旅客待合所 福岡県福岡市西区愛宕浜3-1-1';
  }
  if (value.includes('福岡空港') || value.includes('国内線ターミナル')) {
    return '福岡空港 国内線旅客ターミナル';
  }
  if (value.includes('博多ふ頭')) {
    return '博多ふ頭 第1ターミナル 福岡';
  }
  if (value.includes('新宮港')) {
    return '新宮漁港 相島渡船場';
  }
  if (value.includes('JR博多駅') || value === '博多駅') {
    return '博多駅';
  }
  if (value.includes('JR福工大前駅')) {
    return '福工大前駅';
  }
  if (value.includes('JR西戸崎駅')) {
    return '西戸崎駅';
  }
  if (value.includes('西鉄新宮駅')) {
    return '西鉄新宮駅';
  }
  return value;
}

function buildIslandGoogleMapsUrl(originLabel, destinationLabel, modeType = 'transit') {
  const origin = getIslandMapPlace(originLabel);
  const destination = getIslandMapPlace(destinationLabel);
  if (!origin || !destination) return '';

  const travelMode = modeType === 'walk' ? 'walking' : 'transit';
  return 'https://www.google.com/maps/dir/?api=1'
    + '&origin=' + encodeURIComponent(origin)
    + '&destination=' + encodeURIComponent(destination)
    + '&travelmode=' + travelMode;
}

function getIslandGroupedCostText(legs) {
  let total = 0;
  let foundPaidFare = false;
  let hasMoveLeg = false;
  let allMoveLegsFree = true;

  (legs || []).forEach(segment => {
    if (!segment || segment.type !== 'move') return;
    hasMoveLeg = true;

    const modeType = segment.modeType || getIslandSegmentModeType(segment);
    const text = String(segment.fareText || '').trim();
    const normalized = text.replace(/,/g, '');
    const match = normalized.match(/(\d+)\s*円/);

    if (match) {
      total += Number(match[1]);
      foundPaidFare = true;
      allMoveLegsFree = false;
      return;
    }

    if (modeType === 'walk' || /無料|0\s*円/.test(text)) return;
    if (/通し運賃に含む|運賃に含む/.test(text)) return;

    allMoveLegsFree = false;
  });

  if (foundPaidFare) return `${total.toLocaleString('ja-JP')}円`;
  if (hasMoveLeg && allMoveLegsFree) return '無料';
  return '';
}

function getIslandGroupedCostItems(legs) {
  return (legs || [])
    .filter(leg => leg && leg.type === 'move' && leg.fareText && /\d+\s*円/.test(String(leg.fareText)))
    .map(leg => ({
      icon: leg.modeIcon || getIslandSegmentModeIcon(leg.modeType || 'move'),
      label: leg.modeLabel || '移動',
      fareText: String(leg.fareText)
    }));
}

function buildIslandGroupedRoute(segments, direction) {
  const legs = (segments || []).filter(segment =>
    segment &&
    Number.isFinite(segment.start) &&
    Number.isFinite(segment.end) &&
    segment.end >= segment.start
  );

  const moveLegs = legs.filter(segment => segment.type === 'move');
  if (!moveLegs.length) return null;

  const firstMove = moveLegs[0];
  const lastMove = moveLegs[moveLegs.length - 1];
  const firstEndpoints = getGroupedRouteEndpoints(firstMove.title);
  const lastEndpoints = getGroupedRouteEndpoints(lastMove.title);

  const originLabel = firstEndpoints.origin || firstMove.title || '出発地';
  const destinationLabel = lastEndpoints.destination || lastMove.title || '目的地';
  const start = legs[0].start;
  const end = legs[legs.length - 1].end;
  const durationMinutes = Math.max(0, end - start);
  const directionLabel = direction === 'outbound' ? '往路' : '復路';

  const detailedLegs = legs.map(segment => {
    const modeType = getIslandSegmentModeType(segment);
    const endpoints = getGroupedRouteEndpoints(segment.title);
    return {
      title: segment.title,
      start: segment.start,
      end: segment.end,
      type: segment.type,
      detail: segment.detail || '',
      modeType,
      modeIcon: getIslandSegmentModeIcon(modeType),
      modeLabel: getIslandSegmentModeLabel(segment, modeType),
      fareText: segment.fareText || (segment.type === 'move' && modeType === 'walk' ? '無料' : ''),
      sourceType: segment.sourceType || '',
      sourceLabel: segment.sourceLabel || '',
      sourceUrl: segment.sourceUrl || '',
      searchUrl:
        segment.type === 'move' && endpoints.origin && endpoints.destination
          ? buildIslandGoogleMapsUrl(endpoints.origin, endpoints.destination, modeType)
          : ''
    };
  });

  const modeSteps = [];
  detailedLegs
    .filter(leg => leg.type === 'move')
    .forEach(leg => {
      const key = `${leg.modeType}|${leg.modeLabel}`;
      if (modeSteps[modeSteps.length - 1]?.key === key) return;
      modeSteps.push({
        key,
        type: leg.modeType,
        icon: leg.modeIcon,
        label: leg.modeLabel
      });
    });

  const modeSummary = modeSteps.map(step => step.label).join(' → ');
  const modeSequence = modeSteps.map((step, index) => `
    ${index > 0 ? '<span class="route-mode-arrow">→</span>' : ''}
    <span class="route-mode-chip ${step.type || 'move'}" title="${step.label || '移動'}">${step.icon || '•'}</span>
  `).join('');
  const sourceLegs = detailedLegs.filter(leg => leg.type === 'move' || leg.sourceType);
  const hasEstimated = sourceLegs.some(leg => leg.sourceType === 'estimated');
  const hasOfficial = sourceLegs.some(leg => leg.sourceType === 'official');
  const verificationLabel = hasOfficial
    ? (hasEstimated ? '実ダイヤ＋一部目安' : '実ダイヤ確認済み')
    : (hasEstimated ? '所要時間は目安' : '');

  return {
    isIslandGrouped: true,
    directionLabel,
    title: `${originLabel} → ${destinationLabel}`,
    summary: modeSummary
      ? `${modeSummary}で移動します。細かい乗り継ぎ・待ち時間は下の内訳で確認できます。`
      : '',
    originLabel,
    destinationLabel,
    originIcon: getIslandGroupedRouteIcon(originLabel),
    destinationIcon: getIslandGroupedRouteIcon(destinationLabel),
    start,
    end,
    durationMinutes,
    durationText: `${durationMinutes}分`,
    costText: getIslandGroupedCostText(detailedLegs),
    costItems: getIslandGroupedCostItems(detailedLegs),
    mode: 'mixed',
    modeType: 'mixed',
    modeIcon: '🧭',
    modeLabel: modeSummary || '複合経路',
    modeSequence,
    modeSteps,
    verificationLabel,
    hasEstimated,
    hasOfficial,
    recommended: true,
    options: [],
    searchUrl: buildIslandGoogleMapsUrl(originLabel, destinationLabel, 'transit'),
    searchLabel: '🗺️ Googleマップで経路を見る',
    legs: detailedLegs
  };
}

function buildIslandGroupedScheduleElements(planId, computedSchedule) {
  if (!['aitoshima', 'shika-island', 'nogi-island'].includes(planId)) {
    return null;
  }

  const schedule = (computedSchedule || []).filter(segment => !segment.fixed);
  const visitIndex = schedule.findIndex(segment =>
    segment.type === 'visit' &&
    (
      (planId === 'aitoshima' && String(segment.title || '').includes('相島')) ||
      (planId === 'shika-island' && String(segment.title || '').includes('志賀島')) ||
      (planId === 'nogi-island' && String(segment.title || '').includes('能古島'))
    )
  );

  if (visitIndex < 0) {
    return schedule.map(createTourPlanStopElement);
  }

  const beforeVisit = schedule.slice(0, visitIndex);
  const visit = schedule[visitIndex];
  const afterVisit = schedule.slice(visitIndex + 1);
  const elements = [];

  // 「出発準備」だけは移動とは別の予定として残す。
  const leadingPrep = [];
  while (
    beforeVisit.length &&
    beforeVisit[0].type === 'prep' &&
    /出発準備/.test(String(beforeVisit[0].title || ''))
  ) {
    leadingPrep.push(beforeVisit.shift());
  }

  leadingPrep.forEach(segment => {
    elements.push(createTourPlanStopElement(segment));
  });

  const outboundRoute = buildIslandGroupedRoute(beforeVisit, 'outbound');
  if (outboundRoute) {
    elements.push(createTourPlanRouteElement(outboundRoute));
  } else {
    beforeVisit.forEach(segment => elements.push(createTourPlanStopElement(segment)));
  }

  elements.push(createTourPlanStopElement(visit));

  const returnRoute = buildIslandGroupedRoute(afterVisit, 'return');
  if (returnRoute) {
    elements.push(createTourPlanRouteElement(returnRoute));
  } else {
    afterVisit.forEach(segment => elements.push(createTourPlanStopElement(segment)));
  }

  return elements;
}

function buildTourPlanScheduleElements(dayId, computedSchedule, planId, preview) {
  const islandGroupedElements = buildIslandGroupedScheduleElements(planId, computedSchedule);
  if (islandGroupedElements) {
    return islandGroupedElements;
  }

  const routeDefinitions = getTourPlanRouteDefinition(dayId, planId);
  if (routeDefinitions.length > 0) {
    const elements = [];
    let routeIndex = 0;

    for (let i = 0; i < computedSchedule.length; i += 1) {
      const segment = computedSchedule[i];
      if (segment.fixed) {
        continue;
      }
      if (planId === 'aitoshima' && isAitoshimaAuxiliaryPrepSegment(segment)) {
        continue;
      }
      const nextSegment = computedSchedule[i + 1];

      if (segment.type === 'move') {
        const routeInfo = getTourPlanRouteInfo(dayId, planId, routeIndex++, segment, preview);
        const route = buildTourPlanRouteData(routeInfo, segment);
        if (route) {
          elements.push(createTourPlanRouteElement(route));
        }
        continue;
      }

      elements.push(createTourPlanStopElement(segment));

      if (segment.type === 'visit' && nextSegment && nextSegment.type === 'visit') {
        const routeInfo = getTourPlanRouteInfo(dayId, planId, routeIndex++, segment, preview);
        const route = buildTourPlanRouteData(routeInfo, { start: segment.end, end: nextSegment.start });
        if (route) {
          elements.push(createTourPlanRouteElement(route));
        }
      }
    }

    return elements;
  }

  const filteredSchedule = computedSchedule.filter(item => {
    if (item.fixed) return false;
    if (planId === 'aitoshima' && isAitoshimaAuxiliaryPrepSegment(item)) {
      return false;
    }
    return true;
  });
  return filteredSchedule.map(createTourPlanStopElement);
}

function updateFixedStopTime(section, needle, newTimeText) {
  const stop = getStopByBodyText(section, needle);
  if (!stop) return;
  const timeEl = stop.querySelector('.stop-time');
  if (timeEl) {
    timeEl.textContent = newTimeText;
  }
}

function getTourPlanSectionInsertionAnchor(section, firstStart) {
  if (!section || !Number.isFinite(firstStart)) return null;
  const stops = Array.from(section.querySelectorAll('.stop')).filter(stop => !stop.classList.contains('tour-plan-inserted-stop'));
  for (const stop of stops) {
    const timeEl = stop.querySelector('.stop-time');
    if (!timeEl) continue;
    const match = timeEl.textContent.trim().match(/(\d{1,2}:\d{2})/);
    if (!match) continue;
    const minutes = parseTimeToMinutes(match[1]);
    if (Number.isFinite(minutes) && minutes > firstStart) {
      return stop;
    }
  }
  return null;
}

function parseScheduleRowStartMinutes(row) {
  if (!row) return null;
  if (row.classList.contains('stop')) {
    const timeEl = row.querySelector('.stop-time');
    if (!timeEl) return null;
    const match = timeEl.textContent.trim().match(/(\d{1,2}:\d{2})/);
    return match ? parseTimeToMinutes(match[1]) : null;
  }
  if (row.classList.contains('route-accordion-item')) {
    const timeEl = row.querySelector('.route-flow-node-time');
    if (!timeEl) return null;
    const match = timeEl.textContent.trim().match(/(\d{1,2}:\d{2})/);
    return match ? parseTimeToMinutes(match[1]) : null;
  }
  return null;
}

function moveDay2ShowtimeCard(section) {
  if (!section) return;
  const showtime = section.querySelector(':scope > .showtime-card');
  if (!showtime) return;
  const startMinutes = Number(showtime.dataset.startMinutes ?? parseTimeToMinutes(showtime.dataset.startTime || ''));
  if (!Number.isFinite(startMinutes)) return;
  const rows = Array.from(section.children)
    .filter(child => child !== showtime)
    .map(el => ({ el, minutes: parseScheduleRowStartMinutes(el) }))
    .filter(item => Number.isFinite(item.minutes));
  const anchorItem = rows.find(item => item.minutes > startMinutes);
  if (anchorItem) {
    section.insertBefore(showtime, anchorItem.el);
  } else {
    section.appendChild(showtime);
  }
}

function renderTourPlanScheduleDOM(dayId) {
  const section = document.getElementById(dayId);
  if (!section) return;
  restoreOriginalDaySchedule(dayId);

  const state = getTourPlanState(dayId);
  if (!state.applied || !state.computedSchedule || !Array.isArray(state.computedSchedule)) {
    section.classList.remove('has-tour-plan');
    section.removeAttribute('data-tour-plan-id');
    return;
  }

  let planStops = [];
  const plan = state.planId ? (tourPlanData[dayId] || []).find(item => item.id === state.planId) : null;
  if (plan && plan.mode === 'timetable' && state.preview) {
    const computedFromPreview = buildComputedScheduleFromPreview(dayId, plan, state.preview);
    planStops = buildTourPlanScheduleElements(dayId, computedFromPreview, state.planId, state.preview);
    state.computedSchedule = computedFromPreview;
  } else {
    planStops = buildTourPlanScheduleElements(dayId, state.computedSchedule, state.planId, state.preview);
  }
  if (dayId === 'day2') {
    hideDay2FixedVenueTransitionStops(section, state.preview?.transitionMode || state.venueTransitionMode || day2VenueTransitionTypes.DIRECT_PALACE);
  }
  if (!planStops.length) {
    if (dayId === 'day2') {
      moveDay2ShowtimeCard(section);
    }
    return;
  }
  section.classList.add('has-tour-plan');
  section.dataset.tourPlanId = state.planId || '';
  planStops.forEach((stop, index) => {
    stop.dataset.tourPlanId = state.planId || '';
    stop.dataset.tourPlanPosition = index === 0 ? 'first' : index === planStops.length - 1 ? 'last' : 'middle';
  });
  const firstStart = state.computedSchedule.filter(item => item.fixed === false).reduce((min, item) => Math.min(min, item.start || parseTimeToMinutes(item.time)), Infinity);

  if (dayId === 'day1' || dayId === 'day2') {
    if (dayId === 'day2') {
      const preview = state.preview || null;
      if (preview && preview.breakfastStart != null && preview.breakfastEnd != null && preview.breakfastEnd >= preview.breakfastStart) {
        updateFixedStopTime(section, 'ホテルの朝食', `${formatMinutes(preview.breakfastStart)}–${formatMinutes(preview.breakfastEnd)}`);
      } else {
        const plan = state.planId ? (tourPlanData[dayId] || []).find(item => item.id === state.planId) : null;
        if (plan && plan.id === 'aitoshima' && preview && preview.breakfastStart == null) {
          const breakfastStop = getStopByBodyText(section, 'ホテルの朝食');
          if (breakfastStop) {
            breakfastStop.remove();
          }
        }
      }
    }

    let anchor = null;
    if (dayId === 'day1') {
      const checkinStop = getStopByBodyText(section, 'ホテル到着・チェックイン');
      anchor = checkinStop ? checkinStop.nextElementSibling : null;

      const nightOutStop = Array.from(section.querySelectorAll('.stop')).find(stop => {
        const tag = stop.querySelector('.stop-tag');
        return tag && tag.textContent.trim() === 'Night Out';
      });
      if (nightOutStop) {
        if (nightOutStop === anchor) {
          anchor = null;
        }
        nightOutStop.remove();
      }
    }
    if (!anchor) {
      anchor = getTourPlanSectionInsertionAnchor(section, firstStart);
    }
    if (anchor) {
      planStops.forEach(stop => section.insertBefore(stop, anchor));
    } else {
      section.append(...planStops);
    }
    moveDay2ShowtimeCard(section);
  } else if (dayId === 'day3') {
    const preview = state.preview || null;
    if (preview && Number.isFinite(preview.breakfastStart) && Number.isFinite(preview.breakfastEnd)) {
      updateFixedStopTime(section, 'ホテルの朝食', `${formatMinutes(preview.breakfastStart)}–${formatMinutes(preview.breakfastEnd)}`);
    } else if (Number.isFinite(firstStart) && firstStart < parseTimeToMinutes('10:30')) {
      updateFixedStopTime(section, 'ホテルの朝食', `6:30–${formatMinutes(firstStart)}`);
    }
    if (preview && Number.isFinite(preview.checkoutTime)) {
      updateFixedStopTime(section, 'チェックアウト', `${formatMinutes(preview.checkoutTime)}`);
    } else if (Number.isFinite(firstStart) && firstStart < parseTimeToMinutes('11:00')) {
      updateFixedStopTime(section, 'チェックアウト', `${formatMinutes(firstStart)}`);
    }

    // Day3の観光プランは観光地から空港までの移動を自前で持つため、
    // 元HTMLの固定「ホテル→福岡空港」カードは重複表示しない。
    const fixedAirportTransfer = getStopByBodyText(section, 'ホテルから福岡空港への移動');
    if (fixedAirportTransfer) {
      fixedAirportTransfer.remove();
    }

    const checkoutStop = getStopByBodyText(section, 'チェックアウト');
    const anchor = checkoutStop ? checkoutStop.nextElementSibling : null;
    if (checkoutStop && anchor) {
      planStops.forEach(stop => section.insertBefore(stop, anchor));
    } else if (checkoutStop) {
      section.append(...planStops);
    }
  }
}

function renderTourPlanDay(dayId) {
  renderTourPlanScheduleDOM(dayId);
  renderTourPlanDayState(dayId);
  // Ensure breakfast time is hidden for Day2 aitoshima when preview indicates no breakfast window.
  if (dayId === 'day2') {
    const state = getTourPlanState(dayId);
    const plan = state.planId ? (tourPlanData[dayId] || []).find(item => item.id === state.planId) : null;
    if (plan && plan.id === 'aitoshima' && state.preview && state.preview.breakfastStart == null) {
      const section = document.getElementById(dayId);
      const breakfastStop = getStopByBodyText(section, 'ホテルの朝食');
      if (breakfastStop) {
        breakfastStop.setAttribute('data-hide-breakfast', '1');
        // inject CSS rule once to hide such time elements
        if (!document.getElementById('hide-breakfast-style')) {
          const style = document.createElement('style');
          style.id = 'hide-breakfast-style';
          style.textContent = `#${dayId} .stop[data-hide-breakfast] .stop-time { display: none !important; }`;
          document.head.appendChild(style);
        }
      }
    }
  }
}

function refreshTourPlanDay(dayId) {
  const state = getTourPlanState(dayId);
  const plan = state.planId ? (tourPlanData[dayId] || []).find(item => item.id === state.planId) : null;
  if (plan && state.applied) {
    if (!Array.isArray(state.computedSchedule) || state.computedSchedule.length === 0) {
      state.computedSchedule = getComputedTourPlanSchedule(dayId, plan, state.location, getReferenceDateTime(state));
    }
    if (!state.preview) {
      state.preview = getTourPlanPreview(dayId, plan, state.location, getReferenceDateTime(state));
    }
    if (dayId === 'day2') {
      state.venueTransitionMode = resolveDay2TransitionMode(dayId, plan, state.venueTransitionMode || (state.preview && state.preview.transitionMode) || getDefaultDay2TransitionMode(plan));
      state.preview.transitionMode = state.venueTransitionMode;
    }
    saveTourPlanState();
  }
  renderTourPlanDay(dayId);
}

function renderAllTourPlanDayStates() {
  ['day1', 'day2', 'day3'].forEach(renderTourPlanDay);
}

function getComputedTourPlanSchedule(dayId, plan, location, now = new Date()) {
  if (!plan) return [];
  const preview = getTourPlanPreview(dayId, plan, location, now);
  if (!preview) return [];

  const baseItems = (tourPlanBaseSchedules[dayId] || []).map(item => ({
    ...item,
    start: parseTimeToMinutes(item.time)
  }));
  // Keep transport metadata from preview.segments. Island timetable plans
  // carry fare/mode/source information here; dropping it makes the inserted
  // route card lose cost and transport details.
  let insertedItems = preview.segments.map(segment => ({
    ...segment,
    time: formatMinutes(segment.start),
    title: segment.title,
    detail: segment.detail || `${formatMinutes(segment.start)}〜${formatMinutes(segment.end)}`,
    fixed: false,
    start: segment.start,
    end: segment.end,
    type: segment.type
  }));

  if (plan && plan.id === 'aitoshima') {
    insertedItems = insertedItems.filter(item => !isAitoshimaAuxiliaryPrepSegment(item));
  }

  if (dayId === 'day2' && preview && preview.breakfastEnd != null && preview.startMinutes != null) {
    const prepDuration = preview.departurePrepDuration || 15;
    const prepStart = preview.startMinutes - prepDuration;
    const freeTimeStart = preview.breakfastEnd;
    const freeTimeEnd = prepStart;
    const prepItem = {
      time: formatMinutes(preview.prepStart),
      title: '出発準備',
      detail: `${formatMinutes(preview.prepStart)}〜${formatMinutes(preview.startMinutes)}`,
      fixed: false,
      start: preview.prepStart,
      end: preview.startMinutes,
      type: 'prep'
    };

    if (freeTimeEnd > freeTimeStart) {
      const freeTimeItem = {
        time: formatMinutes(freeTimeStart),
        title: '自由時間',
        detail: `${formatMinutes(freeTimeStart)}〜${formatMinutes(freeTimeEnd)}`,
        fixed: false,
        start: freeTimeStart,
        end: freeTimeEnd,
        type: 'free'
      };
      insertedItems.unshift(freeTimeItem, prepItem);
    } else {
      insertedItems.unshift(prepItem);
    }

    insertedItems = dedupeTourPlanSchedule(insertedItems);

    baseItems[0] = {
      ...baseItems[0],
      start: preview.breakfastStart,
      end: preview.breakfastEnd
    };
  }

  if (dayId === 'day3' && preview) {
    if (Number.isFinite(preview.breakfastStart) && Number.isFinite(preview.breakfastEnd)) {
      baseItems[0] = { ...baseItems[0], start: preview.breakfastStart, end: preview.breakfastEnd };
    }
    if (Number.isFinite(preview.checkoutTime)) {
      baseItems[1] = { ...baseItems[1], start: preview.checkoutTime, end: preview.checkoutTime + 15 };
    }
  }

  let schedule = [];
  if (dayId === 'day2') {
    schedule = [baseItems[0], ...insertedItems, baseItems[2], baseItems[3]];
  } else if (dayId === 'day3') {
    // A Day3 sightseeing plan owns its final airport leg. Keep the 14:10 flight,
    // but remove the obsolete static 13:00 hotel->airport transfer from computation.
    schedule = [baseItems[0], baseItems[1], ...insertedItems, baseItems[3]];
  } else {
    schedule = [baseItems[0], ...insertedItems];
  }

  schedule = schedule.map((item, index) => {
    const normalized = { ...item };
    normalized.start = normalized.start != null ? normalized.start : parseTimeToMinutes(normalized.time);
    return normalized;
  }).sort((a, b) => a.start - b.start);

  schedule = schedule.map((item, index) => {
    const nextItem = schedule[index + 1];
    const normalized = { ...item };
    if (normalized.end == null) {
      normalized.end = nextItem ? parseTimeToMinutes(nextItem.time) : normalized.start + 30;
    }
    return normalized;
  });

  return dedupeTourPlanSchedule(schedule);
}

function dedupeTourPlanSchedule(schedule) {
  const seen = new Set();
  return schedule.filter(item => {
    const key = `${item.start}|${item.end}|${item.title}|${item.type}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function buildComputedScheduleFromPreview(dayId, plan, preview) {
  if (!preview || !Array.isArray(preview.segments)) return [];
  const baseItems = (tourPlanBaseSchedules[dayId] || []).map(item => ({
    ...item,
    start: parseTimeToMinutes(item.time)
  }));
  // Keep transport metadata from preview.segments. Island timetable plans
  // carry fare/mode/source information here; dropping it makes the inserted
  // route card lose cost and transport details.
  let insertedItems = preview.segments.map(segment => ({
    ...segment,
    time: formatMinutes(segment.start),
    title: segment.title,
    detail: segment.detail || `${formatMinutes(segment.start)}〜${formatMinutes(segment.end)}`,
    fixed: false,
    start: segment.start,
    end: segment.end,
    type: segment.type
  }));

  if (plan && plan.id === 'aitoshima') {
    insertedItems = insertedItems.filter(item => !isAitoshimaAuxiliaryPrepSegment(item));
  }

  if (dayId === 'day2' && preview && preview.breakfastEnd != null && preview.startMinutes != null) {
    const prepDuration = preview.departurePrepDuration || 15;
    const prepStart = preview.startMinutes - prepDuration;
    const freeTimeStart = preview.breakfastEnd;
    const freeTimeEnd = prepStart;
    const prepItem = {
      time: formatMinutes(preview.prepStart),
      title: '出発準備',
      detail: `${formatMinutes(preview.prepStart)}〜${formatMinutes(preview.startMinutes)}`,
      fixed: false,
      start: preview.prepStart,
      end: preview.startMinutes,
      type: 'prep'
    };

    if (freeTimeEnd > freeTimeStart) {
      const freeTimeItem = {
        time: formatMinutes(freeTimeStart),
        title: '自由時間',
        detail: `${formatMinutes(freeTimeStart)}〜${formatMinutes(freeTimeEnd)}`,
        fixed: false,
        start: freeTimeStart,
        end: freeTimeEnd,
        type: 'free'
      };
      insertedItems.unshift(freeTimeItem, prepItem);
    } else {
      insertedItems.unshift(prepItem);
    }

    insertedItems = dedupeTourPlanSchedule(insertedItems);

    baseItems[0] = {
      ...baseItems[0],
      start: preview.breakfastStart,
      end: preview.breakfastEnd
    };
  }

  if (dayId === 'day3' && preview) {
    if (Number.isFinite(preview.breakfastStart) && Number.isFinite(preview.breakfastEnd)) {
      baseItems[0] = { ...baseItems[0], start: preview.breakfastStart, end: preview.breakfastEnd };
    }
    if (Number.isFinite(preview.checkoutTime)) {
      baseItems[1] = { ...baseItems[1], start: preview.checkoutTime, end: preview.checkoutTime + 15 };
    }
  }

  let schedule = [];
  if (dayId === 'day2') {
    schedule = [baseItems[0], ...insertedItems, baseItems[2], baseItems[3]];
  } else if (dayId === 'day3') {
    // A Day3 sightseeing plan owns its final airport leg. Keep the 14:10 flight,
    // but remove the obsolete static 13:00 hotel->airport transfer from computation.
    schedule = [baseItems[0], baseItems[1], ...insertedItems, baseItems[3]];
  } else {
    schedule = [baseItems[0], ...insertedItems];
  }

  schedule = schedule.map((item) => {
    const normalized = { ...item };
    normalized.start = normalized.start != null ? normalized.start : parseTimeToMinutes(normalized.time);
    return normalized;
  }).sort((a, b) => a.start - b.start);

  schedule = schedule.map((item, index) => {
    const nextItem = schedule[index + 1];
    const normalized = { ...item };
    if (normalized.end == null) {
      normalized.end = nextItem ? parseTimeToMinutes(nextItem.time) : normalized.start + 30;
    }
    return normalized;
  });

  return dedupeTourPlanSchedule(schedule);
}

function renderTourPlanDayState(dayId) {
  const section = document.getElementById(dayId);
  if (!section) return;
  const existing = section.querySelector('.tour-plan-day-state');
  if (existing) existing.remove();

  const state = getTourPlanState(dayId);
  const heading = section.querySelector('.day-head');
  const card = document.createElement('div');
  card.className = 'tour-plan-day-state';

  if (!state.applied || !state.planId) {
    card.innerHTML = `
          <div class="tour-plan-day-state-head">＋ 観光プランを追加</div>
          <div class="tour-plan-day-state-copy">現在時刻を起点に、未来の旅程だけを再計算して組み込みます。</div>
          <div class="tour-plan-day-state-action-row">
            <button class="tour-plan-select-btn" type="button" onclick="openTourPlanModal('${dayId}')">プランを選ぶ</button>
          </div>
        `;
  } else {
    const plan = (tourPlanData[dayId] || []).find(item => item.id === state.planId);
    const preview = state.preview || getTourPlanPreview(dayId, plan, state.location, new Date());
    const activePlanName = plan ? plan.name : '観光プラン';
    const activePlanImage = plan && plan.image ? plan.image : '';
    card.classList.add('is-applied');
    card.setAttribute('aria-live', 'polite');
    card.innerHTML = `
          <div class="tour-plan-active-layout">
            ${activePlanImage ? `
              <div class="tour-plan-active-media" aria-hidden="true">
                <img src="${activePlanImage}" alt="" loading="lazy" decoding="async">
                <div class="tour-plan-active-media-shade"></div>
              </div>
            ` : `
              <div class="tour-plan-active-media is-placeholder" aria-hidden="true">
                <span>✦</span>
              </div>
            `}

            <div class="tour-plan-active-content">
              <div class="tour-plan-active-status-row">
                <span class="tour-plan-active-status">
                  <span class="tour-plan-active-status-dot"></span>
                  <span>ACTIVE</span>
                </span>
                <span class="tour-plan-active-eyebrow">観光プラン適用中</span>
              </div>

              <div class="tour-plan-active-heading-row">
                <div class="tour-plan-active-heading-copy">
                  <div class="tour-plan-active-label">CURRENT PLAN</div>
                  <div class="tour-plan-active-title">${activePlanName}</div>
                  <div class="tour-plan-active-subtitle">このプランを現在の旅程に反映しています</div>
                </div>
                <div class="tour-plan-active-check" aria-label="適用済み">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5 9.2 17 19 7"></path>
                  </svg>
                </div>
              </div>

              ${preview.ferryCrowdingRisk ? `
                <div class="tour-plan-day-state-warning" role="alert">
                  <div class="tour-plan-warning-title">⚠️ 相島・帰り13:50便は混雑リスクあり</div>
                  <div class="tour-plan-warning-copy">この便に乗れない場合、次の16:00便ではライブに間に合わない可能性が非常に高いです。乗船列・混雑状況を早めに確認してください。</div>
                </div>
              ` : preview.transportCapacityWarning ? `
                <div class="tour-plan-day-state-warning" role="alert">
                  <div class="tour-plan-warning-title">⚠️ 「旅人」満員時のバックアップ便あり</div>
                  <div class="tour-plan-warning-copy">11:20便を第一候補、11:35便をバックアップとして確保しています。どちらでも国内線13:40必達に余裕を残します。</div>
                </div>
              ` : preview.ferryWeatherWarning ? `
                <div class="tour-plan-day-state-warning" role="alert">
                  <div class="tour-plan-warning-title">⚠️ 能古島は渡船運航が成立条件</div>
                  <div class="tour-plan-warning-copy">09:15姪浜発・11:00能古発を使用します。欠航・大幅遅延・強風時はこのプランを中止してください。通常運航なら国内線12:30頃到着、13:40まで70分余裕です。</div>
                </div>
              ` : ''}

              <div class="tour-plan-active-actions">
                <button class="tour-plan-active-change-btn" type="button" onclick="openTourPlanModal('${dayId}')">
                  <span class="tour-plan-active-action-icon" aria-hidden="true">↻</span>
                  <span>プランを変更</span>
                  <span class="tour-plan-active-action-arrow" aria-hidden="true">→</span>
                </button>
                <button class="tour-plan-active-remove-btn" type="button" onclick="removeAppliedTourPlan('${dayId}')" aria-label="観光プランを解除">
                  <span aria-hidden="true">×</span>
                  <span>解除</span>
                </button>
              </div>
            </div>
          </div>
        `;
  }

  if (heading && heading.nextSibling) {
    heading.insertAdjacentElement('afterend', card);
  } else if (section.firstChild) {
    section.insertBefore(card, section.firstChild);
  }
}

function showPlanLocationSelection(dayId, planId) {
  const modal = document.getElementById('tourPlanModal');
  const title = document.getElementById('tourPlanModalTitle');
  const subtitle = document.getElementById('tourPlanModalSubtitle');
  const body = document.getElementById('tourPlanModalBody');
  const plan = (tourPlanData[dayId] || []).find(item => item.id === planId);
  if (!plan) return;

  const state = getTourPlanState(dayId);
  const currentTransitionMode = dayId === 'day2' ? resolveDay2TransitionMode(dayId, plan, state.venueTransitionMode) : null;
  if (dayId === 'day2') {
    state.venueTransitionMode = currentTransitionMode;
  }
  const isRealtimeAvailableNow = isRealtimeModeAvailable(dayId);
  const selectedTimeMode = state.timeMode === 'realtime' && !isRealtimeAvailableNow ? 'custom' : state.timeMode;
  const timeModeIcons = { realtime: '🕒', custom: '🗓️' };
  const locationIcons = { hotel: '🏨', hakata: '🚉', current: '📍', airport: '✈️' };
  const timeOptions = tourPlanTimeModes.map(option => `
        <label class="tour-plan-option tp18-choice tp18-choice--wide">
          <input type="radio" name="tour-time-mode" value="${option.value}" ${selectedTimeMode === option.value ? 'checked' : ''} ${option.value === 'realtime' && !isRealtimeAvailableNow ? 'disabled' : ''}>
          <span class="tp18-choice-icon" aria-hidden="true">${timeModeIcons[option.value] || '🕒'}</span>
          <span class="tour-choice-copy"><b>${option.label}</b><small>${option.detail || ''}</small></span>
        </label>
      `).join('');
  const unavailableHint = !isRealtimeAvailableNow ? '<div class="tour-plan-note tp18-inline-note"><span aria-hidden="true">i</span><p>「現在時刻から計算」は対象日の当日に利用できます。事前確認では日時を指定してください。</p></div>' : '';
  const options = tourPlanLocationOptions.map(option => `
        <label class="tour-plan-option tp18-choice tp18-choice--wide">
          <input type="radio" name="tour-location" value="${option.value}" ${state.location === option.value || (!state.location && option.value === 'hotel') ? 'checked' : ''}>
          <span class="tp18-choice-icon" aria-hidden="true">${locationIcons[option.value] || '📍'}</span>
          <span class="tour-choice-copy"><b>${option.label}</b><small>${option.detail || ''}</small></span>
        </label>
      `).join('');
  const selectedLocation = state.location || 'hotel';
  const currentCustomValue = state.customDateTime ? state.customDateTime.replace(' ', 'T') : '';
  const customInput = buildTourPlanCustomTimeSelector(
    dayId,
    plan,
    selectedLocation,
    currentCustomValue,
    selectedTimeMode === 'custom',
    currentTransitionMode
  ); const transitionInput = dayId === 'day2' ? getDay2TransitionOptionsMarkup(plan, currentTransitionMode) : '';
  title.textContent = '追加条件を選ぶ';
  subtitle.textContent = 'いつ・どこから動くかを選びます。';
  body.innerHTML = `
        <div class="tp18-screen tp18-conditions-screen">
          <div class="tp18-plan-summary">
            <span class="tp18-plan-summary-icon" aria-hidden="true">🧭</span>
            <div><small>追加する観光プラン</small><strong>${plan.name}</strong></div>
          </div>
          <div class="tp18-condition-layout">
            <section class="tour-plan-question-card tp18-condition-block">
              <header class="tp18-condition-head">
                <span class="tp18-step-mark" aria-hidden="true">01</span>
                <div><h3>いつ出発する？</h3><p>旅程計算の基準を選びます</p></div>
              </header>
              <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--two">${timeOptions}</div>
              ${unavailableHint}
              ${customInput}
            </section>
            <section class="tour-plan-question-card tp18-condition-block">
              <header class="tp18-condition-head">
                <span class="tp18-step-mark" aria-hidden="true">02</span>
                <div><h3>どこから出発する？</h3><p>移動を始める場所を選びます</p></div>
              </header>
              <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--locations">${options}</div>
            </section>
            ${transitionInput}
          </div>
          <div class="tour-plan-action-row tp18-action-row">
            <button class="tour-plan-secondary-btn" type="button" onclick="openTourPlanModal('${dayId}')">戻る</button>
            <button class="tour-plan-select-btn" type="button" onclick="renderPlanConfirmation('${dayId}', '${planId}')">この条件で確認する</button>
          </div>
        </div>
      `;
  body.dataset.tourPlanDayId = dayId;
  body.dataset.tourPlanPlanId = planId;
  bindTourPlanOptionSelection();
  showTourPlanModal();
}

function renderPlanConfirmation(dayId, planId, location) {
  const modal = document.getElementById('tourPlanModal');
  const title = document.getElementById('tourPlanModalTitle');
  const subtitle = document.getElementById('tourPlanModalSubtitle');
  const body = document.getElementById('tourPlanModalBody');
  const plan = (tourPlanData[dayId] || []).find(item => item.id === planId);
  if (!plan) return;

  const state = getTourPlanState(dayId);
  const selectedLocation = location || document.querySelector('input[name="tour-location"]:checked')?.value || state.location || 'hotel';
  const selectedTimeMode = document.querySelector('input[name="tour-time-mode"]:checked')?.value || state.timeMode || 'realtime';
  const customValue = document.getElementById('tour-custom-datetime')?.value;
  const selectedTransitionMode = dayId === 'day2'
    ? document.querySelector('input[name="tour-venue-transition"]:checked')?.value || state.venueTransitionMode || getDefaultDay2TransitionMode(plan)
    : null;
  state.location = selectedLocation;
  state.timeMode = selectedTimeMode;
  state.customDateTime = selectedTimeMode === 'custom' && customValue ? customValue : '';
  if (dayId === 'day2') {
    state.venueTransitionMode = resolveDay2TransitionMode(dayId, plan, selectedTransitionMode);
  }

  const validation = validateTourPlanSelection(dayId, selectedTimeMode, state.customDateTime, selectedLocation);
  if (!validation.valid) {
    title.textContent = '条件に不整合があります';
    subtitle.textContent = '選択した基準時刻または現在地がこの旅程では利用できません。';
    body.innerHTML = `
          <div class="tour-plan-recommend-card featured">
            <div class="tour-plan-recommend-head">⚠️ 入力エラー</div>
            <div class="tour-plan-recommend-copy">${validation.errors.join('<br>')}</div>
          </div>
          <div class="tour-plan-action-row">
            <button class="tour-plan-secondary-btn" type="button" onclick="showPlanLocationSelection('${dayId}', '${planId}')">条件を再設定</button>
          </div>
        `;
    showTourPlanModal();
    return;
  }

  const referenceDate = validation.referenceDate;
  const preview = getTourPlanPreview(dayId, plan, selectedLocation, referenceDate);
  if (!preview || !preview.fits) {
    title.textContent = 'この開始時刻では追加できません';
    subtitle.textContent = 'このプランに対して利用可能な開始時刻候補がありません。';
    body.innerHTML = `
          <div class="tour-plan-recommend-card featured">
            <div class="tour-plan-recommend-head">⚠️ 追加不可</div>
            <div class="tour-plan-recommend-title">${plan.name}</div>
            <div class="tour-plan-recommend-copy">現在の条件では、このプランを確実に実行できません。別の開始時刻を選択してください。</div>
          </div>
          <div class="tour-plan-action-row">
            <button class="tour-plan-secondary-btn" type="button" onclick="showPlanLocationSelection('${dayId}', '${planId}')">条件を再設定</button>
          </div>
        `;
    showTourPlanModal();
    return;
  }

  const warning = preview.ferryCrowdingRisk ? `
    <div class="tour-plan-recommend-warning" role="alert">
      <div class="tour-plan-warning-title">⚠️ 相島・帰り13:50便は混雑リスクあり</div>
      <div class="tour-plan-warning-copy">この便に乗れない場合、次の16:00便ではライブに間に合わない可能性が非常に高いです。乗船列・混雑状況を早めに確認してください。</div>
    </div>
  ` : preview.transportCapacityWarning ? `
    <div class="tour-plan-recommend-warning" role="alert">
      <div class="tour-plan-warning-title">⚠️ 「旅人」は満員時に乗車できない場合があります</div>
      <div class="tour-plan-warning-copy">帰路は11:20便を第一候補、11:35便をバックアップに設定しています。バックアップ便でも国内線ターミナル13:40必達に十分な余裕を残します。</div>
    </div>
  ` : preview.ferryWeatherWarning ? `
    <div class="tour-plan-recommend-warning" role="alert">
      <div class="tour-plan-warning-title">⚠️ 能古島は渡船の通常運航が必須です</div>
      <div class="tour-plan-warning-copy">09:15姪浜発→09:25能古着、11:00能古発→11:10姪浜着を使用します。欠航・大幅遅延・強風時は中止してください。帰りは接続の短い11:15バスを使わず、11:36バス→12:00地下鉄で13:40必達を守ります。</div>
    </div>
  ` : '';

  title.textContent = 'このプランを旅程に追加しますか？';
  subtitle.textContent = `${selectedTimeMode === 'custom' ? '指定日時' : '実際の現在時刻'}を基準に、${getLocationLabel(selectedLocation)}から未来の旅程を再計算します。`;
  body.innerHTML = `
        <div class="tour-plan-recommend-card featured tour-plan-confirm-compact">
          <div class="tour-plan-recommend-head">追加内容</div>
          <div class="tour-plan-recommend-title">${plan.name}</div>
          <div class="tour-plan-insert-preview">
            <span>追加される時間</span>
            <b>${preview.segments?.length ? `${formatMinutes(preview.segments[0].start)}〜${formatMinutes(preview.segments[preview.segments.length - 1].end)}` : '旅程内に追加'}</b>
            <small>${getLocationLabel(selectedLocation)}から開始</small>
          </div>
          <div class="tour-plan-recommend-copy">${preview.reason}</div>
          ${warning}
        </div>
        <div class="tour-plan-action-row">
          <button class="tour-plan-select-btn" type="button" onclick="applyTourPlanToSchedule('${dayId}', '${planId}', '${selectedLocation}')">旅程に追加</button>
          <button class="tour-plan-secondary-btn" type="button" onclick="showPlanLocationSelection('${dayId}', '${planId}')">戻る</button>
        </div>
      `;
  showTourPlanModal();
}

function applyTourPlanToSchedule(dayId, planId, location) {
  const plan = (tourPlanData[dayId] || []).find(item => item.id === planId);
  if (!plan) return;

  const previewState = getTourPlanState(dayId);
  const preview = getTourPlanPreview(dayId, plan, location, getReferenceDateTime(previewState));
  if (!preview.fits) {
    const modal = document.getElementById('tourPlanModal');
    const title = document.getElementById('tourPlanModalTitle');
    const subtitle = document.getElementById('tourPlanModalSubtitle');
    const body = document.getElementById('tourPlanModalBody');
    title.textContent = '追加できません';
    subtitle.textContent = '時間に余裕がありません。';
    body.innerHTML = `
          <div class="tour-plan-recommend-card featured">
            <div class="tour-plan-recommend-head">⚠️ 追加不可</div>
            <div class="tour-plan-recommend-title">${plan.name}</div>
            <div class="tour-plan-recommend-copy">このプランを追加すると、${dayId === 'day2' ? 'ライブ' : '飛行機'}に間に合いません。</div>
          </div>
          <div class="tour-plan-action-row">
            <button class="tour-plan-secondary-btn" type="button" onclick="openTourPlanModal('${dayId}')">戻る</button>
          </div>
        `;
    modal.style.display = 'flex';
    return;
  }

  const planState = getTourPlanState(dayId);
  planState.planId = planId;
  planState.location = location;
  planState.applied = true;
  if (dayId === 'day2') {
    planState.venueTransitionMode = resolveDay2TransitionMode(dayId, plan, planState.venueTransitionMode || getDefaultDay2TransitionMode(plan));
  }
  planState.preview = preview;
  // For timetable mode, use the confirmed preview to build computedSchedule
  if ((plan.mode === 'timetable' || dayId === 'day3') && preview && Array.isArray(preview.segments)) {
    planState.computedSchedule = buildComputedScheduleFromPreview(dayId, plan, preview);
  } else {
    planState.computedSchedule = getComputedTourPlanSchedule(dayId, plan, location, getReferenceDateTime(previewState));
  }

  // If this is Day2 aitoshima and breakfast is unavailable, remove the static breakfast time
  // from the original captured DOM so future restores don't re-show the default time.
  if (plan && plan.id === 'aitoshima' && dayId === 'day2' && preview && preview.breakfastStart == null) {
    const section = document.getElementById(dayId);
    const breakfastStop = getStopByBodyText(section, 'ホテルの朝食');
    if (breakfastStop) {
      const timeEl = breakfastStop.querySelector('.stop-time');
      if (timeEl) timeEl.remove();
      // update captured original html for this day
      const parts = Array.from(section.children).slice(1);
      originalDaySchedules[dayId] = parts.map(node => node.outerHTML).join('');
    }
  }
  planState.timeMode = planState.timeMode || 'realtime';
  saveTourPlanState();
  refreshTourPlanDay(dayId);
  closeTourPlanModal();
  requestAnimationFrame(() => {
    const section = document.getElementById(dayId);
    const inserted = section?.querySelector('.tour-plan-inserted-stop');
    if (!inserted) return;
    inserted.classList.add('tour-plan-just-added');
    inserted.scrollIntoView({behavior:'smooth', block:'center'});
    window.setTimeout(() => inserted.classList.remove('tour-plan-just-added'), 3200);
  });
}

function removeAppliedTourPlan(dayId) {
  const state = getTourPlanState(dayId);
  state.planId = null;
  state.location = null;
  state.applied = false;
  // A removed plan must not constrain the next plan with an old candidate time.
  state.timeMode = 'realtime';
  state.customDateTime = '';
  delete state.preview;
  delete state.computedSchedule;
  saveTourPlanState();
  renderTourPlanDay(dayId);
}

function getTourPlanTarget(dayId) {
  const targetMap = {
    day1: { year: 2026, month: 8, day: 5, hour: 16, minute: 0 },
    day2: { year: 2026, month: 8, day: 6, hour: 15, minute: 30 },
    day3: { year: 2026, month: 8, day: 7, hour: 14, minute: 10 }
  };
  const target = targetMap[dayId];
  if (!target) return null;
  return new Date(target.year, target.month, target.day, target.hour, target.minute, 0);
}

function renderStars(value, max = 5) {
  const full = '★'.repeat(value);
  const empty = '☆'.repeat(max - value);
  return `<span class="tour-plan-stars">${full}${empty}</span>`;
}

function getPlanProfile(plan, dayId) {
  const profileMap = {
    'kushida-canal': { preference: ['history', 'city'], weatherSensitive: false, transport: 'normal', routeSummary: 'ホテル → 櫛田神社 → キャナルシティ', travelMinutes: 20, targetLabel: '16:00以降' },
    'tenjin-bay': { preference: ['city', 'nature'], weatherSensitive: true, transport: 'normal', routeSummary: 'ホテル → 天神 → 長浜・博多湾', travelMinutes: 45, targetLabel: '夕方まで' },
    'bayside-sunpalace': { preference: ['city', 'view'], weatherSensitive: true, transport: 'normal', routeSummary: 'ホテル → ベイサイドプレイス → サンパレス', travelMinutes: 30, targetLabel: '15:30頃' },
    'seaside-mochi': { preference: ['sea', 'view', 'nature'], weatherSensitive: true, transport: 'normal', routeSummary: 'ホテル → ももち海浜公園 → 福岡タワー → サンパレス', travelMinutes: 70, targetLabel: '15:30頃' },
    'shika-island': { preference: ['nature', 'sea'], weatherSensitive: true, transport: 'ferry', routeSummary: 'ホテル → 志賀島 → 博多 → サンパレス', travelMinutes: 120, targetLabel: '15:30頃' },
    'aitoshima': { preference: ['animal', 'sea'], weatherSensitive: true, transport: 'ferry', routeSummary: 'ホテル → 相島 → 博多 → サンパレス', travelMinutes: 140, targetLabel: '15:30頃' },
    'dazaifu': { preference: ['history'], weatherSensitive: false, transport: 'normal', routeSummary: 'ホテル → 太宰府天満宮 → サンパレス', travelMinutes: 95, targetLabel: '15:30頃' },
    'ohori': { preference: ['nature', 'city'], weatherSensitive: false, transport: 'normal', routeSummary: 'ホテル → 大濠公園 → 空港', travelMinutes: 40, targetLabel: '国内線13:40必達' },
    'dazaifu-return': { preference: ['history'], weatherSensitive: false, transport: 'normal', routeSummary: 'ホテル → 太宰府天満宮 → 空港', travelMinutes: 95, targetLabel: '国内線13:40必達' },
    'nogi-island': { preference: ['nature', 'sea'], weatherSensitive: true, transport: 'ferry', routeSummary: 'ホテル → 姪浜 → 能古島 → 姪浜 → 福岡空港', travelMinutes: 300, targetLabel: '国内線13:40必達' }
  };
  return profileMap[plan.id] || { preference: [], weatherSensitive: false, transport: 'normal', routeSummary: 'ホテル → 観光地 → 次の目的地', travelMinutes: 40, targetLabel: '到着目安' };
}

function getWeatherSummary() {
  return fetch('https://api.open-meteo.com/v1/forecast?latitude=33.5904&longitude=130.4017&current=weather_code&timezone=Asia/Tokyo').then(async response => {
    if (!response.ok) throw new Error('weather unavailable');
    const data = await response.json();
    const code = data?.current?.weather_code;
    const map = {
      0: '☀️ 晴れ',
      1: '☀️ 晴れ',
      2: '☁️ くもり',
      3: '☁️ くもり',
      45: '🌧️ 雨',
      48: '🌧️ 雨',
      51: '🌧️ 雨',
      53: '🌧️ 雨',
      55: '🌧️ 雨',
      61: '🌧️ 雨',
      63: '🌧️ 雨',
      65: '🌧️ 雨',
      95: '🌧️ 雨'
    };
    const label = map[code] || '☁️ くもり';
    return { label, isRain: label.includes('雨') };
  }).catch(() => ({ label: '☁️ 天気情報なし', isRain: false, unavailable: true }));
}

function toStatusLabel(code) {
  if (code === 'good') return { label: '🟢 実行可能', tone: 'good' };
  if (code === 'warn') return { label: '🟡 注意', tone: 'warn' };
  if (code === 'danger') return { label: '🔴 非推奨', tone: 'danger' };
  return { label: '⛔ 実行不可', tone: 'danger' };
}

function getTourPlanStatus(dayId, plan, now, weatherData) {
  if (dayId === 'day3' && plan?.implementationReady === false) {
    return toStatusLabel('unavailable');
  }
  const targetTime = getTourPlanTarget(dayId);
  const profile = getPlanProfile(plan, dayId);
  if (!targetTime) return toStatusLabel('good');

  const hoursLeft = (targetTime - now) / 3600000;
  const weatherPenalty = profile.weatherSensitive && weatherData?.isRain ? 1 : 0;
  const baseRisk = plan.risk + weatherPenalty;

  if (dayId === 'day2') {
    if (hoursLeft < 0) return toStatusLabel('danger');
    if (hoursLeft > 4) return baseRisk <= 2 ? toStatusLabel('good') : toStatusLabel('warn');
    if (hoursLeft > 2) return baseRisk <= 3 ? toStatusLabel('warn') : toStatusLabel('danger');
    return toStatusLabel('danger');
  }

  if (dayId === 'day3') {
    if (hoursLeft < 0) return toStatusLabel('danger');
    if (hoursLeft > 3) return baseRisk <= 2 ? toStatusLabel('good') : toStatusLabel('warn');
    if (hoursLeft > 1) return baseRisk <= 3 ? toStatusLabel('warn') : toStatusLabel('danger');
    return toStatusLabel('danger');
  }

  if (hoursLeft > 6) return baseRisk <= 1 ? toStatusLabel('good') : toStatusLabel('warn');
  if (hoursLeft > 2) return baseRisk <= 2 ? toStatusLabel('warn') : toStatusLabel('danger');
  return toStatusLabel('danger');
}

function scorePlan(dayId, plan, answers, now, weatherData) {
  const profile = getPlanProfile(plan, dayId);
  const status = getTourPlanStatus(dayId, plan, now, weatherData);
  const pref = answers.preference || 'city';
  const energy = answers.energy || 'normal';
  const riskTolerance = answers.risk || 'balance';

  let score = 0;
  const wantedTagMap = {
    sea: ['sea', 'view'],
    nature: ['nature'],
    animal: ['animal'],
    history: ['history'],
    event: ['city', 'view']
  };
  const matchedTags = wantedTagMap[pref] || [];
  score += profile.preference.filter(tag => matchedTags.includes(tag)).length * 5;

  if (energy === 'high') {
    score += plan.fatigue <= 3 ? 2 : 0;
  } else if (energy === 'low') {
    score += plan.fatigue <= 2 ? 3 : 1;
  } else {
    score += plan.fatigue <= 3 ? 2 : 0;
  }

  if (riskTolerance === 'safe') {
    score += plan.risk <= 2 ? 4 : -2;
  } else if (riskTolerance === 'balance') {
    score += plan.risk <= 3 ? 3 : -1;
  } else {
    score += plan.risk <= 4 ? 2 : 0;
  }

  score += plan.margin * 2;
  score += plan.safety * 2;
  score -= profile.weatherSensitive && weatherData?.isRain ? 4 : 0;

  if (dayId === 'day2') {
    if (status.label.includes('🟢')) score += 6;
    else if (status.label.includes('🟡')) score += 2;
    else score -= 8;
  }

  if (dayId === 'day3') {
    if (status.label.includes('🟢')) score += 6;
    else if (status.label.includes('🟡')) score += 2;
    else score -= 8;
  }

  if (dayId === 'day2' && pref === 'event') score += 3;
  if (dayId === 'day3' && pref === 'event') score += 3;

  return { score, status };
}

function buildRecommendation(dayId, answers, now, weatherData) {
  const plans = tourPlanData[dayId] || [];
  const scored = plans.map(plan => ({ plan, ...scorePlan(dayId, plan, answers, now, weatherData) }));
  scored.sort((a, b) => b.score - a.score);

  const recommended = scored.find(item => !['🔴 非推奨', '⛔ 実行不可'].includes(item.status.label)) || scored[0];
  const others = scored.filter(item => item.plan.id !== recommended.plan.id).slice(0, 3);
  return { recommended, others };
}

function buildRecommendationReason(plan, dayId, answers, status, weatherData) {
  const profile = getPlanProfile(plan, dayId);
  const preferenceText = {
    sea: '海や景色を楽しみたい',
    nature: '自然を楽しみたい',
    animal: '動物や猫を見たい',
    history: '歴史・観光地を巡りたい',
    event: 'ライブや飛行機を最優先したい'
  };
  const weatherLine = weatherData?.unavailable ? '天候情報はまだ取得できていません。' : `${weatherData.label}です。`;
  const timeLine = dayId === 'day2' ? 'ライブまで十分な余裕があるかを見ています。' : '飛行機まで十分な余裕があるかを見ています。';
  return `${preferenceText[answers.preference || 'city']}という条件に合っており、${weatherLine} ${timeLine} ${plan.name}をおすすめします。`;
}

function getExecutionSteps(dayId, plan) {
  if (dayId === 'day2') {
    if (plan.id === 'seaside-mochi') {
      return [
        { title: '① ホテルを出発', detail: 'BOUNCEE by RIHGA 福岡博多を出発し、博多駅・博多バスターミナルへ移動します。' },
        { title: '② 博多バスターミナルへ徒歩移動', detail: 'ホテルから博多駅博多口、博多バスターミナルまで徒歩で進みます。' },
        { title: '③ 306番バスに乗車', detail: '博多BT 1F 6番のりばから福岡タワー南口へ向かう306番バスに乗車します。' },
        { title: '④ 徒歩でシーサイドももち海浜公園へ', detail: '福岡タワー南口から徒歩でシーサイドももち海浜公園へ向かいます。' },
        { title: '⑤ シーサイドももち海浜公園観光', detail: '観光60分。海辺の散策時間を確保します。' },
        { title: '⑥ 徒歩で福岡タワーへ', detail: 'シーサイドももち海浜公園から福岡タワーへ徒歩で戻ります。' },
        { title: '⑦ 福岡タワー観光', detail: '観光40分。展望や周辺散策を楽しみます。' },
        { title: '⑧ 302番バスに乗車', detail: '福岡タワー南口から302番バスで那の津口へ移動します。' },
        { title: '⑨ 徒歩で福岡サンパレスへ', detail: '那の津口から徒歩で福岡サンパレスへ向かいます。' },
        { title: '⑩ 福岡サンパレス到着', detail: '15:30頃までに戻ることを目標にします。' },
        { title: '⑪ 16:30 ライブ', detail: '開演に向けて落ち着いて行動します。' }
      ];
    }
    if (plan.id === 'bayside-sunpalace') {
      return [
        { title: '① ホテルを出る', detail: '朝からゆっくり出発します。' },
        { title: '② ベイサイドプレイス散策', detail: '移動：約20分' },
        { title: '③ サンパレス周辺へ戻る', detail: '余裕を持って会場に向かいます。' },
        { title: '④ 15:30頃 サンパレス到着', detail: '安全ラインを確保します。' },
        { title: '⑤ 16:30 ライブ', detail: '開演まで落ち着いて待機します。' }
      ];
    }
    return [
      { title: '① ホテルを出る', detail: '朝から出発して、時間に余裕を持ちます。' },
      { title: '② 目的地へ移動', detail: '移動時間を確認しながら進みます。' },
      { title: '③ サンパレスへ戻る', detail: '15:30頃までの到着を目標にします。' },
      { title: '④ 16:30 ライブ', detail: '開演に間に合うように動きます。' }
    ];
  }

  if (dayId === 'day3') {
    if (plan.id === 'ohori') {
      return [
        { title: '① ホテルを出る', detail: 'チェックアウト後、空港に向かう前に大濠公園へ寄ります。' },
        { title: '② 大濠公園散策', detail: 'ゆったり散策します。' },
        { title: '③ 福岡空港へ移動', detail: '移動：約40分' },
        { title: '④ 13:30頃 空港到着', detail: 'フライト前に余裕を持って到着します。' },
        { title: '⑤ 14:10 フライト', detail: '出発時刻に向けて移動します。' }
      ];
    }
    if (plan.id === 'dazaifu-return') {
      return [
        { title: '① 08:00〜08:30 ホテル出発', detail: '博多バスターミナル11番のりばへ徒歩で向かいます。' },
        { title: '② 「旅人」で太宰府へ', detail: '開始時刻に応じて平日ダイヤの接続可能な便を選びます。' },
        { title: '③ 太宰府天満宮参拝・参道散策', detail: '最低60分を確保します。' },
        { title: '④ 11:20 太宰府発', detail: '第一候補。「旅人」で福岡空港 国際線ターミナルへ直行します。満員時は11:35便を使用します。' },
        { title: '⑤ 11:45 国際線到着', detail: '無料連絡バスへ乗り換えます。バックアップ便なら12:00着です。' },
        { title: '⑥ 12:03頃 国内線到着', detail: '第一候補なら13:40必達まで約97分、バックアップ便でも約82分の安全余裕を確保します。' },
        { title: '⑦ 14:10 フライト', detail: '保安検査などを済ませて搭乗します。' }
      ];
    }
    if (plan.id === 'nogi-island') {
      return [
        { title: '① 06:30 朝食', detail: 'ホテル公式の朝食開始時刻から45分確保します。' },
        { title: '② 07:30 ホテル出発', detail: '祇園駅→姪浜駅→能古渡船場へ移動します。' },
        { title: '③ 09:15 市営渡船', detail: '姪浜→能古島、09:25着。' },
        { title: '④ 能古島散策 80分', detail: '港周辺のみ。アイランドパークへは行きません。' },
        { title: '⑤ 11:00 能古島発', detail: '11:10姪浜着。帰路は接続の短い便を避けます。' },
        { title: '⑥ 11:36 バス → 12:00 地下鉄', detail: '11:50姪浜駅北口、12:25福岡空港駅着。' },
        { title: '⑦ 12:30頃 国内線ターミナル', detail: '13:40必達まで約70分の安全余裕。' },
        { title: '⑧ 14:10 フライト', detail: '保安検査などに余裕を確保します。' }
      ];
    }
    return [
      { title: '① ホテルを出る', detail: 'チェックアウトと荷物整理を済ませます。' },
      { title: '② 目的地へ移動', detail: '時間に余裕を持って進みます。' },
      { title: '③ 福岡空港へ移動', detail: '移動時間を確認しながら向かいます。' },
      { title: '④ 14:10 フライト', detail: '出発に間に合うように進みます。' }
    ];
  }

  return [
    { title: '① ホテルを出る', detail: 'ゆっくり出発して、観光に入ります。' },
    { title: '② 観光地へ移動', detail: '移動時間を確認しながら進みます。' },
    { title: '③ 夕方までにホテルへ戻る', detail: '疲労を抑えながら行動します。' }
  ];
}

function getTourPlanRecommendationState() {
  if (!window.__tourPlanRecommendationState) {
    window.__tourPlanRecommendationState = {
      isLoading: false,
      progressState: {
        current: 0,
        complete: false,
        rafId: 0,
        startTime: 0,
        prefersReducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
      }
    };
  }
  return window.__tourPlanRecommendationState;
}

function getTourPlanLoadingOverlay() {
  return document.getElementById('tourPlanLoadingOverlay');
}

function updateTourPlanLoadingUI(progress) {
  const overlay = getTourPlanLoadingOverlay();
  if (!overlay) return;
  const bar = overlay.querySelector('.tour-plan-loading-progress-bar');
  const label = overlay.querySelector('.tour-plan-loading-progress-label');
  const progressbar = overlay.querySelector('[role="progressbar"]');
  if (bar) bar.style.width = `${progress}%`;
  if (label) label.textContent = `${Math.round(progress)}%`;
  if (progressbar) progressbar.setAttribute('aria-valuenow', String(Math.round(progress)));
}

function calculateTourPlanLoadingTarget(elapsed) {
  if (elapsed < 200) {
    return 8 + 12 * (1 - Math.pow(1 - elapsed / 200, 2));
  }
  if (elapsed < 700) {
    return 20 + 35 * (1 - Math.pow(1 - (elapsed - 200) / 500, 2));
  }
  if (elapsed < 1500) {
    return 55 + 25 * (1 - Math.pow(1 - (elapsed - 700) / 800, 2));
  }
  if (elapsed < 3000) {
    return 80 + 10 * (1 - Math.pow(1 - (elapsed - 1500) / 1500, 2));
  }
  return 90;
}

function runTourPlanLoadingProgress(timestamp) {
  const state = getTourPlanRecommendationState().progressState;
  if (!state.startTime) state.startTime = timestamp;
  if (state.complete) {
    state.current = Math.min(100, state.current + Math.max(2, (100 - state.current) * 0.18));
  } else {
    const target = calculateTourPlanLoadingTarget(timestamp - state.startTime);
    state.current = Math.max(state.current, target);
  }
  updateTourPlanLoadingUI(state.current);
  if (state.current >= 100) {
    state.rafId = 0;
    return;
  }
  state.rafId = requestAnimationFrame(runTourPlanLoadingProgress);
}

function startTourPlanLoadingProgress() {
  const state = getTourPlanRecommendationState().progressState;
  if (state.rafId) return;
  state.current = 0;
  state.complete = false;
  state.startTime = 0;
  updateTourPlanLoadingUI(0);
  if (state.prefersReducedMotion) {
    state.rafId = window.setInterval(() => {
      if (state.complete) {
        state.current = Math.min(100, state.current + 12);
      } else if (state.current < 20) {
        state.current += 12;
      } else if (state.current < 55) {
        state.current += 8;
      } else if (state.current < 80) {
        state.current += 5;
      } else if (state.current < 90) {
        state.current += 2;
      }
      updateTourPlanLoadingUI(state.current);
      if (state.current >= 100) {
        clearInterval(state.rafId);
        state.rafId = 0;
      }
    }, 120);
  } else {
    state.rafId = requestAnimationFrame(runTourPlanLoadingProgress);
  }
}

function stopTourPlanLoadingProgress() {
  const state = getTourPlanRecommendationState().progressState;
  if (state.rafId) {
    if (state.prefersReducedMotion) {
      clearInterval(state.rafId);
    } else {
      cancelAnimationFrame(state.rafId);
    }
  }
  state.rafId = 0;
  state.startTime = 0;
  state.complete = false;
}

function setTourPlanRecommendationLoading(enabled) {
  const state = getTourPlanRecommendationState();
  const overlay = getTourPlanLoadingOverlay();
  const modal = document.getElementById('tourPlanModal');
  const container = modal?.querySelector('.tour-plan-modal-container');
  if (!overlay || !modal) return;
  if (enabled) {
    if (state.isLoading) return;
    state.isLoading = true;
    overlay.classList.add('visible');
    container?.classList.add('tour-plan-is-loading');
    overlay.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-busy', 'true');
    modal.querySelectorAll('.tour-plan-select-btn').forEach(button => {
      button.dataset.savedDisabled = button.disabled ? 'true' : 'false';
      button.disabled = true;
    });
    startTourPlanLoadingProgress();
    return;
  }

  overlay.setAttribute('aria-busy', 'false');
  overlay.setAttribute('aria-hidden', 'true');
  updateTourPlanLoadingUI(100);
  stopTourPlanLoadingProgress();
  overlay.classList.add('leaving');
  window.setTimeout(() => {
    overlay.classList.remove('visible', 'leaving');
    container?.classList.remove('tour-plan-is-loading');
  }, 180);
  modal.querySelectorAll('.tour-plan-select-btn').forEach(button => {
    button.disabled = button.dataset.savedDisabled === 'true';
    button.removeAttribute('data-saved-disabled');
  });
  state.isLoading = false;
}

async function renderTourPlanRecommendation(dayId) {
  const state = getTourPlanRecommendationState();
  if (state.isLoading) return;
  const modal = document.getElementById('tourPlanModal');
  const title = document.getElementById('tourPlanModalTitle');
  const subtitle = document.getElementById('tourPlanModalSubtitle');
  const body = document.getElementById('tourPlanModalBody');
  if (!modal || !title || !subtitle || !body) return;

  try {
    setTourPlanRecommendationLoading(true);
    await new Promise(requestAnimationFrame);

    const now = new Date();
    let weatherData = { label: '☁️ くもり', isRain: false, unavailable: true };
    try {
      weatherData = await getWeatherSummary();
    } catch (error) {
      console.warn('天気取得に失敗したため、デフォルト表示に切り替えます。', error);
    }
    const answers = {
      preference: document.querySelector('input[name="tour-pref"]:checked')?.value || 'event',
      energy: document.querySelector('input[name="tour-energy"]:checked')?.value || 'normal',
      risk: document.querySelector('input[name="tour-risk"]:checked')?.value || 'balance'
    };
    const dayLabelMap = {
      day1: '9/5（土）｜16:00チェックイン後の観光',
      day2: '9/6（日）｜ライブまでの時間余裕重視',
      day3: '9/7（月）｜14:10フライトに向けた判断'
    };
    const dayLabel = dayLabelMap[dayId] || '観光プラン';
    title.textContent = `観光プラン｜${dayLabel}`;
    subtitle.textContent = '質問の答えから、今日のおすすめを一つに絞って表示します。';

    const { recommended, others } = buildRecommendation(dayId, answers, now, weatherData);
    const recommendedPlan = recommended.plan;
    const recommendedStatus = recommended.status;
    const reason = buildRecommendationReason(recommendedPlan, dayId, answers, recommendedStatus, weatherData);
    const profile = getPlanProfile(recommendedPlan, dayId);
    const appliedPlanState = getTourPlanState(dayId);
    const appliedPlanId = appliedPlanState.applied ? appliedPlanState.planId : '';
    const recommendedIsCurrent = appliedPlanId === recommendedPlan.id;
    const mainCard = `
          <div class="tour-plan-recommend-card featured has-image ${recommendedIsCurrent ? 'is-current-plan' : ''}">
            <img class="tour-plan-recommend-image" src="${recommendedPlan.image}" alt="${recommendedPlan.name}">
            <div class="tour-plan-recommend-head">今日のおすすめ</div>
            <div class="tour-plan-recommend-title">${recommendedPlan.name}</div>
            <div class="tour-plan-recommend-meta">
              <span>${recommendedStatus.label}</span>
              <span>余裕：${renderStars(recommendedPlan.margin)}</span>
              <span>リスク：${renderStars(recommendedPlan.risk)}</span>
            </div>
            <div class="tour-plan-recommend-copy">${reason}</div>
            <div class="tour-plan-detail-list">
              <div><b>天候</b><span>${weatherData.label}</span></div>
              <div><b>移動</b><span>${profile.transport === 'ferry' ? '渡船を利用' : '通常移動'}</span></div>
              <div><b>ルート</b><span>${profile.routeSummary}</span></div>
              <div><b>到着目安</b><span>${profile.targetLabel}</span></div>
            </div>
            <div class="tour-plan-action-row">
              <button class="tour-plan-select-btn" type="button" data-action="start-plan" data-day="${dayId}" data-plan="${recommendedPlan.id}">${recommendedIsCurrent ? '条件を変更して再設定' : 'このプランで行く'}</button>
              <button class="tour-plan-secondary-btn" type="button" data-action="back-to-list" data-day="${dayId}">条件を変える</button>
            </div>
          </div>
        `;

    const candidates = others.map(item => {
      const isCurrent = appliedPlanId === item.plan.id;
      return `
          <div class="tour-plan-card ${isCurrent ? 'is-current-plan' : ''}">
            <img src="${item.plan.image}" alt="${item.plan.name}">
            <div class="tour-plan-card-body">
              <div class="tour-plan-card-title">${item.plan.name}</div>
              <div class="tour-plan-badge-row">
                <span class="tour-plan-badge">${item.plan.badge}</span>
                <span class="tour-plan-status ${item.status.tone}">${item.status.label}</span>
              </div>
              <div class="tour-plan-copy">${item.plan.description}</div>
              <button class="tour-plan-select-btn" type="button" data-action="start-plan" data-day="${dayId}" data-plan="${item.plan.id}">${isCurrent ? '条件を変更して再設定' : 'こちらも候補にする'}</button>
            </div>
          </div>`;
    }).join('');

    body.innerHTML = `
          ${mainCard}
          <div class="tour-plan-section-title" style="margin-top: 8px;">他の候補</div>
          <div class="tour-plan-grid">${candidates}</div>
        `;
    bindTourPlanOptionSelection();
    showTourPlanModal();
  } catch (error) {
    console.error('おすすめプランの処理中にエラーが発生しました。', error);
    body.innerHTML = `
          <div class="tour-plan-recommend-card featured">
            <div class="tour-plan-recommend-head">⚠️ おすすめプランの表示に失敗しました</div>
            <div class="tour-plan-recommend-copy">ページを再読み込みして、もう一度お試しください。</div>
          </div>
        `;
    showTourPlanModal();
  } finally {
    setTourPlanRecommendationLoading(false);
  }
}

function startTourPlanExecution(dayId, planId) {
  showPlanLocationSelection(dayId, planId);
}

function syncTourPlanOptionSelection() {
  document.querySelectorAll('.tour-plan-option').forEach(option => {
    const input = option.querySelector('input');
    option.classList.toggle('selected', Boolean(input?.checked));
  });
}

function bindTourPlanOptionSelection() {
  const body = document.getElementById('tourPlanModalBody');
  if (!body) return;
  enhanceTourPlanChoicesV16(body);
  body.querySelectorAll('.tour-plan-option input').forEach(input => {
    input.removeEventListener('change', syncTourPlanOptionSelection);
    input.addEventListener('change', syncTourPlanOptionSelection);
  });
  body.querySelectorAll('input[name="tour-time-mode"]').forEach(input => {
    input.removeEventListener('change', handleTourPlanTimeModeChange);
    input.addEventListener('change', handleTourPlanTimeModeChange);
  });
  body.querySelectorAll('input[name="tour-location"]').forEach(input => {
    input.removeEventListener('change', handleTourPlanLocationChange);
    input.addEventListener('change', handleTourPlanLocationChange);
  });
  body.querySelectorAll('input[name="tour-venue-transition"]').forEach(input => {
    input.removeEventListener('change', handleTourPlanVenueTransitionChange);
    input.addEventListener('change', handleTourPlanVenueTransitionChange);
  });
  body.removeEventListener('click', handleTourPlanModalClick);
  body.addEventListener('click', handleTourPlanModalClick);
  syncTourPlanOptionSelection();
  syncTourPlanTimeModeUI();
}

function handleTourPlanModalClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'start-plan') {
    startTourPlanExecution(button.dataset.day, button.dataset.plan);
  } else if (action === 'back-to-list') {
    openTourPlanModal(button.dataset.day);
  }
}

function handleTourPlanTimeModeChange(event) {
  if (!event.target.matches('input[name="tour-time-mode"]')) return;
  const body = document.getElementById('tourPlanModalBody');
  if (!body) return;
  const customCard = body.querySelector('.tour-plan-custom-date-card');
  if (!customCard) return;
  customCard.style.display = event.target.value === 'custom' ? 'flex' : 'none';
  if (event.target.value === 'custom') {
    const dayId = body.dataset.tourPlanDayId;
    const planId = body.dataset.tourPlanPlanId;
    if (dayId && planId) {
      updateTourPlanTimeOptions(dayId, planId);
    }
  }
}

function handleTourPlanVenueTransitionChange(event) {
  if (!event.target.matches('input[name="tour-venue-transition"]')) return;

  const body = document.getElementById('tourPlanModalBody');
  if (!body) return;

  const dayId = body.dataset.tourPlanDayId;
  const planId = body.dataset.tourPlanPlanId;

  if (!dayId || !planId || dayId !== 'day2') return;

  const plan = (tourPlanData[dayId] || []).find(
    item => item.id === planId
  );

  if (!plan) return;

  const state = getTourPlanState(dayId);

  state.venueTransitionMode = resolveDay2TransitionMode(
    dayId,
    plan,
    event.target.value
  );

  updateTourPlanTimeOptions(dayId, planId);
}

function syncTourPlanTimeModeUI() {
  const body = document.getElementById('tourPlanModalBody');
  if (!body) return;
  const selectedMode = body.querySelector('input[name="tour-time-mode"]:checked')?.value || 'realtime';
  const customCard = body.querySelector('.tour-plan-custom-date-card');
  if (customCard) {
    customCard.style.display = selectedMode === 'custom' ? 'flex' : 'none';
  }
}

function showTourPlanModal() {
  const modal = document.getElementById('tourPlanModal');
  if (!modal) return;
  const alreadyVisible = modal.style.display === 'flex' || window.getComputedStyle(modal).display === 'flex';
  modal.style.display = 'flex';
  if (!alreadyVisible) {
    lockBodyScroll();
  }
}

function openTourPlanModal(dayId) {
  const modal = document.getElementById('tourPlanModal');
  const title = document.getElementById('tourPlanModalTitle');
  const subtitle = document.getElementById('tourPlanModalSubtitle');
  const body = document.getElementById('tourPlanModalBody');

  title.textContent = '観光プランを選ぶ';
  subtitle.textContent = '今の気分を3つ選ぶだけで、無理のない候補に絞ります。';
  body.innerHTML = `
        <div class="tp18-screen tp18-picker-screen">
          <div class="tp18-picker-lead">
            <span class="tp18-picker-badge">3 CHOICES</span>
            <p>それぞれ、いまの気分に近いものを1つ選んでください。</p>
          </div>
          <div class="tp18-picker-grid">
            <section class="tour-plan-question-card tp18-picker-section tp18-picker-section--scene">
              <header class="tp18-question-head">
                <span class="tp18-step-mark" aria-hidden="true">01</span>
                <div><h3>どんな時間にしたい？</h3><p>いちばん優先したい過ごし方</p></div>
              </header>
              <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--scene">
                <label class="tour-plan-option tp18-choice"><input type="radio" name="tour-pref" value="sea" checked><span class="tp18-choice-icon" aria-hidden="true">🌊</span><span class="tour-choice-copy"><b>海・景色</b><small>水辺で過ごす</small></span></label>
                <label class="tour-plan-option tp18-choice"><input type="radio" name="tour-pref" value="nature"><span class="tp18-choice-icon" aria-hidden="true">🌿</span><span class="tour-choice-copy"><b>自然</b><small>緑に触れる</small></span></label>
                <label class="tour-plan-option tp18-choice"><input type="radio" name="tour-pref" value="animal"><span class="tp18-choice-icon" aria-hidden="true">🐈</span><span class="tour-choice-copy"><b>動物・猫</b><small>猫に会いに行く</small></span></label>
                <label class="tour-plan-option tp18-choice"><input type="radio" name="tour-pref" value="history"><span class="tp18-choice-icon" aria-hidden="true">⛩️</span><span class="tour-choice-copy"><b>定番観光</b><small>名所を巡る</small></span></label>
                <label class="tour-plan-option tp18-choice"><input type="radio" name="tour-pref" value="event"><span class="tp18-choice-icon" aria-hidden="true">⏱️</span><span class="tour-choice-copy"><b>時間優先</b><small>余裕を残す</small></span></label>
              </div>
            </section>
            <section class="tour-plan-question-card tp18-picker-section tp18-picker-section--energy">
              <header class="tp18-question-head">
                <span class="tp18-step-mark" aria-hidden="true">02</span>
                <div><h3>どれくらい歩ける？</h3><p>今日の体力に合わせます</p></div>
              </header>
              <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--stack">
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-energy" value="high" checked><span class="tp18-choice-icon" aria-hidden="true">🚶</span><span class="tour-choice-copy"><b>しっかり歩く</b><small>移動が多くてもOK</small></span></label>
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-energy" value="normal"><span class="tp18-choice-icon" aria-hidden="true">☀️</span><span class="tour-choice-copy"><b>ほどほど</b><small>バランス重視</small></span></label>
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-energy" value="low"><span class="tp18-choice-icon" aria-hidden="true">🪑</span><span class="tour-choice-copy"><b>楽に行く</b><small>徒歩を少なめに</small></span></label>
              </div>
            </section>
            <section class="tour-plan-question-card tp18-picker-section tp18-picker-section--margin">
              <header class="tp18-question-head">
                <span class="tp18-step-mark" aria-hidden="true">03</span>
                <div><h3>時間の余裕は？</h3><p>遅延リスクとのバランス</p></div>
              </header>
              <div class="tour-plan-option-grid tp18-choice-grid tp18-choice-grid--stack">
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-risk" value="safe" checked><span class="tp18-choice-icon" aria-hidden="true">🛟</span><span class="tour-choice-copy"><b>余裕多め</b><small>遅延にも強くする</small></span></label>
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-risk" value="balance"><span class="tp18-choice-icon" aria-hidden="true">⚖️</span><span class="tour-choice-copy"><b>バランス</b><small>観光と余裕の両立</small></span></label>
                <label class="tour-plan-option tp18-choice tp18-choice--wide"><input type="radio" name="tour-risk" value="risky"><span class="tp18-choice-icon" aria-hidden="true">⌛</span><span class="tour-choice-copy"><b>観光優先</b><small>滞在時間を長めに</small></span></label>
              </div>
            </section>
          </div>
          <div class="tour-plan-action-row tp18-action-row tp18-action-row--single">
            <button class="tour-plan-select-btn" type="button" onclick="renderTourPlanRecommendation('${dayId}')"><span>条件に合う候補を見る</span><span aria-hidden="true">→</span></button>
          </div>
        </div>
      `;

  bindTourPlanOptionSelection();
  showTourPlanModal();
}

function closeTourPlanModal() {
  const modal = document.getElementById('tourPlanModal');
  if (!modal) return;
  const isVisible = modal.style.display === 'flex' || window.getComputedStyle(modal).display === 'flex';
  if (!isVisible) return;
  modal.style.display = 'none';
  unlockBodyScroll();
}

// ―― モーダル表示中の背景スクロールをロックする共通処理 ――
// iOS Safari では body に overflow:hidden を指定しただけでは
// 背景スクロールを完全に止められず、モーダル自体がずれて
// 閉じるボタンが画面外に隠れてしまうことがあるため、
// position:fixed による確実なロック方式に統一する。
let lockedScrollY = 0;
let scrollLockCount = 0;
const originalBodyScrollStyles = {
  position: '',
  top: '',
  left: '',
  right: '',
  width: '',
  overflow: '',
};
let originalHtmlOverflow = '';

function lockBodyScroll() {
  if (scrollLockCount === 0) {
    lockedScrollY = window.scrollY || window.pageYOffset || 0;
    originalBodyScrollStyles.position = document.body.style.position || '';
    originalBodyScrollStyles.top = document.body.style.top || '';
    originalBodyScrollStyles.left = document.body.style.left || '';
    originalBodyScrollStyles.right = document.body.style.right || '';
    originalBodyScrollStyles.width = document.body.style.width || '';
    originalBodyScrollStyles.overflow = document.body.style.overflow || '';
    originalHtmlOverflow = document.documentElement.style.overflow || '';

    document.body.style.position = 'fixed';
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
  }
  scrollLockCount++;
}

function unlockBodyScroll() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount !== 0) return;

  document.body.style.position = originalBodyScrollStyles.position;
  document.body.style.top = originalBodyScrollStyles.top;
  document.body.style.left = originalBodyScrollStyles.left;
  document.body.style.right = originalBodyScrollStyles.right;
  document.body.style.width = originalBodyScrollStyles.width;
  document.body.style.overflow = originalBodyScrollStyles.overflow;
  document.documentElement.style.overflow = originalHtmlOverflow;

  window.scrollTo(0, lockedScrollY);
  lockedScrollY = 0;
}

// 往路フライト詳細モーダルの開閉関数
function openFlightModal() {
  const modal = document.getElementById('flightModal');
  if (modal) {
    modal.style.display = 'flex';
    lockBodyScroll();
  }
}

function closeFlightModal() {
  const modal = document.getElementById('flightModal');
  if (modal) {
    modal.style.display = 'none';
    unlockBodyScroll();
  }
}

// 復路フライト詳細モーダルの開閉関数
function openReturnFlightModal() {
  const modal = document.getElementById('flightModalReturn');
  if (modal) {
    modal.style.display = 'flex';
    lockBodyScroll();
  }
}

function closeReturnFlightModal() {
  const modal = document.getElementById('flightModalReturn');
  if (modal) {
    modal.style.display = 'none';
    unlockBodyScroll();
  }
}

// ANA楽パック「最終確定書面」の旅行手続きモーダル
let lastTravelDocsFocus = null;

function formatCheckinCountdown(targetMs, nowMs) {
  const diff = Math.max(0, targetMs - nowMs);
  const totalHours = Math.ceil(diff / 3600000);
  if (totalHours >= 48) return `手続き開始まであと${Math.ceil(totalHours / 24)}日`;
  if (totalHours >= 1) return `手続き開始まであと${totalHours}時間`;
  return 'まもなく手続き開始です';
}

function updateCheckinStatus(statusId, countdownId, openIso, departureIso, openCopy) {
  const status = document.getElementById(statusId);
  const countdown = document.getElementById(countdownId);
  if (!status || !countdown) return;

  const now = Date.now();
  const openAt = Date.parse(openIso);
  const departureAt = Date.parse(departureIso);

  if (now < openAt) {
    status.dataset.state = 'waiting';
    status.textContent = '受付前';
    countdown.textContent = formatCheckinCountdown(openAt, now);
  } else if (now < departureAt) {
    status.dataset.state = 'open';
    status.textContent = '手続き可能';
    countdown.textContent = openCopy;
  } else {
    status.dataset.state = 'passed';
    status.textContent = '出発済み';
    countdown.textContent = 'この便の出発時刻を過ぎています。';
  }
}

function refreshTravelProcedureStatus() {
  updateCheckinStatus(
    'outboundCheckinStatus',
    'outboundCheckinCountdown',
    '2026-09-04T04:30:00Z',
    '2026-09-05T04:30:00Z',
    '今すぐオンラインチェックインできます。'
  );
  updateCheckinStatus(
    'returnCheckinStatus',
    'returnCheckinCountdown',
    '2026-09-06T05:10:00Z',
    '2026-09-07T05:10:00Z',
    '復路分のオンラインチェックインが可能です。'
  );
}

function openTravelDocsModal() {
  const currentUser = new URLSearchParams(window.location.search).get('user') || 'hinako';
  if (currentUser !== 'hinako') return;
  const modal = document.getElementById('travelDocsModal');
  if (!modal || modal.style.display === 'flex') return;
  lastTravelDocsFocus = document.activeElement;
  refreshTravelProcedureStatus();
  modal.style.display = 'flex';
  lockBodyScroll();
  requestAnimationFrame(() => modal.querySelector('.travel-docs-modal-close')?.focus());
}

function closeTravelDocsModal() {
  const modal = document.getElementById('travelDocsModal');
  if (!modal || modal.style.display !== 'flex') return;
  modal.style.display = 'none';
  unlockBodyScroll();
  if (lastTravelDocsFocus instanceof HTMLElement) lastTravelDocsFocus.focus({ preventScroll: true });
  lastTravelDocsFocus = null;
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeTravelDocsModal();
});

function initHinakoOnlyTravelUi(params) {
  const currentUser = params.get('user') || 'hinako';
  const isHinako = currentUser === 'hinako';

  document.querySelectorAll('[data-hinako-only]').forEach(element => {
    element.hidden = !isHinako;
    element.setAttribute('aria-hidden', String(!isHinako));
  });

  if (!isHinako) document.getElementById('travelDocsModal')?.remove();
}

// ホテル詳細モーダルの開閉関数
function openHotelModal() {
  const modal = document.getElementById('hotelModal');
  if (modal) {
    modal.style.display = 'flex';
    lockBodyScroll();
  }
}

function closeHotelModal() {
  const modal = document.getElementById('hotelModal');
  if (modal) {
    modal.style.display = 'none';
    unlockBodyScroll();
  }
}

function initRandomHero() {
  const randomIndex = Math.floor(Math.random() * heroItems.length);
  currentSelectedHero = heroItems[randomIndex];

  const heroImg = document.getElementById('heroImg');
  if (heroImg) heroImg.src = currentSelectedHero.img;
}

function openHeroModal() {
  openImageModal(currentSelectedHero.img);
}

const showtimeAccentMap = {
  '花海 咲季': { accent: '#ff8d42', soft: 'rgba(255, 141, 66, 0.24)' },
  '月村 手毬': { accent: '#5aa0ff', soft: 'rgba(90, 160, 255, 0.24)' },
  '藤田 ことね': { accent: '#ff73b6', soft: 'rgba(255, 115, 182, 0.24)' },
  '篠澤 広': { accent: '#9e8cff', soft: 'rgba(158, 140, 255, 0.24)' },
  '雨夜 燕': { accent: '#62c7b5', soft: 'rgba(98, 199, 181, 0.24)' }
};

let selectedShowtimeIndex = 0;
let lastShowtimeFocusTrigger = null;

function getShowtimeAccent(idol) {
  return showtimeAccentMap[idol.name] || { accent: '#e0a838', soft: 'rgba(224,168,56,0.24)' };
}

function renderShowtimeCards() {
  const grid = document.getElementById('showtimeGalleryGrid');
  if (!grid) return;
  grid.innerHTML = '';

  showtimeIdols.forEach((idol, index) => {
    const accent = getShowtimeAccent(idol);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'showtime-gallery-card';
    card.dataset.index = String(index);
    card.style.setProperty('--card-accent', accent.accent);
    card.setAttribute('aria-pressed', index === selectedShowtimeIndex ? 'true' : 'false');
    if (index === selectedShowtimeIndex) card.classList.add('is-selected');
    card.innerHTML = `
      <span class="showtime-gallery-tag mono">0${index + 1}</span>
      <div class="showtime-img-wrapper">
        <img src="${idol.url}" alt="${idol.name}">
      </div>
      <div class="showtime-gallery-name">${idol.name}</div>
      <div class="showtime-gallery-sub mono">STAGE MEMBER</div>
    `;
    card.addEventListener('click', () => {
      const isDesktop = window.matchMedia('(min-width: 821px)').matches;
      if (selectedShowtimeIndex === index && !isDesktop) {
        playSelectedShowtime();
        return;
      }
      selectShowtimeIdol(index, card, { center: !isDesktop });
    });
    card.addEventListener('dblclick', playSelectedShowtime);
    grid.appendChild(card);
  });
}

function selectShowtimeIdol(index, triggerEl = null, options = {}) {
  selectedShowtimeIndex = index;
  const idol = showtimeIdols[index];
  const accent = getShowtimeAccent(idol);
  const modal = document.querySelector('#showtimeModal .showtime-modal-container');
  const feature = document.getElementById('showtimeFeature');
  const img = document.getElementById('showtimeFeatureImg');
  const name = document.getElementById('showtimeFeatureName');
  const topline = document.getElementById('showtimeFeatureTopline');
  const primaryBtn = document.getElementById('showtimePrimaryBtn');

  if (modal) {
    modal.style.setProperty('--showtime-accent', accent.accent);
    modal.style.setProperty('--showtime-accent-soft', accent.soft);
  }

  if (feature) {
    feature.animate(
      [
        { transform: 'translateY(6px)', opacity: 0.82, offset: 0 },
        { transform: 'translateY(0)', opacity: 1, offset: 1 }
      ],
      { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
  }

  if (img) {
    img.style.animation = 'none';
    void img.offsetWidth;
    img.src = idol.url;
    img.alt = idol.name;
    img.style.animation = 'showtimeFigureIn .58s cubic-bezier(.16,1,.3,1) forwards';
  }
  if (name) name.textContent = idol.name;
  if (topline) topline.textContent = `LIVE MEMBER ${String(index + 1).padStart(2, '0')}`;
  if (primaryBtn) {
    primaryBtn.textContent = '画像を拡大';
  }

  document.querySelectorAll('#showtimeGalleryGrid .showtime-gallery-card').forEach((card, cardIndex) => {
    const active = cardIndex === index;
    card.classList.toggle('is-selected', active);
    card.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  if (options.center !== false) {
    centerShowtimeCard(triggerEl || document.querySelector(`#showtimeGalleryGrid .showtime-gallery-card[data-index="${index}"]`));
    setTimeout(() => centerShowtimeCard(triggerEl || document.querySelector(`#showtimeGalleryGrid .showtime-gallery-card[data-index="${index}"]`)), 220);
  }
  lastShowtimeFocusTrigger = triggerEl || null;
}

function centerShowtimeCard(card) {
  if (!card) return;
  const rail = document.getElementById('showtimeGalleryGrid');
  if (!rail) return;
  const mobileMode = window.matchMedia('(max-width: 820px)').matches;
  if (!mobileMode) return;
  const left = card.offsetLeft - (rail.clientWidth / 2) + (card.clientWidth / 2);
  rail.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
}

function playSelectedShowtime() {
  const idol = showtimeIdols[selectedShowtimeIndex] || showtimeIdols[0];
  closeShowtimeModal();
  requestAnimationFrame(() => openImageModal(idol.url));
}

function openShowtimeModal() {
  renderShowtimeCards();
  selectShowtimeIdol(selectedShowtimeIndex || 0, document.querySelector(`#showtimeGalleryGrid .showtime-gallery-card[data-index="${selectedShowtimeIndex || 0}"]`), { center: true });

  const modal = document.getElementById('showtimeModal');
  const primaryBtn = document.getElementById('showtimePrimaryBtn');
  const secondaryBtn = document.getElementById('showtimeSecondaryBtn');
  if (primaryBtn && !primaryBtn.dataset.bound) {
    primaryBtn.addEventListener('click', playSelectedShowtime);
    primaryBtn.dataset.bound = 'true';
  }
  if (secondaryBtn && !secondaryBtn.dataset.bound) {
    secondaryBtn.addEventListener('click', closeShowtimeModal);
    secondaryBtn.dataset.bound = 'true';
  }

  modal.style.display = 'flex';
  lockBodyScroll();
}

function closeShowtimeModal() {
  const modal = document.getElementById('showtimeModal');
  modal.style.display = 'none';
  unlockBodyScroll();
}

function switchDay(targetId) {
  const sections = document.querySelectorAll('.day-section');
  sections.forEach(sec => sec.classList.remove('active'));

  const buttons = document.querySelectorAll('.jump-btn');
  buttons.forEach(btn => btn.classList.remove('active'));

  const targetSection = document.getElementById(targetId);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  const activeBtn = document.querySelector(`.jump-btn[data-target="${targetId}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }

  // Day切替ではスクロール位置を操作しない。
}

function toggleRoute(button) {
  const item = button.closest('.route-accordion-item');
  const actionBtn = button.querySelector('.route-accordion-action');
  const body = item?.querySelector(':scope > .route-accordion-body');
  if (!item) return;

  const isOpen = item.classList.contains('open');
  const nextOpen = !isOpen;

  item.classList.toggle('open', nextOpen);
  button.setAttribute('aria-expanded', String(nextOpen));
  button.setAttribute('aria-label', nextOpen ? '経路詳細を閉じる' : '経路詳細を見る');

  if (body) body.setAttribute('aria-hidden', String(!nextOpen));
  if (actionBtn) renderRouteActionV173(actionBtn, nextOpen);
}

function openImageModal(imgSrc) {
  const modal = document.getElementById('imageModal');
  const img = document.getElementById('modalImg');
  const imgContainer = document.getElementById('modalImageContainer');

  modalTimeoutIds.forEach(id => clearTimeout(id));
  modalTimeoutIds = [];

  if (img) img.src = imgSrc;
  if (imgContainer) imgContainer.classList.add('show');
  if (modal) modal.style.display = 'flex';
  lockBodyScroll();
}

function closeModal() {
  modalTimeoutIds.forEach(id => clearTimeout(id));
  modalTimeoutIds = [];
  const modal = document.getElementById('imageModal');
  if (modal) {
    modal.style.display = 'none';
  }
  unlockBodyScroll();
}

window.openTourPlanModal = openTourPlanModal;
window.closeTourPlanModal = closeTourPlanModal;
window.renderTourPlanRecommendation = renderTourPlanRecommendation;
window.startTourPlanExecution = startTourPlanExecution;
window.showPlanLocationSelection = showPlanLocationSelection;
window.renderPlanConfirmation = renderPlanConfirmation;
window.applyTourPlanToSchedule = applyTourPlanToSchedule;
window.removeAppliedTourPlan = removeAppliedTourPlan;
window.switchDay = switchDay;
window.openHeroModal = openHeroModal;
window.openShowtimeModal = openShowtimeModal;
window.closeShowtimeModal = closeShowtimeModal;
window.toggleRoute = toggleRoute;
window.openFlightModal = openFlightModal;
window.closeFlightModal = closeFlightModal;
window.openReturnFlightModal = openReturnFlightModal;
window.closeReturnFlightModal = closeReturnFlightModal;
window.openHotelModal = openHotelModal;
window.closeHotelModal = closeHotelModal;
window.closeModal = closeModal;


/* =========================================================
   v16 UX presentation helpers
   These do not alter route/tour-plan calculations.
   ========================================================= */
function classifyScheduleTimelineV16() {
  document.querySelectorAll('.day-section').forEach(section => {
    const stops = [...section.querySelectorAll(':scope > .stop')];
    stops.forEach(stop => {
      const text = stop.textContent || '';
      let kind = 'default';
      let icon = '•';

      if (stop.querySelector('.route-accordion')) { kind = 'route'; icon = '↔'; }
      else if (/ANA|フライト|空港 着|空港 発/.test(text)) { kind = 'flight'; icon = '✈'; }
      else if (/ライブ|福岡サンパレス|開演|開場/.test(text)) { kind = 'live'; icon = '★'; }
      else if (/ホテル|チェックイン|チェックアウト/.test(text)) { kind = 'hotel'; icon = 'H'; }
      else if (/朝食|Breakfast|夕食|打ち上げ/.test(text)) { kind = 'meal'; icon = '●'; }
      else if (/観光|散策|神社|公園|島|タワー|Night Out/.test(text)) { kind = 'visit'; icon = '◎'; }

      stop.dataset.timelineKind = kind;
      stop.dataset.timelineIcon = icon;
      delete stop.dataset.timelineLast;
    });

    if (stops.length) stops[stops.length - 1].dataset.timelineLast = 'true';
  });
}

function compactRouteSearchLinksV16(root = document) {
  root.querySelectorAll('.route-flow-search-link, .route-alternative-search-link').forEach(link => {
    if (link.dataset.uxCompacted === 'true') return;
    link.dataset.uxCompacted = 'true';

    const full = link.textContent.replace(/↗/g, '').trim();
    if (!link.getAttribute('aria-label')) link.setAttribute('aria-label', full);

    const isMap = link.classList.contains('map') || /地図/.test(full);
    link.innerHTML = `<span aria-hidden="true">${isMap ? '⌖' : '↗'}</span><span>${isMap ? '地図' : '乗換'}</span>`;
  });
}


const ROUTE_METRIC_ICONS_V173 = {
  time: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5v5l3.5 2"></path></svg>`,
  cost: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5 12 12l5-6.5"></path><path d="M7.5 12h9"></path><path d="M7.5 15h9"></path><path d="M12 12v6.5"></path></svg>`,
  distance: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path><path d="m8 8-4 4 4 4"></path><path d="m16 8 4 4-4 4"></path></svg>`
};

function enhanceRouteMetricsV173(root = document) {
  root.querySelectorAll('.route-pill').forEach(pill => {
    if (pill.dataset.metricV173 === 'true') return;

    const type = pill.classList.contains('time')
      ? 'time'
      : pill.classList.contains('cost')
        ? 'cost'
        : pill.classList.contains('distance')
          ? 'distance'
          : null;
    if (!type) return;

    const valueNode = pill.querySelector('.route-metric-value');
    const iconNode = pill.querySelector('.route-metric-icon');
    if (!valueNode || !iconNode) return;

    const label = type === 'time' ? '所要時間' : type === 'cost' ? '料金' : '距離';
    const value = valueNode.textContent.trim();

    iconNode.innerHTML = ROUTE_METRIC_ICONS_V173[type];
    iconNode.classList.add(`metric-${type}`);

    const copy = document.createElement('span');
    copy.className = 'route-metric-copy';

    const labelNode = document.createElement('small');
    labelNode.className = 'route-metric-label';
    labelNode.textContent = label;

    const newValue = document.createElement('b');
    newValue.className = 'route-metric-value';
    newValue.textContent = value;

    copy.append(labelNode, newValue);
    valueNode.replaceWith(copy);
    pill.dataset.metricV173 = 'true';
    pill.setAttribute('aria-label', `${label} ${value}`);
  });
}

function renderRouteActionV173(action, open) {
  if (!action) return;
  action.innerHTML = `
    <span class="route-action-label">${open ? '閉じる' : '詳細を見る'}</span>
    <span class="route-action-symbol" aria-hidden="true">${open ? '−' : '＋'}</span>
  `;
  action.removeAttribute('aria-hidden');
}

function enhanceRouteAccordionsV16(root = document) {
  root.querySelectorAll('.route-accordion-item > .route-accordion-toggle').forEach(button => {
    const item = button.closest('.route-accordion-item');
    const body = item?.querySelector(':scope > .route-accordion-body');
    const action = button.querySelector('.route-accordion-action');
    const open = item?.classList.contains('open');

    button.setAttribute('aria-expanded', String(Boolean(open)));
    button.setAttribute('aria-label', open ? '経路詳細を閉じる' : '経路詳細を見る');
    if (body) body.setAttribute('aria-hidden', String(!open));
    if (action) renderRouteActionV173(action, Boolean(open));
  });
  enhanceRouteMetricsV173(root);
  compactRouteSearchLinksV16(root);
}

function enhanceTourPlanChoicesV16(root = document) {
  root.querySelectorAll('.tour-plan-option').forEach(option => {
    if (option.dataset.uxEnhanced === 'true') return;
    const input = option.querySelector('input');
    if (!input) return;

    const text = [...option.childNodes]
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .map(node => node.textContent)
      .join(' ')
      .replace(/\s+/g,' ')
      .trim();

    [...option.childNodes]
      .filter(node => node.nodeType === Node.TEXT_NODE)
      .forEach(node => node.remove());

    // Some condition screens already provide structured <span> labels.
    // Do not manufacture a fallback bullet for those options; that was the
    // stray dot visible on both desktop and mobile.
    if (!text) {
      option.classList.add('tour-plan-option-plain');
      option.dataset.uxEnhanced = 'true';
      return;
    }

    const match = text.match(/^(\S+)\s*(.*)$/);
    const iconText = match?.[1] || '';
    const copyText = match?.[2] || text;

    if (iconText) {
      const icon = document.createElement('span');
      icon.className = 'tour-choice-icon';
      icon.setAttribute('aria-hidden','true');
      icon.textContent = iconText;
      option.append(icon);
    }

    const copy = document.createElement('span');
    copy.className = 'tour-choice-text';
    copy.textContent = copyText;
    option.append(copy);
    option.dataset.uxEnhanced = 'true';
  });
}

let scheduleUxObserverTimerV16 = 0;
function initScheduleExperienceV16() {
  classifyScheduleTimelineV16();
  enhanceRouteAccordionsV16(document);
  enhanceTourPlanChoicesV16(document);

  const observer = new MutationObserver(mutations => {
    const relevant = mutations.some(m =>
      [...m.addedNodes].some(node =>
        node.nodeType === Node.ELEMENT_NODE &&
        (node.matches?.('.route-accordion,.route-pill,.tour-plan-option,.tour-plan-inserted-stop') ||
         node.querySelector?.('.route-accordion,.route-pill,.tour-plan-option,.tour-plan-inserted-stop'))
      )
    );
    if (!relevant) return;

    clearTimeout(scheduleUxObserverTimerV16);
    scheduleUxObserverTimerV16 = setTimeout(() => {
      classifyScheduleTimelineV16();
      enhanceRouteAccordionsV16(document);
      enhanceTourPlanChoicesV16(document);
    }, 30);
  });
  observer.observe(document.body, {childList:true, subtree:true});
}

function initSchedulePageV17() {
  captureOriginalDaySchedules();
  loadTourPlanState();
  renderAllTourPlanDayStates();
  initScheduleExperienceV16();
  initRandomHero();

  const params = new URLSearchParams(window.location.search);
  initHinakoOnlyTravelUi(params);
  refreshTravelProcedureStatus();
  const user = params.get('user');
  if (user === 'shieba') {
    const hinakoEl = document.getElementById('dep-hinako');
    const shiebaEl = document.getElementById('dep-shieba');
    if (hinakoEl) hinakoEl.style.display = 'none';
    if (shiebaEl) shiebaEl.style.display = 'flex';
    const backBtn = document.getElementById('backBtn');
    if (backBtn) backBtn.href = 'main.html?user=shieba';
  }

  window.__uxReady?.();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSchedulePageV17, { once: true });
} else {
  initSchedulePageV17();
}
