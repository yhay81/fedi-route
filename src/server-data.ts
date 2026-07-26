export type ServerStatus = "closed" | "open" | "unavailable";
export type ServerSoftware = "mastodon" | "misskey";
export type ServerPurpose = "creative" | "features" | "general" | "interest" | "small";

type ServerDefinition = {
  accent: string;
  domain: string;
  fallbackDescription: string;
  fallbackName: string;
  purposes: ServerPurpose[];
  software: ServerSoftware;
};

export type ServerCard = {
  accent: string;
  activeMonth: number | null;
  approvalRequired: boolean | null;
  checkedAt: string;
  description: string;
  domain: string;
  name: string;
  purposes: ServerPurpose[];
  software: ServerSoftware;
  status: ServerStatus;
  url: string;
  version: string;
};

export const serverDefinitions: ServerDefinition[] = [
  {
    accent: "#6d56d8",
    domain: "mstdn.jp",
    fallbackDescription: "日本語圏の汎用Mastodonサーバー。",
    fallbackName: "mstdn.jp",
    purposes: ["general"],
    software: "mastodon",
  },
  {
    accent: "#2e78c5",
    domain: "fedibird.com",
    fallbackDescription: "汎用性と独自機能を備えたMastodonサーバー。",
    fallbackName: "Fedibird",
    purposes: ["general", "features"],
    software: "mastodon",
  },
  {
    accent: "#e46f55",
    domain: "best-friends.chat",
    fallbackDescription: "小さな会話を楽しむMastodonサーバー。",
    fallbackName: "Best Friends",
    purposes: ["small"],
    software: "mastodon",
  },
  {
    accent: "#86b300",
    domain: "misskey.io",
    fallbackDescription: "幅広い人が集まる日本語圏のMisskeyサーバー。",
    fallbackName: "Misskey.io",
    purposes: ["general", "features"],
    software: "misskey",
  },
  {
    accent: "#ef82b5",
    domain: "nijimiss.moe",
    fallbackDescription: "好きなことを語るオープンコミュニティ。",
    fallbackName: "にじみす.moe",
    purposes: ["interest"],
    software: "misskey",
  },
  {
    accent: "#e674a2",
    domain: "misskey.design",
    fallbackDescription: "一次創作が主役のMisskeyサーバー。",
    fallbackName: "misskey.design",
    purposes: ["creative"],
    software: "misskey",
  },
  {
    accent: "#d39127",
    domain: "sushi.ski",
    fallbackDescription: "絵文字を楽しめる汎用Misskeyサーバー。",
    fallbackName: "すしすきー",
    purposes: ["general", "features"],
    software: "misskey",
  },
];

type Fetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

function stringValue(value: unknown, maximum: number) {
  return typeof value === "string" ? value.trim().slice(0, maximum) : "";
}

function plainText(value: unknown, fallback: string) {
  const cleaned = stringValue(value, 2000)
    .replaceAll(/<br\s*\/?>/gi, " ")
    .replaceAll(/<[^>]*>/g, "")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll(/\s+/g, " ")
    .trim()
    .slice(0, 190);
  return cleaned || fallback;
}

function integerValue(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : null;
}

function unavailable(definition: ServerDefinition, checkedAt: string): ServerCard {
  return {
    accent: definition.accent,
    activeMonth: null,
    approvalRequired: null,
    checkedAt,
    description: definition.fallbackDescription,
    domain: definition.domain,
    name: definition.fallbackName,
    purposes: definition.purposes,
    software: definition.software,
    status: "unavailable",
    url: `https://${definition.domain}/`,
    version: "",
  };
}

async function withTimeout(
  fetcher: Fetcher,
  input: RequestInfo | URL,
  init: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    return await fetcher(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMastodon(definition: ServerDefinition, checkedAt: string, fetcher: Fetcher) {
  const response = await withTimeout(fetcher, `https://${definition.domain}/api/v2/instance`, {
    headers: {
      accept: "application/json",
      "user-agent": "FediRoute/0.1 (+https://fedi-route.yusuke8h.workers.dev)",
    },
    method: "GET",
  });
  if (!response.ok) {
    throw new Error(`mastodon_${response.status}`);
  }
  const data = (await response.json()) as Record<string, unknown>;
  const registrations =
    data.registrations && typeof data.registrations === "object"
      ? (data.registrations as Record<string, unknown>)
      : {};
  const usage =
    data.usage && typeof data.usage === "object" ? (data.usage as Record<string, unknown>) : {};
  const users =
    usage.users && typeof usage.users === "object" ? (usage.users as Record<string, unknown>) : {};

  return {
    ...unavailable(definition, checkedAt),
    activeMonth: integerValue(users.active_month),
    approvalRequired:
      typeof registrations.approval_required === "boolean" ? registrations.approval_required : null,
    description: plainText(data.description, definition.fallbackDescription),
    name: stringValue(data.title, 80) || definition.fallbackName,
    status: registrations.enabled === true ? "open" : "closed",
    version: stringValue(data.version, 48),
  } satisfies ServerCard;
}

async function fetchMisskey(definition: ServerDefinition, checkedAt: string, fetcher: Fetcher) {
  const response = await withTimeout(fetcher, `https://${definition.domain}/api/meta`, {
    body: JSON.stringify({ detail: true }),
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "user-agent": "FediRoute/0.1 (+https://fedi-route.yusuke8h.workers.dev)",
    },
    method: "POST",
  });
  if (!response.ok) {
    throw new Error(`misskey_${response.status}`);
  }
  const data = (await response.json()) as Record<string, unknown>;

  return {
    ...unavailable(definition, checkedAt),
    description: plainText(data.description, definition.fallbackDescription),
    name: stringValue(data.name, 80) || definition.fallbackName,
    status: data.disableRegistration === false ? "open" : "closed",
    version: stringValue(data.version, 48),
  } satisfies ServerCard;
}

export async function loadServers(fetcher: Fetcher = fetch) {
  const checkedAt = new Date().toISOString();
  const servers = await Promise.all(
    serverDefinitions.map(async (definition) => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          return definition.software === "mastodon"
            ? await fetchMastodon(definition, checkedAt, fetcher)
            : await fetchMisskey(definition, checkedAt, fetcher);
        } catch (error) {
          console.warn(
            JSON.stringify({
              attempt: attempt + 1,
              domain: definition.domain,
              event: "server_metadata_failed",
              message: error instanceof Error ? error.message : "unknown_error",
            }),
          );
          if (error instanceof Error && error.name === "AbortError") {
            break;
          }
          // A single retry keeps brief upstream failures out of the ten-minute cache.
        }
      }
      return unavailable(definition, checkedAt);
    }),
  );

  return { checkedAt, servers };
}
