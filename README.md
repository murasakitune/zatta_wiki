# Zatta Wiki

Wikipediaの回遊性とゲーム攻略Wikiの構造化データを組み合わせた、自分専用Wikiです。現在はフェーズ1（認証、ページCRUD、Markdown、Wikiリンク）まで実装しています。

## セットアップ

1. Supabaseでプロジェクトを作成し、SQL Editorで `supabase/migrations` 内のSQLをファイル名順に実行します。
2. Supabase AuthenticationのUsers画面から、自分のメールアドレスとパスワードでユーザーを1名だけ作成します。公開サインアップは無効にしてください。
3. `.env.example` を `.env.local` にコピーし、Supabase URL、anon key、作成したユーザーUUIDを設定します。
4. `npm install`、続いて `npm run dev` を実行します。

## フェーズ構成

- Phase 1: ログイン、ページCRUD、Markdown、Wikiリンク、赤リンク、被リンク索引
- Phase 2: ページ種類、フィールド定義、構造化プロパティ、タグ（実装済み）
- Phase 3: 高速全文検索、DB一覧、フィルター・ソート、動的クエリ、被リンクUI強化
- Phase 4: 閲覧履歴、関連ページ、未作成ページ集約、探索ダッシュボード
- Phase 5: 添付、履歴、AI、Mermaid、PWAなど

`pages.properties` はJSONBとして先に確保し、Phase 2のフィールド定義テーブルと組み合わせます。Wikiリンクは `page_links` に索引化しているため、本文を毎回走査せず被リンク・未作成ページを取得できます。

## Vercel

GitリポジトリをVercelへ接続し、`.env.local` と同じ3つの環境変数を設定すればデプロイできます。Supabase AuthのSite URLにもVercelのURLを設定してください。
