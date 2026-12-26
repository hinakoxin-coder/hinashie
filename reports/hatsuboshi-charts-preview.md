# 初星学園週間チャート
2026-12-26 JST / 手帳への組み込み

## 内容
- `fukuoka-trip-deploy/hatsuboshi-charts.html` を追加。ホームの「キャラ・公演資料」と共通LIVEメニューからアクセスできる。既存楽曲データファイルは変更しない。
- 既存楽曲メタデータとセトリデータから重複・外部カバー等を除外し、113曲の楽曲マスターを参照。既存ジャケットを利用する。
- 総合、Apple Music、JOYSOUND 各タブ。週切替、検索、前週差・最高位・登場週、曲詳細と週別履歴。
- 本番UIからサンプルモードを削除。初期表示はJOYSOUND。

## 初回の参考データ
2026-12-26に公開画面を確認。JOYSOUNDの公式人気曲ランキング全13ページ128件（重複14件を除外し114曲）、DAMの人気順全2ページ115件（重複2件を除外し113曲）、Apple Music日本アーティストページのトップソング詳細画面で表示された100件。配信全曲や101曲目以降の有無は未確認。集計期間・最終更新時刻・順位算出方法が不明のため、参考順位・参考掲載順として扱う。同日の2一覧から、両方の一覧に掲載された曲に限った参考総合を表示する。週間変動には使用しない。
- https://www.joysound.com/web/search/artist/429252/ranking
- https://www.clubdam.com/karaokesearch/artistleaf.html?artistCode=177279&contentsCode=&serviceCode=&serialNo=BA000001&sort=2
- https://music.apple.com/jp/artist/%E5%88%9D%E6%98%9F%E5%AD%A6%E5%9C%92/1744080617

## 週更新
入力したソースの出典と確認日を保存し、週ごとのスナップショットを追加する。基準はJST月曜始まり。
```sh
node scripts/charts/import-week.mjs path/to/snapshot.json --check
node scripts/charts/import-week.mjs path/to/snapshot.json
node --test scripts/charts/core.test.cjs
```
入力形式は `scripts/charts/snapshot.example.json`。すでに記録した同一週・同一ソースを更新する場合は明示的な `--replace` が必要。未知曲名、重複、無効な順位、日時を拒否する。週間データは `kind: "weekly"`、同一の集計範囲を識別する `scopeKey`、履歴利用の許諾を確認した `historyAllowed: true, rightsNote` が必要。さらに総合利用には `complete: true, combineAllowed: true, combineRightsNote` が必要。許諾フラグを単に設定すれば利用が許可されるという意味ではない。入力元の契約・利用条件・権利者の許可を確認してから使用。実データの再取得はこの試作には含まない。自動更新をうたうのは取得経路・再利用条件の確認後とする。

## ソース取得の課題
- Apple Music: カタログのアーティスト top-songs view は存在（アーティストID 1744080617、日本）。開発者トークンが必要。公開画面の掲載順は週間ストリーム数ではない。
  - https://developer.apple.com/documentation/applemusicapi/fetch-a-view-on-this-resource-by-name-4kow5
- JOYSOUND/DAM: 公式Web画面の人気順を確認できた。安定した公式API・集計期間・長期利用可能なデータ取得条件は未確認。無断の自動スクレイピングには依存しない。

## 集計案
暫定ウェイト: Apple MusicとJOYSOUNDを各2分の1の均等配分。順位百分位を重み付き平均し、全指標に掲載された曲だけを採用。欠測を0としない。2つの一覧のいずれかが欠けた場合、または確認日が一致しない場合は参考総合を非表示。順位は各ソースの母集団や掲載範囲が比較可能な状態を維持する。最終的なウェイト、集計範囲、権利者のデータ利用条件は本番前に確定する。

## 公開手順
mainへの取り込み対象。自動収集・定期コミットはまだ有効化していない。各ソースの全掲載を対象にする。元の順位・掲載順は保持し、バージョン違いは最上位だけを採用。既存マスター未登録の曲も参考順位に残す。

## 全掲載の検証
参考データの新規取り込みには listingComplete: true、listedCount（重複除外前）、pagesChecked、rawRows（元順位1から最終件まで連続）を必須とする。件数や順位の欠落は拒否し、同一曲の別バージョンは既存マスターに照合したうえで最上位のみ保存する。listingComplete は公式公開一覧を確認した意味であり、比較可能な週間データを意味する complete とは区別する。

DAMは掲載順が人気を正確に表すか判断できないため、表示と総合集計から除外。保存済みデータは保全。

## 絞り込み
過去公演アーカイブと同じアイドル画像・楽曲マスターを参照し、アイドル（複数選択は全員を含む）と曲種（ソロ・ユニット・全体・その他）を組み合わせる。歌唱者「全員」の曲はアーカイブに登録された13名を対象とし、情報のない曲はその他に分類。検索欄は削除。
Apple Musicのトップソング詳細は画面上100件で末尾を迎える。公式APIは後続がある場合にページングできる仕様だが、このアーティストの101件目以降の有無は未確認。100件を配信全曲や公式ランキングの全件と断定しない。
