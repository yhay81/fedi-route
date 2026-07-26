(() => {
  "use strict";

  const serverGrid = document.querySelector("#server-grid");
  const serverTemplate = document.querySelector("#server-template");
  const resultCount = document.querySelector("#result-count");
  const liveStatus = document.querySelector("#live-status");
  const compareDock = document.querySelector("#compare-dock");
  const compareList = document.querySelector("#compare-list");
  const clearCompare = document.querySelector("#clear-compare");
  const openOnly = document.querySelector("#open-only");
  const filterReset = document.querySelector("#filter-reset");

  if (
    !(serverGrid instanceof HTMLElement) ||
    !(serverTemplate instanceof HTMLTemplateElement) ||
    !(compareDock instanceof HTMLElement) ||
    !(compareList instanceof HTMLElement)
  ) {
    return;
  }

  const compareKey = "fedi-route:compare:v1";
  const sessionKey = "fedi-route:session:v1";
  const visitKey = "fedi-route:last-visit:v1";
  const purposeLabels = {
    creative: "作品をつくる・見る",
    features: "独自機能",
    general: "広く話す",
    interest: "好きなものを語る",
    small: "小さく話す",
  };
  const softwareLabels = { mastodon: "Mastodon", misskey: "Misskey" };
  const state = {
    compared: [],
    purpose: "all",
    servers: [],
    software: "all",
  };

  const makeSessionId = () =>
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replaceAll(/[xy]/g, (character) => {
          const random = Math.floor(Math.random() * 16);
          const value = character === "x" ? random : (random & 0x3) | 0x8;
          return value.toString(16);
        });

  const today = new Date().toISOString().slice(0, 10);
  let sessionId = "";
  let lastVisit = "";
  try {
    sessionId = localStorage.getItem(sessionKey) ?? "";
    if (!sessionId) {
      sessionId = makeSessionId();
      localStorage.setItem(sessionKey, sessionId);
    }
    lastVisit = localStorage.getItem(visitKey) ?? "";
    localStorage.setItem(visitKey, today);
    const stored = JSON.parse(localStorage.getItem(compareKey) ?? "[]");
    state.compared = Array.isArray(stored)
      ? stored.filter((value) => typeof value === "string").slice(0, 3)
      : [];
  } catch {
    sessionId = makeSessionId();
  }

  const track = (name) => {
    void fetch("/api/events", {
      body: JSON.stringify({ name, sessionId }),
      headers: { "content-type": "application/json" },
      keepalive: true,
      method: "POST",
    }).catch(() => undefined);
  };

  const persistCompared = () => {
    try {
      localStorage.setItem(compareKey, JSON.stringify(state.compared));
    } catch {
      // Comparison remains available for the current view.
    }
  };

  const text = (value, maximum) =>
    typeof value === "string" ? value.trim().slice(0, maximum) : "";

  const cleanServer = (server) => {
    if (!server || typeof server !== "object") {
      return null;
    }
    const domain = text(server.domain, 120);
    const url = text(server.url, 2048);
    const software = server.software === "mastodon" ? "mastodon" : "misskey";
    const purposes = Array.isArray(server.purposes)
      ? server.purposes.filter((value) => Object.hasOwn(purposeLabels, value)).slice(0, 3)
      : [];
    if (!domain || url !== `https://${domain}/`) {
      return null;
    }
    return {
      accent: /^#[0-9a-f]{6}$/i.test(server.accent) ? server.accent : "#67736e",
      activeMonth:
        typeof server.activeMonth === "number" && Number.isFinite(server.activeMonth)
          ? Math.max(0, Math.round(server.activeMonth))
          : null,
      approvalRequired:
        typeof server.approvalRequired === "boolean" ? server.approvalRequired : null,
      description: text(server.description, 190),
      domain,
      name: text(server.name, 80) || domain,
      purposes,
      software,
      status:
        server.status === "open" || server.status === "closed" ? server.status : "unavailable",
      url,
      version: text(server.version, 48),
    };
  };

  const visibleServers = () =>
    state.servers.filter((server) => {
      const purposeMatch = state.purpose === "all" || server.purposes.includes(state.purpose);
      const softwareMatch = state.software === "all" || server.software === state.software;
      const registrationMatch =
        !(openOnly instanceof HTMLInputElement) || !openOnly.checked || server.status === "open";
      return purposeMatch && softwareMatch && registrationMatch;
    });

  const setCompareButton = (button, server) => {
    const selected = state.compared.includes(server.domain);
    button.textContent = selected ? "比較から外す" : "＋ 比較する";
    button.setAttribute("aria-pressed", String(selected));
    button.dataset.selected = String(selected);
  };

  const toggleCompared = (server) => {
    if (state.compared.includes(server.domain)) {
      state.compared = state.compared.filter((domain) => domain !== server.domain);
    } else if (state.compared.length < 3) {
      state.compared = [...state.compared, server.domain];
      track("shortlisted");
    } else {
      compareDock.animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(-5px)" },
          { transform: "translateX(5px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 220 },
      );
      return;
    }
    persistCompared();
    renderServers();
    renderCompared();
  };

  const makeCard = (server) => {
    const fragment = serverTemplate.content.cloneNode(true);
    const article = fragment.querySelector(".server-card");
    const mark = fragment.querySelector(".server-mark");
    const name = fragment.querySelector("h3");
    const domain = fragment.querySelector(".server-domain");
    const software = fragment.querySelector(".software");
    const status = fragment.querySelector(".registration");
    const description = fragment.querySelector(".server-description");
    const purposeList = fragment.querySelector(".purpose-list");
    const activity = fragment.querySelector(".activity");
    const version = fragment.querySelector(".version");
    const compare = fragment.querySelector(".compare-button");
    const visit = fragment.querySelector(".visit-link");

    if (
      !(article instanceof HTMLElement) ||
      !(mark instanceof HTMLElement) ||
      !(name instanceof HTMLElement) ||
      !(domain instanceof HTMLElement) ||
      !(software instanceof HTMLElement) ||
      !(status instanceof HTMLElement) ||
      !(description instanceof HTMLElement) ||
      !(purposeList instanceof HTMLElement) ||
      !(activity instanceof HTMLElement) ||
      !(version instanceof HTMLElement) ||
      !(compare instanceof HTMLButtonElement) ||
      !(visit instanceof HTMLAnchorElement)
    ) {
      return document.createDocumentFragment();
    }

    article.style.setProperty("--server-accent", server.accent);
    mark.textContent = server.name.slice(0, 1);
    name.textContent = server.name;
    domain.textContent = server.domain;
    software.textContent = softwareLabels[server.software];
    software.dataset.software = server.software;
    status.dataset.status = server.status;
    status.textContent =
      server.status === "open"
        ? server.approvalRequired
          ? "登録受付中・承認制"
          : "登録受付中"
        : server.status === "closed"
          ? "現在は登録停止"
          : "状態を確認できません";
    description.textContent = server.description;
    server.purposes.forEach((purpose) => {
      const item = document.createElement("span");
      item.textContent = purposeLabels[purpose];
      purposeList.append(item);
    });
    activity.textContent =
      server.activeMonth === null
        ? "月間利用数 —"
        : `月間利用 ${new Intl.NumberFormat("ja-JP").format(server.activeMonth)}人`;
    version.textContent = server.version ? `v${server.version}` : "バージョン —";
    setCompareButton(compare, server);
    compare.addEventListener("click", () => toggleCompared(server));
    visit.href = server.url;
    visit.addEventListener("click", () => track("opened"));
    return fragment;
  };

  function renderServers() {
    serverGrid.replaceChildren();
    const servers = visibleServers();
    servers.forEach((server) => serverGrid.append(makeCard(server)));
    if (servers.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-result";
      empty.textContent =
        "この組み合わせでは候補がありません。登録停止中も含めるか、条件を戻してください。";
      serverGrid.append(empty);
    }
    if (resultCount instanceof HTMLOutputElement) {
      resultCount.textContent = `${servers.length}件`;
    }
  }

  function renderCompared() {
    const servers = state.compared
      .map((domain) => state.servers.find((server) => server.domain === domain))
      .filter(Boolean);
    compareList.replaceChildren();
    servers.forEach((server) => {
      const item = document.createElement("article");
      item.className = "compare-item";
      item.style.setProperty("--server-accent", server.accent);
      const heading = document.createElement("div");
      const mark = document.createElement("span");
      mark.className = "mini-mark";
      mark.textContent = server.name.slice(0, 1);
      const copy = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = server.name;
      const detail = document.createElement("small");
      detail.textContent = `${softwareLabels[server.software]} · ${
        server.status === "open" ? "登録受付中" : "登録停止・未確認"
      }`;
      copy.append(name, detail);
      heading.append(mark, copy);
      const link = document.createElement("a");
      link.href = server.url;
      link.rel = "noreferrer";
      link.target = "_blank";
      link.textContent = "確認する ↗";
      link.addEventListener("click", () => track("opened"));
      item.append(heading, link);
      compareList.append(item);
    });
    compareDock.hidden = servers.length === 0;
    const count = compareDock.querySelector("output");
    if (count instanceof HTMLOutputElement) {
      count.textContent = `${servers.length} / 3`;
    }
  }

  const chooseFilter = (group, value) => {
    const selector = `[data-${group}="${CSS.escape(value)}"]`;
    document.querySelectorAll(`[data-${group}]`).forEach((button) => {
      if (button instanceof HTMLButtonElement) {
        const selected = button.matches(selector);
        button.dataset.selected = String(selected);
        button.setAttribute("aria-pressed", String(selected));
      }
    });
    state[group] = value;
    track("filtered");
    renderServers();
  };

  document.querySelectorAll("[data-purpose]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button instanceof HTMLButtonElement) {
        chooseFilter("purpose", button.dataset.purpose ?? "all");
      }
    });
  });
  document.querySelectorAll("[data-software]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button instanceof HTMLButtonElement) {
        chooseFilter("software", button.dataset.software ?? "all");
      }
    });
  });
  openOnly?.addEventListener("change", () => {
    track("filtered");
    renderServers();
  });
  clearCompare?.addEventListener("click", () => {
    state.compared = [];
    persistCompared();
    renderCompared();
    renderServers();
  });
  filterReset?.addEventListener("click", () => {
    chooseFilter("purpose", "all");
    chooseFilter("software", "all");
    if (openOnly instanceof HTMLInputElement) {
      openOnly.checked = true;
    }
    renderServers();
  });

  const load = async () => {
    try {
      const response = await fetch("/api/servers");
      if (!response.ok) {
        throw new Error("load_failed");
      }
      const body = await response.json();
      state.servers = Array.isArray(body.servers)
        ? body.servers.map(cleanServer).filter(Boolean)
        : [];
      if (state.servers.length === 0) {
        throw new Error("empty");
      }
      if (liveStatus instanceof HTMLElement) {
        const checkedAt = new Date(body.checkedAt);
        liveStatus.textContent = Number.isNaN(checkedAt.valueOf())
          ? "登録状況を更新しました"
          : `${new Intl.DateTimeFormat("ja-JP", {
              hour: "2-digit",
              minute: "2-digit",
            }).format(checkedAt)} 時点`;
      }
      state.compared = state.compared.filter((domain) =>
        state.servers.some((server) => server.domain === domain),
      );
      persistCompared();
      renderServers();
      renderCompared();
    } catch {
      serverGrid.replaceChildren();
      const error = document.createElement("div");
      error.className = "empty-result";
      error.textContent = "サーバーの状態を取得できません。少し待ってから再読み込みしてください。";
      serverGrid.append(error);
      if (liveStatus instanceof HTMLElement) {
        liveStatus.textContent = "更新できませんでした";
      }
    }
  };

  track("visited");
  if (lastVisit && lastVisit !== today) {
    track("returned");
  }
  renderCompared();
  void load();
})();
