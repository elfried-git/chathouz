const productionUrl = "https://chathouz.trouvix-grille.workers.dev";
const serverUrl = process.env.CHATHOUZ_NATIVE_URL || productionUrl;

export default {
  appId: "app.chathouz.mobile",
  appName: "Chathouz",
  webDir: "public",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://")
  }
};
