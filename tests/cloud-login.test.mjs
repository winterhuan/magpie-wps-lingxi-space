import assert from "node:assert/strict";
import { test } from "node:test";
import { _internal } from "../index.mjs";

const SID = "V02S" + "a".repeat(28);
const COOKIE = `wps_sid=${SID}; uid=fixture-user`;
const nativeFetch = globalThis.fetch;

const hooks = {
  loader: async () => ({ baseURL: "https://lingxi.wps.cn/api" }),
  usage: async () => ({ balance: "fixture" }),
  refresh: async () => ({ accountId: "fixture-user" }),
  checkin: async () => ({ outcome: "done" }),
  models: async () => ({ "fixture-model": { name: "Fixture" } }),
};
function upstreamPlugin() {
  return {
    provider: { id: "wps-lingxi", models: hooks.models },
    auth: {
      provider: "wps-lingxi", ...hooks,
      methods: [{
        type: "oauth", label: "粘贴 Cookie 登录（wps_sid）",
        prompts: [{ type: "text", key: "cookie", validate(value) { return /wps_sid=.{16}/.test(value) ? undefined : "wps_sid 无效"; } }],
        async authorize({ cookie }) {
          if (this.prompts[0].validate(cookie)) throw new Error("wps_sid 无效");
          return { async callback() {
            const hosts = ["https://lingxi.wps.cn", "https://lingxi.kdocs.cn"];
            const responses = await Promise.all(hosts.map(host => fetch(host + "/api/public/v1/account/profile", { headers: { Cookie: cookie } })));
            if (responses.every(response => !response.ok)) return { type: "failed", error: "Cookie 无效" };
            const sid = cookie.match(/wps_sid=([^;]+)/)[1];
            return { type: "success", cookie, access: sid, refresh: "", accountId: "wps-fixture-user" };
          } };
        },
      }],
    },
  };
}
const plugin = () => _internal.adaptPlugin(upstreamPlugin());

test("hosted WPS login offers only the upstream validated Cookie flow", async () => {
  const instance = plugin();
  assert.equal(instance.auth.provider, "wps-lingxi");
  assert.equal(instance.auth.methods.length, 1);

  const method = instance.auth.methods[0];
  assert.match(method.label, /Cookie/);
  assert.equal(method.prompts[0].key, "cookie");
  assert.equal(method.prompts[0].type, "password");

  const requests = [];
  globalThis.fetch = async (url, init = {}) => {
    requests.push({ url: String(url), cookie: new Headers(init.headers).get("cookie") });
    return Response.json({ result: "ok", data: { id: "fixture-user", name: "Fixture" } });
  };
  try {
    const flow = await method.authorize({ cookie: COOKIE });
    const auth = await flow.callback();
    assert.equal(auth.type, "success");
    assert.equal(auth.cookie, COOKIE);
    assert.equal(auth.accountId, "wps-fixture-user");
    assert.equal(requests.length, 2);
    assert.ok(requests.every(request => request.url.endsWith("/api/public/v1/account/profile")));
    assert.ok(requests.every(request => request.cookie?.startsWith(COOKIE)));
  } finally { globalThis.fetch = nativeFetch; }
});

test("invalid Cookie is rejected and the upstream model, refresh and request hooks remain intact", async () => {
  const instance = plugin();
  for (const hook of ["loader", "usage", "refresh", "checkin"]) assert.equal(instance.auth[hook], hooks[hook]);
  assert.equal(instance.provider.models, hooks.models);
  globalThis.fetch = async () => Response.json({ result: "UserUnauthorized" }, { status: 401 });
  try {
    const flow = await instance.auth.methods[0].authorize({ cookie: COOKIE });
    assert.equal((await flow.callback()).type, "failed");
  } finally { globalThis.fetch = nativeFetch; }
});
