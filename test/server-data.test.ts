import { describe, expect, it } from "vitest";

import { loadServers } from "../src/server-data";

describe("server data", () => {
  it("uses only the fixed server list and normalizes public metadata", async () => {
    const requested: string[] = [];
    const fakeFetch = async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      requested.push(url);
      if (url === "https://mstdn.jp/api/v2/instance") {
        return Response.json({
          description: "<p>日本語の <strong>汎用</strong> サーバー &amp; community</p>",
          registrations: { approval_required: true, enabled: true },
          title: "mstdn.jp",
          usage: { users: { active_month: 1234 } },
          version: "4.6.3",
        });
      }
      if (url === "https://misskey.design/api/meta") {
        return Response.json({
          description: "<h3>一次創作が主役</h3>",
          disableRegistration: false,
          name: "一次創作 misskey.design",
          version: "2026.5.4",
        });
      }
      return new Response("unavailable", { status: 503 });
    };

    const payload = await loadServers(fakeFetch);
    const mastodon = payload.servers.find((server) => server.domain === "mstdn.jp");
    const creative = payload.servers.find((server) => server.domain === "misskey.design");

    expect(payload.servers).toHaveLength(7);
    expect(requested).toHaveLength(12);
    expect(
      requested.every((url) =>
        [
          ...new Set([
            "https://mstdn.jp/api/v2/instance",
            "https://fedibird.com/api/v2/instance",
            "https://best-friends.chat/api/v2/instance",
            "https://misskey.io/api/meta",
            "https://nijimiss.moe/api/meta",
            "https://misskey.design/api/meta",
            "https://sushi.ski/api/meta",
          ]),
        ].includes(url),
      ),
    ).toBe(true);
    expect(mastodon).toMatchObject({
      activeMonth: 1234,
      approvalRequired: true,
      description: "日本語の 汎用 サーバー & community",
      status: "open",
    });
    expect(creative).toMatchObject({
      purposes: ["creative"],
      status: "open",
    });
    expect(payload.servers.find((server) => server.domain === "fedibird.com")?.status).toBe(
      "unavailable",
    );
  });
});
