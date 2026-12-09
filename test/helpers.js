import { SELF } from "cloudflare:test";

const ORIGIN = "https://chathouz.test";
let accountCounter = 0;

export async function raw(path, { method = "GET", body, user, headers } = {}) {
  const requestHeaders = new Headers(headers || {});
  if (user) {
    requestHeaders.set("x-user-id", user.id);
    requestHeaders.set("authorization", "Bearer " + user.token);
  }
  if (body !== undefined && !requestHeaders.has("content-type")) {
    requestHeaders.set("content-type", "application/json");
  }
  const response = await SELF.fetch(ORIGIN + path, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  let parsed = null;
  try {
    parsed = await response.json();
  } catch {
    parsed = null;
  }
  return { response, status: response.status, body: parsed };
}

export async function api(path, options) {
  const result = await raw(path, options);
  if (!result.response.ok) {
    throw new Error("API " + options?.method + " " + path + " -> " + result.status + " " + JSON.stringify(result.body));
  }
  return result.body;
}

export async function createAccount({ name, password = "motdepasse123" } = {}) {
  accountCounter += 1;
  const displayName = name || "Test " + accountCounter + "-" + Math.random().toString(36).slice(2, 7);
  const body = await api("/api/users", { method: "POST", body: { name: displayName, password } });
  return { id: body.id, token: body.token, name: body.name, password, recoveryKey: body.recoveryKey };
}

export async function createAnonymousAccount() {
  return api("/api/users", { method: "POST", body: {} });
}

export async function makeFriends(first, second) {
  const created = await api("/api/friend-requests", {
    method: "POST",
    user: first,
    body: { to: second.id }
  });
  await api("/api/friend-requests/" + created.request.id + "/accept", {
    method: "POST",
    user: second,
    body: {}
  });
  return created.request.id;
}

export async function sendMessage(from, to, content, extra = {}) {
  const body = await api("/api/messages", {
    method: "POST",
    user: from,
    body: { to: to.id, type: "text", content, ...extra }
  });
  return body.message;
}

export { ORIGIN };
