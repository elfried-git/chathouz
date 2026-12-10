export function getHub(env) {
  return env.REALTIME.getByName("global");
}

export function publishEvent(env, ctx, recipients, event, push = null) {
  const ids = Array.from(new Set((recipients || []).filter((id) => typeof id === "string" && id)));
  if (!ids.length) return;
  const promise = getHub(env).publish(ids, event, push).catch((error) => {
    console.error("Diffusion temps réel impossible.", error);
  });
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(promise);
  return promise;
}

export function revokeUserSockets(env, ctx, userId, reason) {
  const promise = getHub(env).revokeUser(userId, reason).catch((error) => {
    console.error("Révocation temps réel impossible.", error);
  });
  if (ctx && typeof ctx.waitUntil === "function") ctx.waitUntil(promise);
  return promise;
}
