# Privacy

## Browser storage

- 比較トレイへ入れたサーバードメイン（最大3件）
- 匿名の利用識別子と最終訪問日

ブラウザのサイトデータを消すと削除できます。

## D1 analytics

- `visited`, `filtered`, `shortlisted`, `opened`, `returned`のイベント名
- 匿名識別子をSHA-256で一方向変換した値
- 発生日

イベントは日単位で重複排除し、35日後に自動削除します。選んだ条件、サーバードメイン、IPアドレスはD1へ保存しません。広告Cookieや外部解析SDKは使用しません。

## Upstream requests

Fedi RouteのWorkerが、固定した7サーバーの公式公開APIを10分単位で確認します。利用者のブラウザから各APIへ直接問い合わせず、選択内容を候補サーバーへ送りません。

## Operator

GitHub: `yhay81`
