import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { ORIGIN, api, createAccount, makeFriends, raw } from "./helpers.js";

const IMAGE = "data:image/jpeg;base64,/9j/2Q==";

describe("médias", () => {
  it("envoie une image, la sert avec signature et gère les plages", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const sent = await api("/api/messages", {
      method: "POST",
      user: alice,
      body: { to: bob.id, type: "image", content: IMAGE }
    });
    expect(sent.message.type).toBe("image");
    expect(sent.message.content).toMatch(/^\/media\/messages\//);

    const fetched = await SELF.fetch(ORIGIN + sent.message.content);
    expect(fetched.status).toBe(200);
    expect(fetched.headers.get("content-type")).toBe("image/jpeg");
    expect(fetched.headers.get("accept-ranges")).toBe("bytes");
    expect((await fetched.arrayBuffer()).byteLength).toBe(4);

    const ranged = await SELF.fetch(ORIGIN + sent.message.content, { headers: { range: "bytes=0-1" } });
    expect(ranged.status).toBe(206);
    expect(ranged.headers.get("content-range")).toBe("bytes 0-1/4");
    expect((await ranged.arrayBuffer()).byteLength).toBe(2);

    const tampered = await SELF.fetch(ORIGIN + sent.message.content.replace(/s=[^&]+$/, "s=invalide"));
    expect(tampered.status).toBe(403);
  });

  it("accepte une note vocale compressée avec sa durée et sa forme d’onde", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);

    const sent = await api("/api/messages", {
      method: "POST",
      user: alice,
      body: {
        to: bob.id,
        type: "audio",
        content: "data:audio/webm;codecs=opus;base64,GkXfow==",
        durationMs: 1200,
        waveform: [0.1, 0.8]
      }
    });
    expect(sent.message.type).toBe("audio");
    expect(sent.message.durationMs).toBe(1200);
    expect(sent.message.waveform).toEqual([0.1, 0.8]);

    const fetched = await SELF.fetch(ORIGIN + sent.message.content);
    expect(fetched.status).toBe(200);
    expect(fetched.headers.get("content-type")).toBe("audio/webm");
    expect((await fetched.arrayBuffer()).byteLength).toBe(4);

    const downloadAttempt = await SELF.fetch(ORIGIN + sent.message.content + "&download=1");
    expect(downloadAttempt.status).toBe(403);
  });

  it("met à jour l'avatar et le réserve aux amis", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    const stranger = await createAccount();
    await makeFriends(alice, bob);

    const updated = await api("/api/me/avatar", {
      method: "PATCH",
      user: alice,
      body: { avatar: IMAGE }
    });
    expect(updated.avatar).toMatch(/^\/media\/avatars\//);
    expect(updated.avatarVersion).toBeTruthy();

    const friendView = await api("/api/users/" + encodeURIComponent(alice.id), { user: bob });
    expect(friendView.avatar).toBeTruthy();
    expect(friendView.avatarVersion).toBe(updated.avatarVersion);

    const strangerView = await api("/api/users/" + encodeURIComponent(alice.id), { user: stranger });
    expect(strangerView.avatar).toBeNull();

    const me = await api("/api/me", { user: alice });
    expect(me.avatar).toBeTruthy();

    const media = await SELF.fetch(ORIGIN + updated.avatar);
    expect(media.status).toBe(200);
  });

  it("refuse un média lié à un message supprimé ou un lien non signé", async () => {
    const alice = await createAccount();
    const bob = await createAccount();
    await makeFriends(alice, bob);
    const sent = await api("/api/messages", {
      method: "POST",
      user: alice,
      body: { to: bob.id, type: "image", content: IMAGE }
    });

    await api("/api/messages/" + sent.message.id, { method: "DELETE", user: alice });
    const afterDelete = await SELF.fetch(ORIGIN + sent.message.content);
    expect([403, 404]).toContain(afterDelete.status);

    const unsigned = await raw("/media/messages/inexistant.jpg");
    expect(unsigned.status).toBe(403);
  });
});
