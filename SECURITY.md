# Security Policy

## Reporting

GitHubリポジトリのPrivate vulnerability reportingから非公開で報告してください。脆弱性を公開Issueへ投稿しないでください。

## Implemented boundaries

- 外部問い合わせ先はコード内の固定ホワイトリスト7件だけ
- 各問い合わせは7秒で打ち切り、集約結果を10分キャッシュ
- 外部レスポンスの文字列長を制限し、HTMLタグを除去
- ブラウザへ返すURLは固定したHTTPSオリジンだけ
- CSP、frame拒否、MIME sniffing拒否、Permissions Policy
- 同一オリジンのJSONイベントだけを受け付け、イベント名とUUIDを検証
- UUIDはSHA-256で一方向変換してD1へ保存
- ユーザー生成HTML、認証情報、秘密値を扱わない
