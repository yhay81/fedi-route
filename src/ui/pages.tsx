import { product } from "../config/product";
import { Layout } from "./layout";

const purposeChoices = [
  { icon: "◯", label: "こだわらない", value: "all" },
  { icon: "↗", label: "広く話す", value: "general" },
  { icon: "✦", label: "作品をつくる・見る", value: "creative" },
  { icon: "♡", label: "好きなものを語る", value: "interest" },
  { icon: "⌁", label: "小さく話す", value: "small" },
  { icon: "＋", label: "独自機能を楽しむ", value: "features" },
] as const;

export function HomePage() {
  return (
    <Layout>
      <section class="route-intro">
        <div class="route-symbol" aria-hidden="true">
          <i></i>
          <i></i>
          <i></i>
        </div>
        <div>
          <h1>日本語圏のサーバーを、今の状態で比べる</h1>
          <p>目的を選ぶと、登録できるFediverseの居場所を絞り込みます。</p>
        </div>
      </section>

      <section class="route-workspace" id="product">
        <aside class="route-builder" aria-label="絞り込み条件">
          <div class="builder-heading">
            <strong>行き先を絞る</strong>
            <button id="filter-reset" type="button">
              リセット
            </button>
          </div>

          <fieldset class="route-step">
            <legend>
              <span>1</span>
              何を楽しみたい？
            </legend>
            <div class="purpose-choices">
              {purposeChoices.map((choice) => (
                <button
                  aria-pressed={choice.value === "all" ? "true" : "false"}
                  data-purpose={choice.value}
                  data-selected={choice.value === "all" ? "true" : "false"}
                  type="button"
                >
                  <span aria-hidden="true">{choice.icon}</span>
                  {choice.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset class="route-step">
            <legend>
              <span>2</span>
              ソフトウェア
            </legend>
            <div class="segment-control">
              <button aria-pressed="true" data-selected="true" data-software="all" type="button">
                どちらでも
              </button>
              <button
                aria-pressed="false"
                data-selected="false"
                data-software="mastodon"
                type="button"
              >
                Mastodon
              </button>
              <button
                aria-pressed="false"
                data-selected="false"
                data-software="misskey"
                type="button"
              >
                Misskey
              </button>
            </div>
          </fieldset>

          <fieldset class="route-step final-step">
            <legend>
              <span>3</span>
              今すぐ登録できる
            </legend>
            <label class="toggle-row">
              <span>
                <strong>受付中だけ表示</strong>
                <small>停止中・未確認を隠す</small>
              </span>
              <input checked id="open-only" type="checkbox" />
              <i aria-hidden="true"></i>
            </label>
          </fieldset>

          <div class="route-key" aria-label="表示の意味">
            <span>
              <i class="dot open"></i>受付中
            </span>
            <span>
              <i class="dot closed"></i>停止・未確認
            </span>
          </div>
        </aside>

        <section class="server-results" aria-labelledby="results-title">
          <header class="results-heading">
            <div>
              <span class="results-kicker">候補</span>
              <h2 id="results-title">現在の登録状況</h2>
            </div>
            <div>
              <output id="result-count">確認中</output>
              <small id="live-status" role="status">
                公式情報を取得中
              </small>
            </div>
          </header>

          <div aria-busy="true" class="server-grid" id="server-grid">
            {[0, 1, 2, 3].map((index) => (
              <div aria-hidden="true" class="server-card skeleton" key={index}>
                <span></span>
                <i></i>
                <i></i>
              </div>
            ))}
          </div>
        </section>
      </section>

      <section class="compare-dock" hidden id="compare-dock">
        <header>
          <div>
            <strong>比較トレイ</strong>
            <output>0 / 3</output>
          </div>
          <button id="clear-compare" type="button">
            すべて外す
          </button>
        </header>
        <div class="compare-list" id="compare-list"></div>
      </section>

      <template id="server-template">
        <article class="server-card">
          <header class="server-card-heading">
            <span aria-hidden="true" class="server-mark"></span>
            <div>
              <h3></h3>
              <span class="server-domain"></span>
            </div>
            <span class="registration"></span>
          </header>
          <div class="server-meta">
            <span class="software"></span>
            <div class="purpose-list"></div>
          </div>
          <p class="server-description"></p>
          <div class="server-stats">
            <span class="activity"></span>
            <span class="version"></span>
          </div>
          <footer class="server-actions">
            <button class="compare-button" type="button"></button>
            <a class="visit-link" rel="noreferrer" target="_blank">
              サーバーを見る <span aria-hidden="true">↗</span>
            </a>
          </footer>
        </article>
      </template>
    </Layout>
  );
}

export function PrivacyPage() {
  return (
    <Layout title={`プライバシー | ${product.name}`}>
      <article class="prose">
        <p class="prose-kicker">PRIVACY</p>
        <h1>保存するものを最小限にしています</h1>
        <h2>この端末に保存するもの</h2>
        <p>比較トレイのサーバー名と、匿名の利用識別子をブラウザに保存します。</p>
        <h2>サービス側で集計するもの</h2>
        <p>
          閲覧、絞り込み、比較追加、外部サイトへの移動、別日の再訪を、識別子を一方向変換して日単位で記録します。選んだ条件やサーバー名、IPアドレスはD1へ保存しません。
        </p>
        <h2>保持期間</h2>
        <p>集計イベントは35日後に自動削除します。外部の解析SDKや広告Cookieは使用しません。</p>
        <h2>サーバー情報</h2>
        <p>
          固定した候補サーバーの公開APIをFedi
          Routeから確認します。ブラウザから各APIへ直接問い合わせることはありません。
        </p>
      </article>
    </Layout>
  );
}
