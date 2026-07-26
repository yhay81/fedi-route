# Fedi Route

目的、ソフトウェア、現在の登録可否から、日本語圏のFediverseサーバーを比較するWebツールです。

<https://fedi-route.yusuke8h.workers.dev>

## Main flow

- 「広く話す」「作品をつくる・見る」などの目的で絞る
- Mastodon / Misskeyと登録受付中の条件を重ねる
- 公式APIの現在値をカードで確認する
- 最大3件を端末内の比較トレイへ入れ、公式サーバーで規約と登録画面を確認する

サーバー候補は固定ホワイトリストです。任意URLの取得、アカウント作成代行、安全性の順位付けは行いません。Better Auth、外部解析SDK、広告、決済はありません。

## Development

```powershell
vp env off
npm ci
npx wrangler d1 migrations apply fedi-route --local
npm run dev
```

## Quality and release

```powershell
npm run release:check
npm run check
npm test
npm run build
npm run deploy
npm run indexnow
npm run metrics
```

公開前後に、7件の公式値、目的・ソフトウェア・登録状態の絞り込み、比較追加・削除、外部移動、390px幅、キーボード、CSP、期限削除を確認します。
