# Metrics

`npm run metrics`は匿名セッション単位で次を集計します。

| Stage       | D1 event      | Meaning                     |
| ----------- | ------------- | --------------------------- |
| users       | `visited`     | 比較画面を開いた            |
| filtered    | `filtered`    | 目的などの条件を変更した    |
| shortlisted | `shortlisted` | 1件以上を比較トレイへ入れた |
| opened      | `opened`      | 候補サーバーへ移動した      |
| returned    | `returned`    | 別日に再訪した              |

イベントは匿名IDをSHA-256で一方向変換して日単位で重複排除し、35日後に削除します。選んだ条件、候補サーバー、IPアドレスはD1へ保存しません。

分母0の比率は0とし、画面表示や絞り込みだけを中核job完了とは扱いません。
