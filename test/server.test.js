"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createServer } = require("../server");

test("les comptes inscrits peuvent échanger des messages authentifiés", async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "chathouz-test-"));
  const dataFile = path.join(directory, "store.json");
  let currentTime = Date.now();
  const clock = () => currentTime;
  const servers = [createServer({ dataFile, now: clock })];
  const server = servers[0];
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    for (const activeServer of servers) {
      await new Promise((resolve, reject) => activeServer.close((error) => error ? reject(error) : resolve()));
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const origin = "http://127.0.0.1:" + server.address().port;
  async function request(route, options) {
    const response = await fetch(origin + route, options);
    return { status: response.status, body: await response.json() };
  }
  async function register() {
    const result = await request("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    assert.equal(result.status, 201);
    assert.match(result.body.id, /^CH-[A-Z0-9]{6}$/);
    assert.ok(result.body.token);
    assert.equal(result.body.needsOnboarding, true);
    return result.body;
  }
  function authHeaders(user) {
    return {
      "Content-Type": "application/json",
      "X-User-Id": user.id,
      Authorization: "Bearer " + user.token
    };
  }

  const homepage = await fetch(origin + "/");
  assert.equal(homepage.status, 200);
  assert.match(await homepage.text(), /Chathouz/);
  assert.equal(homepage.headers.get("cross-origin-opener-policy"), "same-origin");
  assert.equal(homepage.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.equal(homepage.headers.get("permissions-policy"), "camera=(), microphone=(self), geolocation=()");
  assert.equal(homepage.headers.get("x-permitted-cross-domain-policies"), "none");
  assert.match(homepage.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  const chatPattern = await fetch(origin + "/chat-pattern.svg");
  assert.equal(chatPattern.status, 200);
  assert.match(chatPattern.headers.get("content-type"), /image\/svg\+xml/);
  const logo = await fetch(origin + "/logo.svg");
  assert.equal(logo.status, 200);
  assert.match(logo.headers.get("content-type"), /image\/svg\+xml/);

  const alice = await register();
  const bob = await register();
  const carol = await register();
  assert.notEqual(alice.id, bob.id);

  const unauthorized = await request("/api/me");
  assert.equal(unauthorized.status, 401);
  const unauthenticatedSuggestions = await request("/api/friend-requests");
  assert.equal(unauthenticatedSuggestions.status, 401);

  const defaultProfile = await request("/api/me", { headers: authHeaders(alice) });
  assert.equal(defaultProfile.body.name, "Mon espace");
  assert.equal(defaultProfile.body.needsOnboarding, true);
  const emptyName = await request("/api/me", {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ name: "   " })
  });
  assert.equal(emptyName.status, 400);
  const renamedProfile = await request("/api/me", {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ name: "  Amélie   Martin  " })
  });
  assert.equal(renamedProfile.status, 200);
  assert.equal(renamedProfile.body.name, "Amélie Martin");
  assert.equal(renamedProfile.body.needsOnboarding, false);
  const namedCarol = await request("/api/me", {
    method: "PATCH",
    headers: authHeaders(carol),
    body: JSON.stringify({ name: "Camille Laurent" })
  });
  assert.equal(namedCarol.status, 200);
  const aliceSuggestions = await request("/api/friend-requests", { headers: authHeaders(alice) });
  assert.deepEqual(aliceSuggestions.body.suggestions, [{
    id: carol.id,
    name: "Camille Laurent",
    mutualFriends: 0
  }]);

  const foundContact = await request("/api/users/" + bob.id, { headers: authHeaders(alice) });
  assert.equal(foundContact.status, 200);
  assert.equal(foundContact.body.id, bob.id);
  assert.equal(foundContact.body.name, "Contact " + bob.id.slice(-4));
  const foundRenamedContact = await request("/api/users/" + alice.id, { headers: authHeaders(bob) });
  assert.equal(foundRenamedContact.body.name, "Amélie Martin");

  const blockedMessage = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id, type: "text", content: "Bonjour 👋" })
  });
  assert.equal(blockedMessage.status, 403);
  const blockedInbox = await request("/api/messages?with=" + alice.id, {
    headers: authHeaders(bob)
  });
  assert.equal(blockedInbox.status, 403);

  const createdRequest = await request("/api/friend-requests", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id })
  });
  assert.equal(createdRequest.status, 201);
  assert.equal(createdRequest.body.request.userId, bob.id);
  assert.equal(createdRequest.body.request.name, "Contact " + bob.id.slice(-4));

  const aliceRequests = await request("/api/friend-requests", { headers: authHeaders(alice) });
  assert.equal(aliceRequests.body.outgoing.length, 1);
  assert.equal(aliceRequests.body.incoming.length, 0);
  const bobRequests = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(bobRequests.body.incoming.length, 1);
  assert.equal(bobRequests.body.incoming[0].userId, alice.id);
  assert.equal(bobRequests.body.incoming[0].name, "Amélie Martin");
  assert.equal(bobRequests.body.suggestions.some((suggestion) => suggestion.id === alice.id), false);
  assert.equal(bobRequests.body.suggestions.some((suggestion) => suggestion.id === carol.id), true);

  const duplicateRequest = await request("/api/friend-requests", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id })
  });
  assert.equal(duplicateRequest.status, 409);

  const cancelByRecipient = await request("/api/friend-requests/" + createdRequest.body.request.id, {
    method: "DELETE",
    headers: authHeaders(bob)
  });
  assert.equal(cancelByRecipient.status, 404);
  const cancelledRequest = await request("/api/friend-requests/" + createdRequest.body.request.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(cancelledRequest.status, 200);
  const afterCancelAlice = await request("/api/friend-requests", { headers: authHeaders(alice) });
  assert.equal(afterCancelAlice.body.outgoing.length, 0);
  const afterCancelBob = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(afterCancelBob.body.incoming.length, 0);
  const cancelAgain = await request("/api/friend-requests/" + createdRequest.body.request.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(cancelAgain.status, 404);

  const recreatedRequest = await request("/api/friend-requests", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id })
  });
  assert.equal(recreatedRequest.status, 201);

  const approved = await request(
    "/api/friend-requests/" + recreatedRequest.body.request.id + "/accept",
    { method: "POST", headers: authHeaders(bob), body: "{}" }
  );
  assert.equal(approved.status, 200);
  assert.equal(approved.body.status, "accepted");
  const cancelApproved = await request("/api/friend-requests/" + recreatedRequest.body.request.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(cancelApproved.status, 409);

  const avatarData = "data:image/jpeg;base64,Zm9v";
  const uploadedAvatar = await request("/api/me/avatar", {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ avatar: avatarData })
  });
  assert.equal(uploadedAvatar.status, 200);
  assert.equal(uploadedAvatar.body.avatar, avatarData);
  assert.ok(uploadedAvatar.body.avatarVersion);
  const ownProfileWithAvatar = await request("/api/me", { headers: authHeaders(alice) });
  assert.equal(ownProfileWithAvatar.body.avatar, avatarData);
  const friendProfileWithAvatar = await request("/api/users/" + alice.id, { headers: authHeaders(bob) });
  assert.equal(friendProfileWithAvatar.body.avatar, avatarData);
  assert.equal(friendProfileWithAvatar.body.avatarVersion, uploadedAvatar.body.avatarVersion);
  const privateAvatar = await request("/api/users/" + alice.id, { headers: authHeaders(carol) });
  assert.equal(privateAvatar.body.avatar, null);
  assert.equal(privateAvatar.body.avatarVersion, null);
  const publicSuggestion = await request("/api/friend-requests", { headers: authHeaders(carol) });
  const aliceSuggestion = publicSuggestion.body.suggestions.find((suggestion) => suggestion.id === alice.id);
  assert.equal(aliceSuggestion.name, "Amélie Martin");
  assert.equal(Object.hasOwn(aliceSuggestion, "avatar"), false);
  const avatarVersionInFriendList = await request("/api/friend-requests", { headers: authHeaders(bob) });
  const aliceInFriendList = avatarVersionInFriendList.body.friends.find((friend) => friend.id === alice.id);
  assert.equal(aliceInFriendList.avatarVersion, uploadedAvatar.body.avatarVersion);
  assert.equal(Object.hasOwn(aliceInFriendList, "avatar"), false);
  const invalidAvatar = await request("/api/me/avatar", {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ avatar: "data:image/png;base64,Zm9v" })
  });
  assert.equal(invalidAvatar.status, 400);

  const acceptedFriends = await request("/api/friend-requests", { headers: authHeaders(alice) });
  assert.ok(acceptedFriends.body.friends.some((friend) => friend.id === bob.id));
  assert.equal(acceptedFriends.body.friends.find((friend) => friend.id === bob.id).isOnline, false);
  const bobFriends = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.ok(bobFriends.body.friends.some((friend) => friend.id === alice.id));
  assert.equal(bobFriends.body.friends.find((friend) => friend.id === alice.id).name, "Amélie Martin");
  assert.equal(bobFriends.body.friends.find((friend) => friend.id === alice.id).isOnline, false);

  const unauthenticatedPresence = await request("/api/presence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
  assert.equal(unauthenticatedPresence.status, 401);
  const heartbeat = await request("/api/presence", {
    method: "POST",
    headers: authHeaders(alice),
    body: "{}"
  });
  assert.equal(heartbeat.status, 200);
  const onlineFriends = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(onlineFriends.body.friends.find((friend) => friend.id === alice.id).isOnline, true);
  const visibleToFriend = await request("/api/users/" + alice.id, { headers: authHeaders(bob) });
  assert.equal(visibleToFriend.body.isOnline, true);
  const hiddenFromNonFriend = await request("/api/users/" + alice.id, { headers: authHeaders(carol) });
  assert.equal(hiddenFromNonFriend.body.isOnline, false);

  const renamedAgain = await request("/api/me", {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ name: "Amélie Dupont" })
  });
  assert.equal(renamedAgain.body.name, "Amélie Dupont");
  const updatedBobFriends = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(updatedBobFriends.body.friends.find((friend) => friend.id === alice.id).name, "Amélie Dupont");

  const sent = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id, type: "text", content: "Bonjour 👋" })
  });
  assert.equal(sent.status, 201);
  assert.equal(sent.body.message.from, alice.id);

  const photo = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(bob),
    body: JSON.stringify({ to: alice.id, type: "image", content: "data:image/jpeg;base64,aGVsbG8=" })
  });
  assert.equal(photo.status, 201);

  const wave = Buffer.alloc(46);
  wave.write("RIFF", 0);
  wave.writeUInt32LE(wave.length - 8, 4);
  wave.write("WAVEfmt ", 8);
  wave.writeUInt32LE(16, 16);
  wave.writeUInt16LE(1, 20);
  wave.writeUInt16LE(1, 22);
  wave.writeUInt32LE(24000, 24);
  wave.writeUInt32LE(48000, 28);
  wave.writeUInt16LE(2, 32);
  wave.writeUInt16LE(16, 34);
  wave.write("data", 36);
  wave.writeUInt32LE(2, 40);
  const voiceContent = "data:audio/wav;base64," + wave.toString("base64");
  const voice = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({
      to: bob.id,
      type: "audio",
      content: voiceContent
    })
  });
  assert.equal(voice.status, 201);
  assert.equal(voice.body.message.content, voiceContent);

  const unreadBeforeOpening = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(unreadBeforeOpening.body.friends.find((friend) => friend.id === alice.id).unreadCount, 2);
  const removedVoice = await request("/api/messages/" + voice.body.message.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(removedVoice.status, 200);
  const unreadAfterDeleting = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(unreadAfterDeleting.body.friends.find((friend) => friend.id === alice.id).unreadCount, 1);
  const updatedInbox = await request("/api/messages?with=" + alice.id, { headers: authHeaders(bob) });
  assert.ok(Number.isSafeInteger(updatedInbox.body.cursor), JSON.stringify(updatedInbox.body));
  assert.deepEqual(updatedInbox.body.messages.map((message) => message.type), ["text", "image"]);
  assert.equal(Object.hasOwn(updatedInbox.body.messages[0], "readBy"), false);
  const unreadAfterOpening = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(unreadAfterOpening.body.friends.find((friend) => friend.id === alice.id).unreadCount, 0);

  const edited = await request("/api/messages/" + sent.body.message.id, {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ content: "Bonjour modifié 👋" })
  });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.message.content, "Bonjour modifié 👋");
  assert.equal(edited.body.message.createdAt, sent.body.message.createdAt);
  assert.ok(edited.body.message.updatedAt);
  const liveEdit = await request(
    "/api/messages?with=" + alice.id + "&afterRevision=" + updatedInbox.body.cursor,
    { headers: authHeaders(bob) }
  );
  assert.equal(liveEdit.status, 200, JSON.stringify(liveEdit.body));
  assert.equal(liveEdit.body.messages.length, 1);
  assert.equal(liveEdit.body.messages[0].content, "Bonjour modifié 👋");

  const deletedText = await request("/api/messages/" + sent.body.message.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(deletedText.status, 200);
  const liveDeletion = await request(
    "/api/messages?with=" + alice.id + "&afterRevision=" + liveEdit.body.cursor,
    { headers: authHeaders(bob) }
  );
  assert.deepEqual(liveDeletion.body.messages, [{ id: sent.body.message.id, deleted: true }]);
  const inboxAfterDeletion = await request("/api/messages?with=" + alice.id, { headers: authHeaders(bob) });
  assert.deepEqual(inboxAfterDeletion.body.messages.map((message) => message.id), [photo.body.message.id]);
  const deniedEdit = await request("/api/messages/" + photo.body.message.id, {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ content: "Pas mon message" })
  });
  assert.equal(deniedEdit.status, 404);

  const retainedMessage = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: bob.id, type: "text", content: "À conserver" })
  });
  assert.equal(retainedMessage.status, 201);
  currentTime = Date.parse(retainedMessage.body.message.createdAt) + 20 * 60 * 1000;
  const editAtDeadline = await request("/api/messages/" + retainedMessage.body.message.id, {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ content: "Modifié à la limite" })
  });
  assert.equal(editAtDeadline.status, 200);
  currentTime += 1;
  const expiredEdit = await request("/api/messages/" + retainedMessage.body.message.id, {
    method: "PATCH",
    headers: authHeaders(alice),
    body: JSON.stringify({ content: "Trop tard" })
  });
  assert.equal(expiredEdit.status, 409);
  const expiredDelete = await request("/api/messages/" + retainedMessage.body.message.id, {
    method: "DELETE",
    headers: authHeaders(alice)
  });
  assert.equal(expiredDelete.status, 409);

  const refreshedHeartbeat = await request("/api/presence", {
    method: "POST",
    headers: authHeaders(alice),
    body: "{}"
  });
  assert.equal(refreshedHeartbeat.status, 200);
  const beforePresenceExpiry = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(beforePresenceExpiry.body.friends.find((friend) => friend.id === alice.id).isOnline, true);
  currentTime += 30 * 1000 + 1;
  const afterPresenceExpiry = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.equal(afterPresenceExpiry.body.friends.find((friend) => friend.id === alice.id).isOnline, false);

  const rejectedRequest = await request("/api/friend-requests", {
    method: "POST",
    headers: authHeaders(bob),
    body: JSON.stringify({ to: carol.id })
  });
  assert.equal(rejectedRequest.status, 201);
  const carolRequests = await request("/api/friend-requests", { headers: authHeaders(carol) });
  assert.equal(carolRequests.body.incoming.length, 1);
  const rejected = await request(
    "/api/friend-requests/" + rejectedRequest.body.request.id + "/reject",
    { method: "POST", headers: authHeaders(carol), body: "{}" }
  );
  assert.equal(rejected.status, 200);
  assert.equal(rejected.body.status, "rejected");
  const stillAvailable = await request("/api/friend-requests", { headers: authHeaders(carol) });
  assert.equal(stillAvailable.body.incoming.length, 1);
  assert.equal(stillAvailable.body.incoming[0].status, "rejected");

  const rejectedAgain = await request("/api/friend-requests", {
    method: "POST",
    headers: authHeaders(bob),
    body: JSON.stringify({ to: carol.id })
  });
  assert.equal(rejectedAgain.status, 403);
  const blockedConversation = await request("/api/messages?with=" + carol.id, {
    headers: authHeaders(bob)
  });
  assert.equal(blockedConversation.status, 403);

  const approvedAfterRejecting = await request(
    "/api/friend-requests/" + rejectedRequest.body.request.id + "/accept",
    { method: "POST", headers: authHeaders(carol), body: "{}" }
  );
  assert.equal(approvedAfterRejecting.status, 200);
  assert.equal(approvedAfterRejecting.body.status, "accepted");
  const acceptedAfterRejecting = await request("/api/friend-requests", { headers: authHeaders(carol) });
  assert.equal(acceptedAfterRejecting.body.incoming.length, 0);
  assert.ok(acceptedAfterRejecting.body.friends.some((friend) => friend.id === bob.id));
  const senderFriends = await request("/api/friend-requests", { headers: authHeaders(bob) });
  assert.ok(senderFriends.body.friends.some((friend) => friend.id === carol.id));
  const mutualSuggestions = await request("/api/friend-requests", { headers: authHeaders(alice) });
  assert.equal(
    mutualSuggestions.body.suggestions.find((suggestion) => suggestion.id === carol.id).mutualFriends,
    1
  );
  const messageAfterApproval = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(bob),
    body: JSON.stringify({ to: carol.id, type: "text", content: "Merci pour ton approbation." })
  });
  assert.equal(messageAfterApproval.status, 201);

  const unknownRecipient = await request("/api/messages", {
    method: "POST",
    headers: authHeaders(alice),
    body: JSON.stringify({ to: "CH-AAAAAA", type: "text", content: "Salut" })
  });
  assert.equal(unknownRecipient.status, 404);

  const restoredServer = createServer({ dataFile, now: clock });
  servers.push(restoredServer);
  await new Promise((resolve) => restoredServer.listen(0, "127.0.0.1", resolve));
  const restoredOrigin = "http://127.0.0.1:" + restoredServer.address().port;
  const persistedInbox = await fetch(restoredOrigin + "/api/messages?with=" + alice.id, {
    headers: authHeaders(bob)
  });
  const persistedBody = await persistedInbox.json();
  assert.equal(persistedInbox.status, 200);
  assert.equal(persistedBody.messages.length, 2);
  assert.deepEqual(persistedBody.messages.map((message) => message.type), ["image", "text"]);
  const persistedProfile = await fetch(restoredOrigin + "/api/me", { headers: authHeaders(alice) });
  const persistedProfileBody = await persistedProfile.json();
  assert.equal(persistedProfile.status, 200);
  assert.equal(persistedProfileBody.name, "Amélie Dupont");
  assert.equal(persistedProfileBody.avatar, avatarData);
  assert.equal(persistedProfileBody.needsOnboarding, false);
  const presenceAfterRestart = await fetch(restoredOrigin + "/api/users/" + alice.id, {
    headers: authHeaders(bob)
  });
  assert.equal((await presenceAfterRestart.json()).isOnline, false);
});

test("un compte avec identifiant unique reste accessible après changement de navigateur, téléphone ou récupération", async (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "chathouz-auth-test-"));
  const dataFile = path.join(directory, "store.json");
  let currentTime = Date.now();
  const clock = () => currentTime;
  const servers = [createServer({ dataFile, now: clock })];
  await new Promise((resolve) => servers[0].listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    for (const activeServer of servers) {
      await new Promise((resolve, reject) => activeServer.close((error) => error ? reject(error) : resolve()));
    }
    fs.rmSync(directory, { recursive: true, force: true });
  });

  const origin = "http://127.0.0.1:" + servers[0].address().port;
  async function request(route, options, baseOrigin = origin) {
    const response = await fetch(baseOrigin + route, options);
    return { status: response.status, body: await response.json() };
  }
  function authHeaders(session) {
    return {
      "Content-Type": "application/json",
      "X-User-Id": session.id,
      Authorization: "Bearer " + session.token
    };
  }

  // Validation de création permanente
  const shortPassword = await request("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Léo", password: "123" })
  });
  assert.equal(shortPassword.status, 400);

  const created = await request("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Léo", password: "secret-password" })
  });
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^CH-[A-Z0-9]{6}$/);
  assert.equal(created.body.name, "Léo");
  assert.equal(created.body.needsOnboarding, false);
  assert.equal(created.body.hasPassword, true);
  assert.match(created.body.recoveryKey, /^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/);

  const phone1 = { id: created.body.id, token: created.body.token };

  // Tentative de connexion depuis un second appareil alors que phone1 est connecté -> BLOQUÉE (409)
  const blockedWhileConnected = await request("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1"
    },
    body: JSON.stringify({ id: created.body.id.toLowerCase(), password: "secret-password" })
  });
  assert.equal(blockedWhileConnected.status, 409);

  // L'appareil déjà connecté (phone1) reçoit l'alerte de sécurité sur son heartbeat
  const presenceWithAlert = await request("/api/presence", {
    method: "POST",
    headers: authHeaders(phone1),
    body: "{}"
  });
  assert.equal(presenceWithAlert.status, 200);
  assert.equal(presenceWithAlert.body.securityAlert.device, "Safari sur iOS");

  const meWithAlert = await request("/api/me", { headers: authHeaders(phone1) });
  assert.equal(meWithAlert.status, 200);
  assert.equal(meWithAlert.body.lastBlockedAttempt.device, "Safari sur iOS");

  // Déconnexion explicite de phone1 -> phone2 peut se connecter immédiatement (0 seconde d'attente)
  const logoutPhone1 = await request("/api/auth/logout", {
    method: "POST",
    headers: authHeaders(phone1),
    body: "{}"
  });
  assert.equal(logoutPhone1.status, 200);
  assert.equal((await request("/api/me", { headers: authHeaders(phone1) })).status, 401);

  const phone2Login = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id.toLowerCase(), password: "secret-password" })
  });
  assert.equal(phone2Login.status, 200);
  assert.equal(phone2Login.body.id, created.body.id);
  assert.equal(phone2Login.body.name, "Léo");
  assert.notEqual(phone2Login.body.token, phone1.token);

  const phone2 = { id: phone2Login.body.id, token: phone2Login.body.token };

  // phone3 bloqué pendant que phone2 est actif (< 45s)
  currentTime += 20 * 1000;
  const blockedDuringActiveWindow = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "secret-password" })
  });
  assert.equal(blockedDuringActiveWindow.status, 409);

  // Si phone2 est fermé sans déconnexion (> 45s d'inactivité), phone3 peut reprendre le compte et invalide phone2
  currentTime += 45 * 1000 + 1;
  const phone3Takeover = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "secret-password" })
  });
  assert.equal(phone3Takeover.status, 200);
  assert.equal(phone3Takeover.body.replacedInactiveSession, true);
  assert.equal((await request("/api/me", { headers: authHeaders(phone2) })).status, 401);
  const phone3 = { id: phone3Takeover.body.id, token: phone3Takeover.body.token };
  assert.equal((await request("/api/me", { headers: authHeaders(phone3) })).status, 200);

  // Limitation des tentatives de connexion puis réinitialisation après 15 minutes
  for (let attempt = 0; attempt < 5; attempt++) {
    const failed = await request("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: created.body.id, password: "wrong-password" })
    });
    assert.equal(failed.status, 401);
  }
  const locked = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "secret-password" })
  });
  assert.equal(locked.status, 429);

  currentTime += 15 * 60 * 1000 + 1;
  const unlocked = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "secret-password" })
  });
  assert.equal(unlocked.status, 200);
  assert.equal((await request("/api/me", { headers: authHeaders(phone3) })).status, 401);
  const phone3b = { id: unlocked.body.id, token: unlocked.body.token };

  // Régénération de la clé de secours
  const regen = await request("/api/me/recovery-key", {
    method: "POST",
    headers: authHeaders(phone3b),
    body: JSON.stringify({ password: "secret-password" })
  });
  assert.equal(regen.status, 200);
  assert.notEqual(regen.body.recoveryKey, created.body.recoveryKey);

  // L'ancienne clé ne fonctionne plus
  const oldRecovery = await request("/api/auth/recover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: created.body.id,
      recoveryKey: created.body.recoveryKey,
      newPassword: "new-password-1"
    })
  });
  assert.equal(oldRecovery.status, 401);

  // La nouvelle clé récupère immédiatement le compte même si phone3b est connecté, et révoque phone3b
  const recovered = await request("/api/auth/recover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: created.body.id,
      recoveryKey: regen.body.recoveryKey.toLowerCase().replace(/-/g, " "),
      newPassword: "new-password-2"
    })
  });
  assert.equal(recovered.status, 200);
  assert.notEqual(recovered.body.recoveryKey, regen.body.recoveryKey);
  assert.equal((await request("/api/me", { headers: authHeaders(phone3b) })).status, 401);
  const phone4 = { id: recovered.body.id, token: recovered.body.token };
  assert.equal((await request("/api/me", { headers: authHeaders(phone4) })).status, 200);

  // Compte legacy (créé sans mot de passe) qui ajoute ensuite un mot de passe
  const legacy = await request("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}"
  });
  assert.equal(legacy.status, 201);
  assert.equal(legacy.body.hasPassword, false);
  const setPwd = await request("/api/me/password", {
    method: "PATCH",
    headers: authHeaders(legacy.body),
    body: JSON.stringify({ newPassword: "legacy-password" })
  });
  assert.equal(setPwd.status, 200);
  assert.equal(setPwd.body.hasPassword, true);
  assert.match(setPwd.body.recoveryKey, /^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/);

  // Redémarrage du serveur : phone4 reste connecté et bloque une autre connexion tant qu'il est actif
  const restartedServer = createServer({ dataFile, now: clock });
  servers.push(restartedServer);
  await new Promise((resolve) => restartedServer.listen(0, "127.0.0.1", resolve));
  const restartedOrigin = "http://127.0.0.1:" + restartedServer.address().port;

  assert.equal((await request("/api/me", { headers: authHeaders(phone4) }, restartedOrigin)).status, 200);
  const blockedAfterRestart = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "new-password-2" })
  }, restartedOrigin);
  assert.equal(blockedAfterRestart.status, 409);

  // Déconnexion de phone4 puis reconnexion sur un autre appareil
  const logoutPhone4 = await request("/api/auth/logout", {
    method: "POST",
    headers: authHeaders(phone4),
    body: "{}"
  }, restartedOrigin);
  assert.equal(logoutPhone4.status, 200);
  assert.equal((await request("/api/me", { headers: authHeaders(phone4) }, restartedOrigin)).status, 401);

  const afterRestartLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: created.body.id, password: "new-password-2" })
  }, restartedOrigin);
  assert.equal(afterRestartLogin.status, 200);
  assert.equal(afterRestartLogin.body.name, "Léo");

  // Compte legacy préexistant (tokenHash uniquement) chargé depuis store.json
  const crypto = require("node:crypto");
  const legacyToken = crypto.randomBytes(32).toString("base64url");
  const legacyStoreFile = path.join(directory, "legacy-store.json");
  fs.writeFileSync(legacyStoreFile, JSON.stringify({
    users: {
      "CH-LEG123": {
        tokenHash: crypto.createHash("sha256").update(legacyToken).digest("hex"),
        createdAt: "2026-12-03T00:00:00.000Z",
        name: "Ancien Compte",
        onboardingComplete: true
      }
    },
    friendRequests: [],
    messages: [],
    messageRevision: 0
  }));
  const legacyServer = createServer({ dataFile: legacyStoreFile, now: clock });
  servers.push(legacyServer);
  await new Promise((resolve) => legacyServer.listen(0, "127.0.0.1", resolve));
  const legacyOrigin = "http://127.0.0.1:" + legacyServer.address().port;
  const legacySession = { id: "CH-LEG123", token: legacyToken };

  const legacyMe = await request("/api/me", { headers: authHeaders(legacySession) }, legacyOrigin);
  assert.equal(legacyMe.status, 200);
  assert.equal(legacyMe.body.hasPassword, false);

  const legacySetPwd = await request("/api/me/password", {
    method: "PATCH",
    headers: authHeaders(legacySession),
    body: JSON.stringify({ newPassword: "ancien-mot-de-passe" })
  }, legacyOrigin);
  assert.equal(legacySetPwd.status, 200);
  assert.equal(legacySetPwd.body.hasPassword, true);
  assert.match(legacySetPwd.body.recoveryKey, /^[A-Z0-9]{4}(?:-[A-Z0-9]{4}){3}$/);

  const legacyChangeViaPost = await request("/api/me/password", {
    method: "POST",
    headers: authHeaders(legacySession),
    body: JSON.stringify({
      currentPassword: "ancien-mot-de-passe",
      newPassword: "nouveau-mot-de-passe"
    })
  }, legacyOrigin);
  assert.equal(legacyChangeViaPost.status, 200);

  // Tant que legacySession est connecté, une autre connexion est bloquée (409)
  const blockedLegacyLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "CH-LEG123", password: "nouveau-mot-de-passe" })
  }, legacyOrigin);
  assert.equal(blockedLegacyLogin.status, 409);

  // Après déconnexion de legacySession, la connexion sur un autre appareil réussit (200)
  assert.equal((await request("/api/auth/logout", {
    method: "POST",
    headers: authHeaders(legacySession),
    body: "{}"
  }, legacyOrigin)).status, 200);

  const legacyLogin = await request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: "CH-LEG123", password: "nouveau-mot-de-passe" })
  }, legacyOrigin);
  assert.equal(legacyLogin.status, 200);
  assert.equal(legacyLogin.body.name, "Ancien Compte");

  // Déconnexion simple de cette session uniquement
  const logoutSingle = await request("/api/auth/logout", {
    method: "POST",
    headers: authHeaders(afterRestartLogin.body),
    body: "{}"
  }, restartedOrigin);
  assert.equal(logoutSingle.status, 200);
  assert.equal((await request("/api/me", { headers: authHeaders(afterRestartLogin.body) }, restartedOrigin)).status, 401);
});
