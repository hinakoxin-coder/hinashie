# FEATURES 記事登録・出典管理

## 基本方針
- 記事は `editorial/articles.json` の `articles` に登録する。記事ごとの HTML/CSS/JS は作らない。
- 共通タグは `content-tags.json` の `tags[].id` を `tagIds` で参照する。
- 公開日 `publishedAt` は `YYYY-MM-DD`。お知らせはこの値から自動生成する。
- `category` は同じ JSON の `categories[].id` を指定する。
- 画像はリポジトリ内に置き、`thumbnail.src` にサイト基準の相対パスを指定する。
- `sources` に出典を登録し、原文を確認できていないものを確認済みとして扱わない。
- AIで作成した文章・要約は公開前に事実・引用・出典を人間が照合する。AIが出典や確認日を推測して埋めない。

## 記事データ例（追加する1件分）
```json
{
  "id": "example-feature",
  "title": "記事タイトル",
  "summary": "記事の概要",
  "category": "feature",
  "categoryLabel": "特集",
  "publishedAt": "2026-12-30",
  "tagIds": ["topic-gakumas"],
  "body": "記事本文",
  "sources": [
    {
      "label": "公式発表のページ名",
      "url": "https://example.org/source",
      "kind": "primary",
      "verification": "unverified",
      "accessedAt": "2026-12-30",
      "note": "原文未照合。公開前に確認する"
    }
  ]
}
```
※URL・日付は形式例であり、実際の出典ではありません。未確認のURLを記事に登録しないでください。

## 出典フィールド
- `kind`: `primary`（一次資料）/ `secondary`（二次資料）/ `reference`（参考資料）
- `verification`: `verified`（原文確認済み）/ `unverified`（未検証）
- `accessedAt`: 実際に確認した日（任意）
- `note`: 引用箇所・検証上の注意点（任意）

## 検証
```bash
node fukuoka-trip-deploy/editorial/validate-catalog.cjs
```
記事・タグ・画像を変更すると GitHub Actions `Editorial catalog validation` でも実行する。
出典が空の記事は警告を表示するが、過去の記事を非公開にはしない。

## 未実装
AIによる記事の下書き生成、編集画面、レビュー承認、GitHubへの自動登録はまだ実装していない。

## 下書きから公開用データを作る（レビュー必須）
1. `article-draft.example.json` を複製し、AI下書きまたは人手で内容を入力する。
2. 出典を原文と照合し、確認したものだけ `verification: "verified"` に変更する。確認日も実日付を記入する。
3. 人間が本文・引用・タグ・公開日を確認し、`review.approved: true`、`review.reviewer`、`review.reviewedAt` を入力する。
4. `node fukuoka-trip-deploy/editorial/prepare-article.cjs ./draft.json` を実行する。
5. 生成された `editorial/articles.preview.json` をレビューし、承認後に `editorial/articles.json` と置き換える。
6. `node fukuoka-trip-deploy/editorial/validate-catalog.cjs` を実行し、GitHubへコミットする。

この処理は**下書き準備のみ**。未承認・未検証の資料を含む下書きは拒否し、公開中の `articles.json` は直接変更しない。APIキーも不要。AI自動生成機能・ブラウザ編集UIは別途実装する。

## X共有カードの自動同期
`main` の `editorial/articles.json` を更新すると GitHub Actions `Generate FEATURES social cards` が静的HTMLを再生成し、差分があれば `editorial/share/*.html` を自動コミットする。画像は記事の `thumbnail.src` を再利用する。出典・画像の検証に失敗した場合はコミットしない。GitHub Actions にリポジトリの Contents write 権限が必要。ブランチ保護で直接 push を禁止している場合は失敗するため、ワークフローの実行結果を確認する。X側のクロール・キャッシュ更新は別であり、カードの表示を保証するものではない。

## 承認済み記事の一括掲載準備
AIが生成した下書きJSONは `review.approved=false` のまま保存する。確認後に承認情報を記入したJSONについて、リポジトリ内で次を実行する。

```sh
node fukuoka-trip-deploy/editorial/publish-approved.cjs path/to/approved-draft.json
```

既存の `prepare-article.cjs` による承認・出典チェック、記事台帳の整合性チェック、XカードHTMLの生成・照合を連続実行する。失敗時は記事台帳を元に戻す。**実行だけではGitHubへのpush・公開は行わない**。生成差分の確認・コミット・デプロイが必要。承認情報は真正性を証明する仕組みではないため、信頼できる実行者が入力を確認すること。AIによる外部資料の自動収集・照合はこのスクリプトには含まれない。

## AI下書き生成（実装済み・設定が必要）
GitHub Actions `Draft FEATURES article with AI` を手動実行し、`topic` を指定する。リポジトリの Actions secret `OPENAI_API_KEY` が必要。任意のモデルは `EDITORIAL_AI_MODEL` で設定可能（標準は `gpt-4.1-mini`）。AIは既存のカテゴリ・タグから記事JSONを生成し、Actions artifact `features-ai-draft` に7日間保存する。リポジトリへの書き込み権限は与えない。

**制限:** この生成ステップにはWeb調査・資料取得機能がない。モデルが作った出典情報は採用せず、`sources: []` に初期化する。記事は `review.approved=false` のため掲載不可。実際の資料調査・出典照合・承認・掲載処理の連携は未実装。生成はAPI利用料が発生し得る。
