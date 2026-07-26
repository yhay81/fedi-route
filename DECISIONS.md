# Decisions

## 2026-07-26 — 固定候補をライブ比較する

- 日本語インターフェースを確認したサーバー7件だけを固定ホワイトリストにする
- ブラウザから任意URLを送れないAPIにし、SSRFの入口を作らない
- Mastodonは公開`/api/v2/instance`、Misskeyは公開`/api/meta`だけを使う
- 公式値を10分キャッシュし、7秒で打ち切る
- 登録可否を取得できない候補は「状態を確認できません」と表示し、受付中には含めない
- 目的タグはサーバー自身の説明と公開用途に基づく編集データとし、ランキングには使わない
- 比較トレイは端末内だけに最大3件保存する
- Better Authは所有者アカウントが不要なため採用しない
- 選んだ条件とサーバー名はD1へ保存しない

参考:

- https://docs.joinmastodon.org/methods/instance/
- https://docs.joinmastodon.org/entities/Instance/
- https://misskey-hub.net/en/docs/for-developers/api/
- https://www.fediversesearch.com/?locale=ja
