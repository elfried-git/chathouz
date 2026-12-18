(function () {
  "use strict";

  const platformName = navigator.userAgentData?.platform || navigator.platform || navigator.userAgent;
  const needsEmojiFont = /windows|linux|chrome ?os/i.test(platformName) && !/android/i.test(navigator.userAgent);
  if (needsEmojiFont) document.documentElement.classList.add("emoji-font-polyfill");

  const STORAGE_KEY = "chathouz-state-v1";
  const LAST_ACCOUNT_KEY = "chathouz-last-account-id";
  const COLORS = [
    "linear-gradient(135deg, #5b7fff, #3b82f6)",
    "linear-gradient(135deg, #ec4899, #f43f5e)",
    "linear-gradient(135deg, #8b5cf6, #06b6d4)",
    "linear-gradient(135deg, #10b981, #0ea5e9)",
    "linear-gradient(135deg, #f59e0b, #ef4444)",
    "linear-gradient(135deg, #6366f1, #a855f7)",
    "linear-gradient(135deg, #14b8a6, #22c55e)"
  ];
  const EMOJI_GROUPS = [
    { id: "smileys", icon: "😀", name: "Smileys", items: ["😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","🫠","😉","😊","😇","🥰","😍","🤩","😘","😗","☺️","😚","😙","🥲","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🫢","🫣","🤫","🤔","🫡","🤐","🤨","😐","😑","😶","🫥","😶‍🌫️","😏","😒","🙄","😬","😮‍💨","🤥","😌","😔","😪","🤤","😴","😷","🤒","🤕","🤢","🤮","🤧","🥵","🥶","🥴","😵","😵‍💫","🤯","🤠","🥳","🥸","😎","🤓","🧐","😕","🫤","😟","🙁","☹️","😮","😯","😲","😳","🥺","🥹","😦","😧","😨","😰","😥","😢","😭","😱","😖","😣","😞","😓","😩","😫","🥱","😤","😡","😠","🤬","😈","👿","💀","☠️","💩","🤡","👹","👺","👻","👽","👾","🤖","😺","😸","😹","😻","😼","😽","🙀","😿","😾"] },
    { id: "gestures", icon: "👋", name: "Gestes", items: ["👋","🤚","🖐️","✋","🖖","🫱","🫲","🫳","🫴","👌","🤌","🤏","✌️","🤞","🫰","🤟","🤘","🤙","👈","👉","👆","🖕","👇","☝️","🫵","👍","👎","✊","👊","🤛","🤜","👏","🙌","🫶","👐","🤲","🤝","🙏","✍️","💅","🤳","💪","🦾","🦿","🦵","🦶","👂","🦻","👃","🧠","🫀","🫁","🦷","🦴","👀","👁️","👅","👄","🫦","💋"] },
    { id: "people", icon: "🧑", name: "Personnes", items: ["👶","🧒","👦","👧","🧑","👱","👨","🧔","👩","🧓","👴","👵","🙍","🙎","🙅","🙆","💁","🙋","🧏","🙇","🤦","🤷","👮","🕵️","💂","🥷","👷","🫅","🤴","👸","👳","👲","🧕","🤵","👰","🤰","🫃","🫄","🤱","👼","🎅","🤶","🦸","🦹","🧙","🧚","🧛","🧜","🧝","🧞","🧟","🧌","💆","💇","🚶","🧍","🧎","🏃","💃","🕺","🕴️","👯","🧖","🧗","🤺","🏇","⛷️","🏂","🏌️","🏄","🚣","🏊","⛹️","🏋️","🚴","🚵","🤸","🤼","🤽","🤾","🤹","🧘","🛀","🛌"] },
    { id: "love", icon: "❤️", name: "Coeurs", items: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❤️‍🔥","❤️‍🩹","❣️","💕","💞","💓","💗","💖","💘","💝","💟","♥️","💌","💋","💯","💢","💥","💫","💦","💨","🕳️","💬","👁️‍🗨️","🗨️","🗯️","💭","💤"] },
    { id: "animals", icon: "🐶", name: "Animaux", items: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐻‍❄️","🐨","🐯","🦁","🐮","🐷","🐽","🐸","🐵","🙈","🙉","🙊","🐒","🐔","🐧","🐦","🐤","🐣","🐥","🦆","🦅","🦉","🦇","🐺","🐗","🐴","🦄","🐝","🪱","🐛","🦋","🐌","🐞","🐜","🪰","🪲","🪳","🦟","🦗","🕷️","🦂","🐢","🐍","🦎","🦖","🦕","🐙","🦑","🦐","🦞","🦀","🐡","🐠","🐟","🐬","🐳","🐋","🦈","🐊","🐅","🐆","🦓","🦍","🦧","🐘","🦛","🦏","🐪","🐫","🦒","🦘","🦬","🐃","🐂","🐄","🐎","🐖","🐏","🐑","🦙","🐐","🦌","🐕","🐩","🦮","🐕‍🦺","🐈","🐈‍⬛","🪶","🐓","🦃","🦤","🦚","🦜","🦢","🦩","🕊️","🐇","🦝","🦨","🦡","🦫","🦦","🦥","🐁","🐀","🐿️","🦔"] },
    { id: "food", icon: "🍔", name: "Nourriture", items: ["🍏","🍎","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🫐","🍈","🍒","🍑","🥭","🍍","🥥","🥝","🍅","🍆","🥑","🥦","🥬","🥒","🌶️","🫑","🌽","🥕","🫒","🧄","🧅","🥔","🍠","🥐","🥯","🍞","🥖","🥨","🧀","🥚","🍳","🧈","🥞","🧇","🥓","🥩","🍗","🍖","🦴","🌭","🍔","🍟","🍕","🫓","🥪","🥙","🧆","🌮","🌯","🫔","🥗","🥘","🫕","🥫","🍝","🍜","🍲","🍛","🍣","🍱","🥟","🦪","🍤","🍙","🍚","🍘","🍥","🥠","🥮","🍢","🍡","🍧","🍨","🍦","🥧","🧁","🍰","🎂","🍮","🍭","🍬","🍫","🍿","🍩","🍪","🌰","🥜","🍯","🥛","🍼","🫖","☕","🍵","🧃","🥤","🧋","🍶","🍺","🍻","🥂","🍷","🥃","🍸","🍹","🧉","🍾","🧊"] },
    { id: "activity", icon: "⚽", name: "Activités", items: ["⚽","🏀","🏈","⚾","🥎","🎾","🏐","🏉","🥏","🎱","🪀","🏓","🏸","🏒","🏑","🥍","🏏","🪃","🥅","⛳","🪁","🏹","🎣","🤿","🥊","🥋","🎽","🛹","🛼","🛷","⛸️","🥌","🎿","⛷️","🏂","🪂","🏋️","🤸","🤼","🤽","🤾","🤹","🧘","🏄","🏊","🤽","🚣","🧗","🚵","🚴","🏇","🧘","🎪","🎭","🎨","🎬","🎤","🎧","🎼","🎹","🥁","🪘","🎷","🎺","🪗","🎸","🪕","🎻","🎲","♟️","🎯","🎳","🎮","🎰","🧩"] },
    { id: "travel", icon: "🚗", name: "Voyages", items: ["🚗","🚕","🚙","🚌","🚎","🏎️","🚓","🚑","🚒","🚐","🛻","🚚","🚛","🚜","🦯","🦽","🦼","🛴","🚲","🛵","🏍️","🛺","🚨","🚔","🚍","🚘","🚖","🚡","🚠","🚟","🚃","🚋","🚞","🚝","🚄","🚅","🚈","🚂","🚆","🚇","🚊","🚉","✈️","🛫","🛬","🛩️","💺","🛰️","🚀","🛸","🚁","🛶","⛵","🚤","🛥️","🛳️","⛴️","🚢","⚓","🪝","⛽","🚧","🚦","🚥","🚏","🗺️","🗿","🗽","🗼","🏰","🏯","🏟️","🎡","🎢","🎠","⛲","⛱️","🏖️","🏝️","🏜️","🌋","⛰️","🏔️","🗻","🏕️","⛺","🏠","🏡","🏘️","🏚️","🏗️","🏭","🏢","🏬","🏣","🏤","🏥","🏦","🏨","🏪","🏫","🏩","💒","🏛️","⛪","🕌","🕍","🛕","🕋"] },
    { id: "objects", icon: "💡", name: "Objets", items: ["⌚","📱","📲","💻","⌨️","🖥️","🖨️","🖱️","🖲️","🕹️","🗜️","💽","💾","💿","📀","📼","📷","📸","📹","🎥","📽️","🎞️","📞","☎️","📟","📠","📺","📻","🎙️","🎚️","🎛️","🧭","⏱️","⏲️","⏰","🕰️","⌛","⏳","📡","🔋","🔌","💡","🔦","🕯️","🪔","🧯","🛢️","💸","💵","💴","💶","💷","🪙","💰","💳","💎","⚖️","🪜","🧰","🪛","🔧","🔨","⚒️","🛠️","⛏️","🪚","🔩","⚙️","🪤","🧱","⛓️","🧲","🔫","💣","🧨","🪓","🔪","🗡️","⚔️","🛡️","🚬","⚰️","🪦","⚱️","🏺","🔮","📿","🧿","💈","⚗️","🔭","🔬","🕳️","🩹","🩺","💊","💉","🩸","🧬","🦠","🧫","🧪","🌡️","🧹","🪠","🧺","🧻","🚽","🚰","🚿","🛁","🛀","🧴","🧷","🧸","🧵","🧶","🪢","🧩","🪆","🪅","🪩","🎁","🎈","🎀","🪄","🎊","🎉","🎎","🏮","🎐","🧧","✉️","📩","📨","📧","💌","📥","📤","📦","🏷️","🪧","📪","📫","📬","📭","📮","📯","📜","📃","📄","📑","🧾","📊","📈","📉","🗒️","🗓️","📆","📅","🗑️","📇","🗃️","🗳️","🗄️","📋","📁","📂","🗂️","🗞️","📰","📓","📔","📒","📕","📗","📘","📙","📚","📖","🔖","🧷","🔗","📎","🖇️","📐","📏","🧮","📌","📍","✂️","🖊️","🖋️","✒️","🖌️","🖍️","📝","✏️","🔍","🔎","🔏","🔐","🔒","🔓"] },
    { id: "symbols", icon: "🔣", name: "Symboles", items: ["❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖","💘","💝","☮️","✝️","☪️","🕉️","☸️","✡️","🔯","🕎","☯️","☦️","🛐","⛎","♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓","🆔","⚛️","🉑","☢️","☣️","📴","📳","🈶","🈚","🈸","🈺","🈷️","✴️","🆚","💮","🉐","㊙️","㊗️","🈴","🈵","🈹","🈲","🅰️","🅱️","🆎","🆑","🅾️","🆘","❌","⭕","🛑","⛔","📛","🚫","💯","💢","♨️","🚷","🚯","🚳","🚱","🔞","📵","🚭","❗","❕","❓","❔","‼️","⁉️","🔅","🔆","〽️","⚠️","🚸","🔱","⚜️","🔰","♻️","✅","🈯","💹","❇️","✳️","❎","🌐","💠","Ⓜ️","🌀","💤","🏧","🚾","♿","🅿️","🛗","🈳","🈂️","🛂","🛃","🛄","🛅","🚹","🚺","🚼","⚧️","🚻","🚮","🎦","📶","🈁","🔣","ℹ️","🔤","🔡","🔠","🆖","🆗","🆙","🆒","🆕","🆓","0️⃣","1️⃣","2️⃣","3️⃣","4️⃣","5️⃣","6️⃣","7️⃣","8️⃣","9️⃣","🔟","🔢","#️⃣","*️⃣","⏏️","▶️","⏸️","⏯️","⏹️","⏺️","⏭️","⏮️","⏩","⏪","⏫","⏬","◀️","🔼","🔽","➡️","⬅️","⬆️","⬇️","↗️","↘️","↙️","↖️","↕️","↔️","↪️","↩️","⤴️","⤵️","🔀","🔁","🔂","🔄","🔃","🎵","🎶","➕","➖","➗","✖️","🟰","♾️","💲","💱","™️","©️","®️","〰️","➰","➿","🔚","🔙","🔛","🔝","🔜","✔️","☑️","🔘","🔴","🟠","🟡","🟢","🔵","🟣","⚫","⚪","🟤","🔺","🔻","🔸","🔹","🔶","🔷","🔳","🔲","▪️","▫️","◾","◽","◼️","◻️","🟥","🟧","🟨","🟩","🟦","🟪","⬛","⬜","🟫"] },
    { id: "flags", icon: "🏁", name: "Drapeaux", items: ["🏁","🚩","🎌","🏴","🏳️","🏳️‍🌈","🏳️‍⚧️","🏴‍☠️","🇦🇫","🇿🇦","🇦🇱","🇩🇿","🇩🇪","🇦🇩","🇦🇴","🇦🇬","🇸🇦","🇦🇷","🇦🇲","🇦🇺","🇦🇹","🇦🇿","🇧🇸","🇧🇭","🇧🇩","🇧🇧","🇧🇪","🇧🇿","🇧🇯","🇧🇹","🇧🇾","🇲🇲","🇧🇴","🇧🇦","🇧🇼","🇧🇷","🇧🇳","🇧🇬","🇧🇫","🇧🇮","🇰🇭","🇨🇲","🇨🇦","🇨🇻","🇨🇫","🇨🇱","🇨🇳","🇨🇾","🇨🇴","🇰🇲","🇨🇬","🇨🇩","🇰🇷","🇰🇵","🇨🇷","🇨🇮","🇭🇷","🇨🇺","🇩🇰","🇩🇯","🇩🇲","🇪🇬","🇦🇪","🇪🇨","🇪🇷","🇪🇸","🇪🇪","🇺🇸","🇪🇹","🇫🇯","🇫🇮","🇫🇷","🇬🇦","🇬🇲","🇬🇪","🇬🇭","🇬🇷","🇬🇩","🇬🇹","🇬🇳","🇬🇶","🇬🇼","🇬🇾","🇭🇹","🇭🇳","🇭🇺","🇮🇳","🇮🇩","🇮🇶","🇮🇷","🇮🇪","🇮🇸","🇮🇱","🇮🇹","🇯🇲","🇯🇵","🇯🇴","🇰🇿","🇰🇪","🇰🇬","🇰🇼","🇱🇦","🇱🇸","🇱🇻","🇱🇧","🇱🇷","🇱🇾","🇱🇮","🇱🇹","🇱🇺","🇲🇰","🇲🇬","🇲🇾","🇲🇼","🇲🇻","🇲🇱","🇲🇹","🇲🇦","🇲🇺","🇲🇷","🇲🇽","🇲🇩","🇲🇨","🇲🇳","🇲🇪","🇲🇿","🇳🇦","🇳🇵","🇳🇮","🇳🇪","🇳🇬","🇳🇴","🇳🇿","🇴🇲","🇺🇬","🇺🇿","🇵🇰","🇵🇼","🇵🇸","🇵🇦","🇵🇬","🇵🇾","🇳🇱","🇵🇪","🇵🇭","🇵🇱","🇵🇹","🇶🇦","🇷🇴","🇬🇧","🇷🇺","🇷🇼","🇸🇳","🇷🇸","🇸🇨","🇸🇱","🇸🇬","🇸🇰","🇸🇮","🇸🇴","🇸🇩","🇸🇸","🇱🇰","🇸🇪","🇨🇭","🇸🇷","🇸🇾","🇹🇯","🇹🇿","🇹🇩","🇨🇿","🇹🇭","🇹🇱","🇹🇬","🇹🇴","🇹🇹","🇹🇳","🇹🇲","🇹🇷","🇺🇦","🇺🇾","🇻🇺","🇻🇦","🇻🇪","🇻🇳","🇾🇪","🇿🇲","🇿🇼"] }
  ];
  const MESSAGE_ACTION_WINDOW_MS = 20 * 60 * 1000;
  const PRESENCE_HEARTBEAT_MS = 10 * 1000;
  const REALTIME_VISIBILITY_HEARTBEAT_MS = 15 * 1000;
  const BACKGROUND_SYNC_INTERVAL_MS = 2500;
  const REALTIME_SYNC_INTERVAL_MS = 30000;
  const MAX_BACKGROUND_BACKOFF_MS = 30000;
  const REALTIME_RECONNECT_MAX_MS = 30000;
  const TYPING_POLL_INTERVAL_MS = 1500;
  const TYPING_EXPIRY_MS = 4500;
  const API_TIMEOUT_MS = 15000;
  const SPLASH_MIN_MS = 120;
  const SPLASH_EXIT_MS = 220;
const splashStartedAt = performance.now();
let pendingReplyTo = null;
const shell = document.querySelector(".app-shell");
  const appSplash = document.getElementById("appSplash");
  const appSplashProgress = document.getElementById("appSplashProgress");
  const appSplashBar = document.getElementById("appSplashBar");
  const appSplashStatus = document.getElementById("appSplashStatus");
  const contactList = document.getElementById("contactList");
  const contactCount = document.getElementById("contactCount");
  const myCode = document.getElementById("myCode");
  const myAvatar = document.getElementById("myAvatar");
  const profileName = document.getElementById("profileName");
  const profileNameRow = document.getElementById("profileNameRow");
  const profileNameForm = document.getElementById("profileNameForm");
  const profileNameInput = document.getElementById("profileNameInput");
  const profilePhotoInput = document.getElementById("profilePhotoInput");
  const editProfileName = document.getElementById("editProfileName");
  const cancelProfileName = document.getElementById("cancelProfileName");
  const avatarDialog = document.getElementById("avatarDialog");
  const avatarCropCanvas = document.getElementById("avatarCropCanvas");
  const avatarCropStage = document.getElementById("avatarCropStage");
  const avatarZoom = document.getElementById("avatarZoom");
  const saveAvatarCrop = document.getElementById("saveAvatarCrop");
  const cancelAvatarCrop = document.getElementById("cancelAvatarCrop");
  const closeAvatarDialogBtn = document.getElementById("closeAvatarDialog");
  const profileDialog = document.getElementById("profileDialog");
  const closeProfileDialogBtn = document.getElementById("closeProfileDialog");
  const profileDialogAvatar = document.getElementById("profileDialogAvatar");
  const profileDialogName = document.getElementById("profileDialogName");
  const profileDialogId = document.getElementById("profileDialogId");
  const profileDialogPhotoButton = document.getElementById("profileDialogPhotoButton");
  const profileForm = document.getElementById("profileForm");
  const profileDialogNameInput = document.getElementById("profileDialogNameInput");
  const profileBioInput = document.getElementById("profileBioInput");
  const profileBioCounter = document.getElementById("profileBioCounter");
  const profileFeedback = document.getElementById("profileFeedback");
  const profileSubmit = document.getElementById("profileSubmit");
  const contactProfileDialog = document.getElementById("contactProfileDialog");
  const closeContactProfileDialogBtn = document.getElementById("closeContactProfileDialog");
  const closeContactProfileButton = document.getElementById("closeContactProfileButton");
  const contactProfileAvatar = document.getElementById("contactProfileAvatar");
  const contactProfileName = document.getElementById("contactProfileName");
  const contactProfileId = document.getElementById("contactProfileId");
  const contactProfilePresence = document.getElementById("contactProfilePresence");
  const contactProfileBio = document.getElementById("contactProfileBio");
  const contactProfileStatus = document.getElementById("contactProfileStatus");
  const openContactConversationButton = document.getElementById("openContactConversation");
  const assistantButton = document.getElementById("assistantButton");
  const assistantDialog = document.getElementById("assistantDialog");
  const closeAssistantDialogBtn = document.getElementById("closeAssistantDialog");
  const assistantTasks = Array.from(document.querySelectorAll("[data-assistant-task]"));
  const assistantLanguageField = document.getElementById("assistantLanguageField");
  const assistantLanguage = document.getElementById("assistantLanguage");
  const assistantSourceField = document.getElementById("assistantSourceField");
  const assistantInputLabel = document.getElementById("assistantInputLabel");
  const assistantInput = document.getElementById("assistantInput");
  const assistantCount = document.getElementById("assistantCount");
  const assistantContext = document.getElementById("assistantContext");
  const assistantHelp = document.getElementById("assistantHelp");
  const assistantRun = document.getElementById("assistantRun");
  const assistantFeedback = document.getElementById("assistantFeedback");
  const assistantResult = document.getElementById("assistantResult");
  const assistantResultText = document.getElementById("assistantResultText");
  const assistantCopy = document.getElementById("assistantCopy");
  const assistantUse = document.getElementById("assistantUse");
  const feedback = document.getElementById("formFeedback");
  const form = document.getElementById("addContactForm");
  const contactInput = document.getElementById("contactId");
  const friendRequestsPanel = document.getElementById("friendRequestsPanel");
  const incomingRequestsGroup = document.getElementById("incomingRequestsGroup");
  const incomingRequestList = document.getElementById("incomingRequestList");
  const incomingRequestCount = document.getElementById("incomingRequestCount");
  const outgoingRequestsGroup = document.getElementById("outgoingRequestsGroup");
  const outgoingRequestList = document.getElementById("outgoingRequestList");
  const suggestionCount = document.getElementById("suggestionCount");
  const suggestionEmpty = document.getElementById("suggestionEmpty");
  const suggestionList = document.getElementById("suggestionList");
  const onboardingDialog = document.getElementById("onboardingDialog");
  const authTabs = document.getElementById("authTabs");
  const tabRegister = document.getElementById("tabRegister");
  const tabLogin = document.getElementById("tabLogin");
  const registerView = document.getElementById("registerView");
  const onboardingTitle = document.getElementById("onboardingTitle");
  const onboardingIntro = document.getElementById("onboardingIntro");
  const onboardingForm = document.getElementById("onboardingForm");
  const onboardingNameInput = document.getElementById("onboardingName");
  const onboardingPasswordGroup = document.getElementById("onboardingPasswordGroup");
  const onboardingPasswordInput = document.getElementById("onboardingPassword");
  const onboardingFeedback = document.getElementById("onboardingFeedback");
  const onboardingSubmit = document.getElementById("onboardingSubmit");
  const accountCreatedView = document.getElementById("accountCreatedView");
  const createdAccountId = document.getElementById("createdAccountId");
  const copyCreatedId = document.getElementById("copyCreatedId");
  const createdRecoveryKey = document.getElementById("createdRecoveryKey");
  const copyCreatedRecoveryKey = document.getElementById("copyCreatedRecoveryKey");
  const finishCreatedAccount = document.getElementById("finishCreatedAccount");
  const loginView = document.getElementById("loginView");
  const loginIntro = document.getElementById("loginIntro");
  const loginForm = document.getElementById("loginForm");
  const loginIdInput = document.getElementById("loginId");
  const loginPasswordInput = document.getElementById("loginPassword");
  const loginFeedback = document.getElementById("loginFeedback");
  const loginSubmit = document.getElementById("loginSubmit");
  const openRecoverView = document.getElementById("openRecoverView");
  const recoverView = document.getElementById("recoverView");
  const recoverForm = document.getElementById("recoverForm");
  const recoverIdInput = document.getElementById("recoverId");
  const recoverKeyInput = document.getElementById("recoverKey");
  const recoverNewPasswordInput = document.getElementById("recoverNewPassword");
  const recoverFeedback = document.getElementById("recoverFeedback");
  const recoverSubmit = document.getElementById("recoverSubmit");
  const backToLoginView = document.getElementById("backToLoginView");
  const openAccountModal = document.getElementById("openAccountModal");
  const profileOpenButton = document.getElementById("profileOpenButton");
  const profileVerified = document.getElementById("profileVerified");
  const sidebarScroll = document.getElementById("sidebarScroll");
  const storiesStrip = document.getElementById("storiesStrip");
  const shareCodeButton = document.getElementById("shareCodeButton");
  const openAddFriendDialogBtn = document.getElementById("openAddFriendDialog");
  const addFriendDialog = document.getElementById("addFriendDialog");
  const closeAddFriendDialogBtn = document.getElementById("closeAddFriendDialog");
  const friendsOnlineCount = document.getElementById("friendsOnlineCount");
  const friendsChevron = document.getElementById("friendsChevron");
  const suggestionsSeeAll = document.getElementById("suggestionsSeeAll");
  const suggestionsPanel = document.getElementById("suggestionsPanel");
  const accountDialog = document.getElementById("accountDialog");
  const closeAccountDialog = document.getElementById("closeAccountDialog");
  const accountModalId = document.getElementById("accountModalId");
  const copyAccountModalId = document.getElementById("copyAccountModalId");
  const accountSecurityStatus = document.getElementById("accountSecurityStatus");
  const accountPasswordForm = document.getElementById("accountPasswordForm");
  const accountPasswordTitle = document.getElementById("accountPasswordTitle");
  const accountCurrentPasswordGroup = document.getElementById("accountCurrentPasswordGroup");
  const accountCurrentPasswordInput = document.getElementById("accountCurrentPassword");
  const accountNewPasswordInput = document.getElementById("accountNewPassword");
  const accountPasswordFeedback = document.getElementById("accountPasswordFeedback");
  const accountPasswordSubmit = document.getElementById("accountPasswordSubmit");
  const accountRecoverySection = document.getElementById("accountRecoverySection");
  const regenerateRecoveryForm = document.getElementById("regenerateRecoveryForm");
  const regenerateRecoveryPasswordInput = document.getElementById("regenerateRecoveryPassword");
  const regenerateRecoveryFeedback = document.getElementById("regenerateRecoveryFeedback");
  const regenerateRecoverySubmit = document.getElementById("regenerateRecoverySubmit");
  const accountNewRecoveryResult = document.getElementById("accountNewRecoveryResult");
  const accountNewRecoveryKey = document.getElementById("accountNewRecoveryKey");
  const copyAccountNewRecoveryKey = document.getElementById("copyAccountNewRecoveryKey");
  const accountActiveDevice = document.getElementById("accountActiveDevice");
  const accountBlockedAlert = document.getElementById("accountBlockedAlert");
  const enableNotificationsButton = document.getElementById("enableNotificationsButton");
  const notificationStatus = document.getElementById("notificationStatus");
  const dndStatus = document.getElementById("dndStatus");
  const dndToggleButton = document.getElementById("dndToggleButton");
  const installAppButton = document.getElementById("installAppButton");
  const installAppStatus = document.getElementById("installAppStatus");
  const blockedUsersList = document.getElementById("blockedUsersList");
  const blockedUsersStatus = document.getElementById("blockedUsersStatus");
  const logoutAccountButton = document.getElementById("logoutAccountButton");
  const removeFriendDialog = document.getElementById("removeFriendDialog");
  const removeFriendName = document.getElementById("removeFriendName");
  const cancelRemoveFriend = document.getElementById("cancelRemoveFriend");
  const confirmRemoveFriendButton = document.getElementById("confirmRemoveFriend");
  const welcome = document.getElementById("welcomeScreen");
  const conversation = document.getElementById("conversation");
  const chatProfileButton = document.getElementById("chatProfileButton");
  const chatAvatar = document.getElementById("chatAvatar");
  const chatName = document.getElementById("chatName");
  const chatId = document.getElementById("chatId");
  const chatPresence = document.getElementById("chatPresence");
  const viewContactProfileButton = document.getElementById("viewContactProfileButton");
  const messageArea = document.getElementById("messageArea");
const composer = document.getElementById("composer");
const messageInput = document.getElementById("messageInput");

const replyBar = document.createElement("div");
replyBar.className = "reply-bar";
replyBar.innerHTML = `
  <div class="reply-bar-content">
    <div class="reply-bar-label">Répondre à</div>
    <div class="reply-bar-preview"></div>
  </div>
  <button type="button" class="reply-bar-cancel" aria-label="Annuler la réponse">✕</button>
`;
replyBar.querySelector(".reply-bar-cancel").addEventListener("click", () => {
  pendingReplyTo = null;
  replyBar.classList.remove("visible");
  messageInput.focus();
});
composer.parentNode.insertBefore(replyBar, composer);

function setReplyTo(messageId, senderName, previewText) {
  pendingReplyTo = messageId;
  const preview = replyBar.querySelector(".reply-bar-preview");
  preview.textContent = (senderName ? senderName + ": " : "") + previewText;
  replyBar.classList.add("visible");
  messageInput.focus();
}

function clearReplyTo() {
  pendingReplyTo = null;
  replyBar.classList.remove("visible");
}
  const photoInput = document.getElementById("photoInput");
  const fileInput = document.getElementById("fileInput");
  const attachButton = document.getElementById("attachButton");
  const attachMenu = document.getElementById("attachMenu");
  const attachPhoto = document.getElementById("attachPhoto");
  const attachFile = document.getElementById("attachFile");
  const attachLocation = document.getElementById("attachLocation");
  const emojiPicker = document.getElementById("emojiPicker");
  const reactionPicker = document.getElementById("reactionPicker");
  const reactionPickerCard = document.getElementById("reactionPickerCard");
  const reactionPickerTitle = document.getElementById("reactionPickerTitle");
  const reactionPickerClose = document.getElementById("reactionPickerClose");
  const reactionQuick = document.getElementById("reactionQuick");
  const reactionSearch = document.getElementById("reactionSearch");
  const reactionTabs = document.getElementById("reactionTabs");
  const reactionPanels = document.getElementById("reactionPanels");
  const voiceButton = document.getElementById("voiceButton");
  const recordingHint = document.getElementById("recordingHint");
  const connectionStatus = document.getElementById("connectionStatus");
  const toast = document.getElementById("toast");
  const homeRecentList = document.getElementById("homeRecentList");
  const homeRecentEmpty = document.getElementById("homeRecentEmpty");
  const homeRecentCount = document.getElementById("homeRecentCount");
  const homeFriendsGrid = document.getElementById("homeFriendsGrid");
  const homeFriendsEmpty = document.getElementById("homeFriendsEmpty");
  const homeFriendsCount = document.getElementById("homeFriendsCount");
  const homeOnlineCount = document.getElementById("homeOnlineCount");
  const homeMyCode = document.getElementById("homeMyCode");
  const homeAddForm = document.getElementById("homeAddForm");
  const homeContactId = document.getElementById("homeContactId");
  const homeFriendFeedback = document.getElementById("homeFriendFeedback");
  const homePrimaryButton = document.getElementById("homePrimaryButton");
  const homeAddShortcut = document.getElementById("homeAddShortcut");
  const homeCopyCode = document.getElementById("homeCopyCode");
  let splashPromise = null;
  let toastTimer;

  function updateSplash(progress, label) {
    if (!appSplash || appSplash.hidden) return;
    const next = Math.max(8, Math.min(100, Math.round(progress)));
    appSplashBar.style.width = next + "%";
    appSplashProgress.setAttribute("aria-valuenow", String(next));
    if (label) appSplashStatus.textContent = label;
  }

  function hideSplash() {
    if (splashPromise) return splashPromise;
    if (!appSplash) {
      splashPromise = Promise.resolve();
      return splashPromise;
    }
    updateSplash(100, "Bienvenue.");
    const elapsed = performance.now() - splashStartedAt;
    const remaining = Math.max(0, SPLASH_MIN_MS - elapsed);
    splashPromise = new Promise((resolve) => {
      setTimeout(() => {
        appSplash.classList.add("is-leaving");
        appSplash.setAttribute("aria-busy", "false");
        setTimeout(() => {
          appSplash.hidden = true;
          resolve();
        }, SPLASH_EXIT_MS);
      }, remaining);
    });
    return splashPromise;
  }

  const VOICE_MAX_DURATION_MS = 20000;
  const VOICE_MIN_DURATION_MS = 500;
  const RECORDING_WAVE_BARS = 32;
  const VOICE_START_TIMEOUT_MS = 15000;
  const VOICE_STOP_TIMEOUT_MS = 3000;
  const VOICE_UPLOAD_TIMEOUT_MS = 30000;
  const VOICE_MIME_TYPES = [
    "audio/webm;codecs=opus",
    "audio/ogg;codecs=opus",
    "audio/mp4;codecs=mp4a.40.2",
    "audio/mp4",
    "audio/webm"
  ];
  let feedbackTimer;
  let voiceRecording = null;
  let recordingTimeout = null;
  let recordingUiTimer = null;
  let recordingWaveBars = [];
  let voiceState = "idle";
  let voiceStartToken = 0;

  /* --- Suivi de position en temps réel --- */
  let locationMap = null;
  let locationMarker = null;
  let locationCircle = null;
  let locationWatchId = null;
  let locationTrackingActive = false;
  let locationTrackedUserId = null;
  let locationTrackedMarker = null;
  let locationTrackedCircle = null;
  let locationTrackingInterval = null;

  /* --- Chiffrement pair à pair (E2EE) --- */
  const E2EE_STORAGE_KEY = "chathouz-e2ee-key-v1";
  let myPrivateKey = null;
  let myKeyReady = false;

  async function b64ToCryptoKey(b64, isPrivate) {
    const raw = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return crypto.subtle.importKey(
      "raw", raw,
      { name: "ECDH", namedCurve: "P-256" },
      isPrivate, isPrivate ? ["deriveBits"] : []
    );
  }

  async function cryptoKeyToB64(key) {
    const raw = await crypto.subtle.exportKey("raw", key.publicKey || key);
    return btoa(String.fromCharCode(...new Uint8Array(raw)));
  }

  async function ensureMyKeyPair() {
    if (myKeyReady) return myPrivateKey;
    try {
      const saved = localStorage.getItem(E2EE_STORAGE_KEY);
      if (saved) {
        myPrivateKey = await b64ToCryptoKey(saved, true);
      } else {
        const pair = await crypto.subtle.generateKey(
          { name: "ECDH", namedCurve: "P-256" },
          true, ["deriveBits"]
        );
        myPrivateKey = pair.privateKey;
        const publicB64 = await cryptoKeyToB64(pair);
        localStorage.setItem(E2EE_STORAGE_KEY, btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey("raw", pair.privateKey)))));
        // Envoie la clé publique au serveur
        try {
          await api("/me/public-key", {
            method: "PATCH",
            body: JSON.stringify({ public_key: publicB64 })
          });
        } catch (error) {
          console.warn("Impossible d’envoyer la clé publique au serveur.", error);
        }
      }
      myKeyReady = true;
      return myPrivateKey;
    } catch (error) {
      console.warn("Initialisation E2EE impossible.", error);
      myKeyReady = false;
      return null;
    }
  }

  async function encryptTextFor(text, recipientPublicKeyB64) {
    const recipientKey = await b64ToCryptoKey(recipientPublicKeyB64, false);
    const ephemeral = await crypto.subtle.generateKey(
      { name: "ECDH", namedCurve: "P-256" },
      true, ["deriveBits"]
    );
    const sharedSecret = await crypto.subtle.deriveBits(
      { name: "ECDH", public: recipientKey },
      ephemeral.privateKey,
      256
    );
    const derivedKey = await crypto.subtle.importKey(
      "raw", sharedSecret,
      { name: "AES-GCM", length: 256 },
      false, ["encrypt", "decrypt"]
    );
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      derivedKey,
      new TextEncoder().encode(text)
    );
    const ephemeralRaw = await crypto.subtle.exportKey("raw", ephemeral.publicKey);
    return {
      iv: btoa(String.fromCharCode(...new Uint8Array(iv))),
      ephemeralPublicKey: btoa(String.fromCharCode(...new Uint8Array(ephemeralRaw))),
      ciphertext: btoa(String.fromCharCode(...new Uint8Array(ciphertext)))
    };
  }

  async function decryptTextFrom(encrypted) {
    if (!myPrivateKey) await ensureMyKeyPair();
    if (!myPrivateKey) return null;
    const iv = Uint8Array.from(atob(encrypted.iv), (c) => c.charCodeAt(0));
    const ephemeralPublicKey = await b64ToCryptoKey(encrypted.ephemeralPublicKey, false);
    const ciphertext = Uint8Array.from(atob(encrypted.ciphertext), (c) => c.charCodeAt(0));
    const sharedSecret = await crypto.subtle.deriveBits(
      { name: "ECDH", public: ephemeralPublicKey },
      myPrivateKey,
      256
    );
    const derivedKey = await crypto.subtle.importKey(
      "raw", sharedSecret,
      { name: "AES-GCM", length: 256 },
      false, ["decrypt"]
    );
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      derivedKey,
      ciphertext
    );
    return new TextDecoder().decode(plaintext);
  }

  async function decryptMessageIfNeeded(message) {
    if (!message || !message.encrypted || !message.ciphertext) return message;
    if (message.from === state.id) {
      // L’expéditeur connaît déjà le contenu (gardé en clair localement)
      return message;
    }
    try {
      const decrypted = await decryptTextFrom(message);
      if (decrypted !== null) {
        message.content = decrypted;
        message.encrypted = false;
      }
    } catch (error) {
      console.warn("Déchiffrement E2EE impossible.", error);
      message.content = "[Message chiffré – impossible de déchiffrer]";
    }
    return message;
  }
  let voiceCancelRequested = false;
  const recordingStatus = document.getElementById("recordingStatus");
  const recordingLabel = document.getElementById("recordingLabel");
  const recordingTime = document.getElementById("recordingTime");
  const recordingWave = document.getElementById("recordingWave");
  const voiceCancelButton = document.getElementById("voiceCancelButton");
  let messageAudioContext = null;

  function formatRecordingTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return minutes + ":" + seconds;
  }

  function getFileIcon(mimeType) {
    const main = mimeType.split("/")[0] || "";
    const sub = mimeType.split("/")[1] || "";
    if (main === "image") return "🖼️";
    if (main === "audio") return "🎵";
    if (main === "video") return "🎬";
    if (main === "application") {
      if (sub.includes("pdf")) return "📄";
      if (sub.includes("zip") || sub.includes("compressed")) return "📦";
      if (sub.includes("word") || sub.includes("document")) return "📝";
      if (sub.includes("excel") || sub.includes("sheet")) return "📊";
      if (sub.includes("powerpoint") || sub.includes("presentation")) return "📊";
      return "📎";
    }
    if (main === "text") return "📝";
    return "📎";
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return "0 o";
    const sizes = ["o", "Ko", "Mo", "Go"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i)) + " " + sizes[i];
  }

  function sampleVoiceInput(session) {
    if (!session || !session.analyser || !session.analyserBuffer) return;
    session.analyser.getByteTimeDomainData(session.analyserBuffer);
    let peak = 0;
    let total = 0;
    let samples = 0;
    for (let index = 0; index < session.analyserBuffer.length; index += 8) {
      const delta = Math.abs(session.analyserBuffer[index] - 128) / 128;
      if (delta > peak) peak = delta;
      total += delta * delta;
      samples += 1;
    }
    const rms = samples ? Math.sqrt(total / samples) : 0;
    session.level = session.level * 0.72 + rms * 0.28;
    const now = Date.now();
    if (now - session.lastWaveSampleAt >= 90) {
      session.waveform.push(Math.min(1, peak * 2.2));
      session.lastWaveSampleAt = now;
    }
  }

  function ensureRecordingWaveBars(count) {
    if (!recordingWave) return;
    while (recordingWaveBars.length < count) {
      const bar = document.createElement("span");
      bar.className = "recording-wave-bar";
      recordingWave.append(bar);
      recordingWaveBars.push(bar);
    }
  }

  function resetRecordingWave() {
    recordingWaveBars = [];
    if (recordingWave) recordingWave.replaceChildren();
  }

  function updateRecordingWave() {
    if (!recordingWaveBars.length || !voiceRecording) return;
    const values = voiceRecording.waveform.slice(-recordingWaveBars.length);
    recordingWaveBars.forEach((bar, index) => {
      const value = index < values.length ? values[index] : 0;
      bar.style.height = Math.max(10, Math.round(value * 100)) + "%";
      bar.classList.toggle("active", index < values.length);
    });
  }

  function updateRecordingUi() {
    if (voiceState !== "recording" || !voiceRecording || !recordingStatus || !recordingTime) return;
    sampleVoiceInput(voiceRecording);
    const elapsed = Math.min(VOICE_MAX_DURATION_MS, Date.now() - voiceRecording.startedAt);
    recordingTime.textContent = formatRecordingTime(elapsed) + " / 0:20";
    updateRecordingWave();
  }

  function showRecordingUi(mode) {
    if (!recordingStatus) return;
    recordingStatus.hidden = false;
    recordingStatus.classList.toggle("is-busy", mode !== "recording");
    if (recordingLabel) {
      recordingLabel.textContent = mode === "preparing" ? "Préparation" : mode === "sending" ? "Envoi" : "Enregistrement";
    }
    if (recordingTime) {
      recordingTime.textContent = mode === "preparing"
        ? "Autorisez le micro…"
        : mode === "sending"
          ? "Envoi en cours…"
          : "0:00 / 0:20";
    }
    clearInterval(recordingUiTimer);
    recordingUiTimer = null;
    if (mode === "recording") {
      ensureRecordingWaveBars(RECORDING_WAVE_BARS);
      updateRecordingUi();
      recordingUiTimer = setInterval(updateRecordingUi, 120);
      if (voiceCancelButton) voiceCancelButton.hidden = false;
    } else {
      if (voiceCancelButton) voiceCancelButton.hidden = true;
    }
  }

  function hideRecordingUi() {
    clearInterval(recordingUiTimer);
    recordingUiTimer = null;
    if (recordingStatus) {
      recordingStatus.hidden = true;
      recordingStatus.classList.remove("is-busy");
    }
    resetRecordingWave();
    if (recordingTime) recordingTime.textContent = "0:00 / 0:20";
    if (recordingLabel) recordingLabel.textContent = "Enregistrement";
    if (voiceCancelButton) voiceCancelButton.hidden = true;
  }
  let messageExpiryTimer = null;
  let pendingFriendRemoval = null;
  let editingMessageId = null;
  let reactionPickerMessageId = null;
  let reactionPickerAnchor = null;
  let reactionPickerPreviousFocus = null;
  let reactionPickerActiveGroup = "recent";
  let assistantActiveTask = "correct";
  let assistantRequestToken = 0;
  let assistantLastResult = "";
  let assistantAbortController = null;
  let renderedContactId = null;
  let voiceAudioPlayer = null;
  let voicePlayingMessageId = null;
  const VOICE_PLAYBACK_RATES = [1, 1.5, 2];
  const voicePlaybackRateIndexes = new Map();
  let onboardingResolve = null;
  let ready = false;
  let connectionAvailable = false;
  let pollingStarted = false;
  let handlingSessionExpiration = false;
  let typingTimer = null;
  let typingPingInFlight = false;
  let typingStatusTimer = null;
  let typingStatusInFlight = false;
  let backgroundSyncTimer = null;
  let backgroundSyncInFlight = false;
  let backgroundSyncDelay = BACKGROUND_SYNC_INTERVAL_MS;
  let backgroundSyncFailureNotified = false;
  let lastForegroundResumeAt = 0;
  let lastNotifiedKey = "";
  let notificationPrompted = false;
  let blockedUsers = [];
  let realtimeSocket = null;
  let realtimeReady = false;
  let realtimeAttempts = 0;
  let realtimeConnectInFlight = false;
  let realtimeVisibilityTimer = null;
  let reconnectTimer = null;
  let friendsRefreshTimer = null;
  const typingExpiryTimers = new Map();
  const QUICK_REACTIONS = ["❤️","😂","😮","😢","👍","🔥"];
  const REACTION_RECENT_KEY = "chathouz-recent-reactions";
  const MAX_RECENT_REACTIONS = 24;
  const COUNTRY_CODES = (
    "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ " +
    "BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
    "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ " +
    "DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
    "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY " +
    "HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
    "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY " +
    "MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
    "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY " +
    "QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ " +
    "TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ " +
    "VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW EU UN XK"
  ).split(" ");

  let regionDisplayNames = null;
  try {
    regionDisplayNames = new Intl.DisplayNames(["fr"], { type: "region" });
  } catch {
    regionDisplayNames = null;
  }

  function flagForCode(code) {
    return Array.from(code)
      .map((letter) => String.fromCodePoint(0x1f1e6 + letter.charCodeAt(0) - 65))
      .join("");
  }

  function countryNameForCode(code) {
    try {
      return regionDisplayNames ? regionDisplayNames.of(code) || code : code;
    } catch {
      return code;
    }
  }

  function normalizeEmojiQuery(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  const COUNTRY_FLAGS = COUNTRY_CODES
    .map((code) => ({
      code,
      emoji: flagForCode(code),
      name: countryNameForCode(code),
      search: normalizeEmojiQuery(code + " " + countryNameForCode(code))
    }))
    .sort((left, right) => left.name.localeCompare(right.name, "fr"));

  const flagsGroup = EMOJI_GROUPS.find((group) => group.id === "flags");
  if (flagsGroup) {
    flagsGroup.name = "Pays";
    flagsGroup.items = COUNTRY_FLAGS.map((country) => country.emoji);
  }

  const EMOJI_SEARCH_KEYWORDS = {
    coeur:"❤️",heart:"❤️",love:"❤️",amour:"❤️",bisou:"😘",kiss:"😘",
    triste:"😢",sad:"😢",pleure:"😭",cry:"😭",rire:"😂",lol:"😂",mdr:"😂",laugh:"😂",
    colere:"😡",angry:"😡",fete:"🎉",party:"🎉",feu:"🔥",fire:"🔥",ok:"👌",top:"👍",
    bravo:"👏",merci:"🙏",priere:"🙏",chat:"🐱",cat:"🐱",chien:"🐶",dog:"🐶",
    pizza:"🍕",cafe:"☕",biere:"🍺",voiture:"🚗",car:"🚗",avion:"✈️",musique:"🎵",
    music:"🎵",sport:"⚽",football:"⚽",drapeau:"🏁",flag:"🏁",soleil:"☀️",pluie:"🌧️",
    lune:"🌙",etoile:"⭐",argent:"💰",cadeau:"🎁",coeurbrise:"💔",attention:"⚠️"
  };

  function searchEmojiChoices(query, limit = 240) {
    const normalized = normalizeEmojiQuery(query);
    if (!normalized) return [];
    const matches = [];
    const add = (emoji) => {
      if (emoji && !matches.includes(emoji)) matches.push(emoji);
    };
    const wantsFlag = ["drapeau", "drapeaux", "flag", "flags", "pays", "country", "countries"].some(
      (term) => normalized.includes(term)
    );
    if (wantsFlag) {
      for (const country of COUNTRY_FLAGS) add(country.emoji);
    }
    for (const country of COUNTRY_FLAGS) {
      if (country.search.includes(normalized) || normalized.includes(country.search)) add(country.emoji);
    }
    for (const [keyword, emoji] of Object.entries(EMOJI_SEARCH_KEYWORDS)) {
      if (keyword.includes(normalized) || normalized.includes(keyword)) add(emoji);
    }
    for (const group of EMOJI_GROUPS) {
      for (const emoji of group.items) {
        if (emoji.includes(query.trim())) add(emoji);
      }
    }
    return matches.slice(0, limit);
  }

  function loadRecentReactions() {
    try {
      const saved = JSON.parse(localStorage.getItem(REACTION_RECENT_KEY) || "[]");
      return Array.isArray(saved) ? saved.filter((emoji) => typeof emoji === "string").slice(0, MAX_RECENT_REACTIONS) : [];
    } catch {
      return [];
    }
  }

  function rememberRecentReaction(emoji) {
    if (typeof emoji !== "string" || !emoji) return;
    const next = [emoji, ...loadRecentReactions().filter((entry) => entry !== emoji)].slice(0, MAX_RECENT_REACTIONS);
    try {
      localStorage.setItem(REACTION_RECENT_KEY, JSON.stringify(next));
    } catch {
      // La liste des réactions récentes reste utilisable pour la session.
    }
  }

  const NOTIFICATIONS_PREF_KEY = "chathouz-notifications-enabled";
  const DND_PREF_KEY = "chathouz-dnd-enabled";
  const PUSH_ICON = "/icons/icon-192.png";
  const PUSH_BADGE = "/icons/badge-96.png";
  const MESSAGE_SOUND_URL = "/sounds/notification.wav";
  const messageSoundPlayer = typeof window.Audio === "function" ? new Audio(MESSAGE_SOUND_URL) : null;
  if (messageSoundPlayer) {
    messageSoundPlayer.preload = "auto";
    messageSoundPlayer.volume = 1;
  }
  let messageSoundUnlocked = false;
  let pushStatus = "idle";
  let pushError = "";
  let pushBusy = false;
  let pushSubscription = null;
  let pushInitPromise = null;
  let lastPushRecoveryAt = 0;
  let vapidPublicKey = null;
  let swRegistration = null;
  let serviceWorkerReloading = false;
  const hadServiceWorkerController = "serviceWorker" in navigator && Boolean(navigator.serviceWorker.controller);
  let deferredInstallPrompt = null;
  let pendingChatId = readChatIdFromLocation();

  function createEmptyState() {
    return {
      id: null,
      token: null,
      name: "Mon espace",
      bio: null,
      avatar: null,
      hasPassword: false,
      hasRecoveryKey: false,
      activeDevice: null,
      sessionCreatedAt: null,
      lastBlockedAttempt: null,
      contacts: [],
      incomingRequests: [],
      outgoingRequests: [],
      suggestions: [],
      selectedId: null,
      notificationsEnabled: localStorage.getItem(NOTIFICATIONS_PREF_KEY) === "1",
      dndEnabled: localStorage.getItem(DND_PREF_KEY) === "1"
    };
  }

  function normalizeAccountId(value) {
    const normalized = typeof value === "string" ? value.trim().toUpperCase() : "";
    return /^CH-[A-Z0-9]{6}$/.test(normalized) ? normalized : null;
  }

  function rememberAccountId(value) {
    const normalized = normalizeAccountId(value);
    try {
      if (normalized) localStorage.setItem(LAST_ACCOUNT_KEY, normalized);
      else localStorage.removeItem(LAST_ACCOUNT_KEY);
    } catch (error) {
      console.warn("Impossible de mémoriser l'identifiant sur cet appareil.", error);
    }
  }

  function getRememberedAccountId() {
    try {
      return normalizeAccountId(localStorage.getItem(LAST_ACCOUNT_KEY));
    } catch (error) {
      console.warn("Impossible de lire l'identifiant mémorisé.", error);
      return null;
    }
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.id === "string" && typeof saved.token === "string" && Array.isArray(saved.contacts)) {
        return {
          id: saved.id,
          token: saved.token,
          name: typeof saved.name === "string" ? saved.name : "Mon espace",
          bio: null,
          avatar: null,
          hasPassword: false,
          hasRecoveryKey: false,
          contacts: saved.contacts.filter((contact) =>
            contact && typeof contact.id === "string" && typeof contact.name === "string"
          ).map((contact) => ({
            id: contact.id,
            name: contact.name,
            messages: [],
            unreadCount: 0,
            isOnline: false,
            avatar: null,
            avatarVersion: typeof contact.avatarVersion === "string" ? contact.avatarVersion : null,
            avatarLoaded: false
          })),
          incomingRequests: [],
          outgoingRequests: [],
          suggestions: [],
          selectedId: typeof saved.selectedId === "string" ? saved.selectedId : null,
          notificationsEnabled: localStorage.getItem(NOTIFICATIONS_PREF_KEY) === "1",
          dndEnabled: localStorage.getItem(DND_PREF_KEY) === "1"
        };
      }
    } catch (error) {
      console.warn("Impossible de lire les conversations enregistrées.", error);
    }
    return createEmptyState();
  }

  let state = loadState();

  function persist() {
    if (state.id) rememberAccountId(state.id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        id: state.id,
        token: state.token,
        name: state.name,
        contacts: state.contacts.map(({ id, name, avatarVersion }) => ({ id, name, avatarVersion: avatarVersion || null })),
        selectedId: state.selectedId
      }));
      return true;
    } catch (error) {
      console.error("Impossible d'enregistrer les conversations sur cet appareil.", error);
      showToast("Stockage plein : ce message n'a pas pu être enregistré.");
      return false;
    }
  }

  async function api(endpoint, options) {
    const { timeoutMs = API_TIMEOUT_MS, ...requestOptions } = options || {};
    const headers = new Headers(requestOptions.headers || {});
    if (state.id && state.token) {
      headers.set("X-User-Id", state.id);
      headers.set("Authorization", "Bearer " + state.token);
    }
    if (requestOptions.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const controller = new AbortController();
    const timeout = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const response = await fetch("/api" + endpoint, {
        ...requestOptions,
        headers,
        signal: controller.signal
      });
      let result;
      try {
        result = await response.json();
      } catch (error) {
        console.error("Réponse API illisible.", error);
        throw new Error("Le serveur a renvoyé une réponse invalide.");
      }
      if (!response.ok) {
        const requestError = new Error(result.error || "Erreur du serveur.");
        requestError.status = response.status;
        throw requestError;
      }
      return result;
    } catch (error) {
      if (error.name === "AbortError") {
        const timeoutError = new Error("Le serveur met trop de temps à répondre.");
        timeoutError.status = 0;
        throw timeoutError;
      }
      throw error;
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  function unlockMessageSound() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (AudioContextConstructor) {
      if (!messageAudioContext || messageAudioContext.state === "closed") {
        messageAudioContext = new AudioContextConstructor();
      }
      if (messageAudioContext.state === "suspended") {
        messageAudioContext.resume().catch((error) => {
          console.warn("Impossible d’activer le son des messages.", error);
        });
      }
    }
    if (!messageSoundPlayer || messageSoundUnlocked) return;
    const volume = messageSoundPlayer.volume;
    messageSoundPlayer.volume = 0;
    let restoreTimer = null;
    const restoreVolume = () => {
      if (restoreTimer) clearTimeout(restoreTimer);
      restoreTimer = null;
      messageSoundPlayer.volume = volume;
    };
    try {
      const playback = messageSoundPlayer.play();
      if (!playback || typeof playback.then !== "function") {
        restoreVolume();
        return;
      }
      restoreTimer = setTimeout(restoreVolume, 1000);
      playback
        .then(() => {
          messageSoundPlayer.pause();
          if (messageSoundPlayer.readyState > 0) messageSoundPlayer.currentTime = 0;
          restoreVolume();
          messageSoundUnlocked = true;
        })
        .catch(restoreVolume);
    } catch {
      restoreVolume();
    }
  }

  function playMessageSoundFile() {
    if (!messageSoundPlayer) return false;
    try {
      if (messageSoundPlayer.readyState > 0) messageSoundPlayer.currentTime = 0;
      const playback = messageSoundPlayer.play();
      if (playback && typeof playback.catch === "function") {
        playback.catch((error) => {
          console.warn("Lecture de la sonnerie impossible.", error);
        });
      }
      return true;
    } catch (error) {
      console.warn("Lecture de la sonnerie impossible.", error);
      return false;
    }
  }

  function playMessageSound() {
    if (state.dndEnabled) return;
    if (typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate([140, 70, 140]);
      } catch {
        // La vibration n’est pas disponible sur tous les appareils.
      }
    }
    const playWithContext = () => {
      if (!messageAudioContext || messageAudioContext.state !== "running") return false;
      const oscillator = messageAudioContext.createOscillator();
      const gain = messageAudioContext.createGain();
      const startTime = messageAudioContext.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.85, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.32);
      oscillator.connect(gain);
      gain.connect(messageAudioContext.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + 0.32);
      return true;
    };
    if (playWithContext()) return;
    if (messageAudioContext && messageAudioContext.state === "suspended") {
      messageAudioContext.resume()
        .then(() => {
          if (!playWithContext()) playMessageSoundFile();
        })
        .catch(() => {
          playMessageSoundFile();
        });
      return;
    }
    playMessageSoundFile();
  }

  function notificationsSupported() {
    return typeof window.Notification !== "undefined";
  }

  function notificationPermission() {
    return notificationsSupported() ? Notification.permission : "unsupported";
  }

  function pushSupported() {
    return notificationsSupported() &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      window.isSecureContext;
  }

  function isStandaloneApp() {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  }

  function isIosDevice() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function pushNeedsInstall() {
    if (!isStandaloneApp()) {
      // iOS nécessite toujours l’installation ; Android Chrome aussi pour les push quand le navigateur est fermé.
      return isIosDevice() || /Android/.test(navigator.userAgent);
    }
    return false;
  }

  function setNotificationsPreference(enabled) {
    state.notificationsEnabled = Boolean(enabled);
    try {
      localStorage.setItem(NOTIFICATIONS_PREF_KEY, enabled ? "1" : "0");
    } catch (error) {
      console.warn("Impossible d’enregistrer la préférence de notifications.", error);
    }
  }

  function updateDndUi() {
    if (!dndToggleButton || !dndStatus) return;
    const enabled = Boolean(state.dndEnabled);
    dndStatus.textContent = enabled
      ? "Activé : les messages arrivent sans sonnerie ni vibration."
      : "Le téléphone peut sonner ou vibrer à chaque message.";
    dndStatus.classList.toggle("warning", enabled);
    dndToggleButton.textContent = enabled ? "Désactiver le mode Ne pas déranger" : "Activer le mode Ne pas déranger";
    dndToggleButton.setAttribute("aria-pressed", String(enabled));
    dndToggleButton.disabled = !state.id;
  }

  function setDndPreference(enabled) {
    state.dndEnabled = Boolean(enabled);
    try {
      localStorage.setItem(DND_PREF_KEY, enabled ? "1" : "0");
    } catch (error) {
      console.warn("Impossible d’enregistrer le mode Ne pas déranger.", error);
    }
    updateDndUi();
  }

  async function toggleDnd() {
    if (!state.id) return;
    const next = !state.dndEnabled;
    if (dndToggleButton) dndToggleButton.disabled = true;
    try {
      await api("/me/dnd", { method: "PATCH", body: JSON.stringify({ dnd: next }) });
      setDndPreference(next);
    } catch (error) {
      console.error("Impossible de modifier le mode Ne pas déranger.", error);
      showToast("Impossible de modifier le mode Ne pas déranger.");
    } finally {
      if (dndToggleButton) dndToggleButton.disabled = !state.id;
    }
  }

  function withTimeout(promise, ms, message) {
    let timer;
    return Promise.race([
      promise.finally(() => clearTimeout(timer)),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
      })
    ]);
  }

  function arrayBufferToBase64Url(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function urlBase64ToUint8Array(value) {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  }

  async function getServiceWorkerRegistration() {
    if (!("serviceWorker" in navigator)) throw new Error("Service worker indisponible.");
    if (swRegistration && swRegistration.active) return swRegistration;
    return withTimeout(navigator.serviceWorker.ready, 8000, "Le service worker ne répond pas.");
  }

  async function fetchVapidPublicKey(force) {
    if (vapidPublicKey && !force) return vapidPublicKey;
    const result = await api("/push/public-key");
    if (!result || typeof result.publicKey !== "string" || !result.publicKey) {
      throw new Error("Clé de notification indisponible.");
    }
    vapidPublicKey = result.publicKey;
    return vapidPublicKey;
  }

  function subscriptionMatchesKey(subscription, key) {
    if (!subscription || !subscription.options || !subscription.options.applicationServerKey) return true;
    return arrayBufferToBase64Url(subscription.options.applicationServerKey) === key;
  }

  async function uploadPushSubscription(subscription) {
    const data = subscription.toJSON();
    if (!data || !data.endpoint || !data.keys || !data.keys.p256dh || !data.keys.auth) {
      throw new Error("Abonnement push incomplet.");
    }
    await api("/push/subscription", {
      method: "POST",
      body: JSON.stringify({ endpoint: data.endpoint, keys: data.keys }),
      timeoutMs: 8000
    });
  }

  async function createPushSubscription(registration, key) {
    let subscription = await registration.pushManager.getSubscription();
    if (subscription && !subscriptionMatchesKey(subscription, key)) {
      await subscription.unsubscribe().catch(() => {});
      subscription = null;
    }
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key)
      });
    }
    return subscription;
  }

  function totalUnreadCount() {
    return state.contacts.reduce((total, contact) => total + (Number(contact.unreadCount) || 0), 0);
  }

  function syncAppBadge() {
    const count = state.id ? Math.min(9999, totalUnreadCount()) : 0;
    const setBadge = typeof navigator.setAppBadge === "function" ? navigator.setAppBadge.bind(navigator) : null;
    const clearBadge = typeof navigator.clearAppBadge === "function" ? navigator.clearAppBadge.bind(navigator) : null;
    if (!setBadge && !clearBadge) return;
    try {
      if (count > 0) {
        if (setBadge) Promise.resolve(setBadge(count)).catch(() => {});
      } else if (clearBadge) {
        Promise.resolve(clearBadge()).catch(() => {});
      } else if (setBadge) {
        Promise.resolve(setBadge(0)).catch(() => {});
      }
    } catch {
      // Badge indisponible sur ce navigateur.
    }
  }

  function updateNotificationUi() {
    if (!enableNotificationsButton || !notificationStatus) return;
    enableNotificationsButton.disabled = false;
    if (!pushSupported()) {
      notificationStatus.textContent = "Les notifications push ne sont pas disponibles sur ce navigateur.";
      enableNotificationsButton.textContent = "Notifications indisponibles";
      enableNotificationsButton.disabled = true;
      return;
    }
    if (pushNeedsInstall()) {
      notificationStatus.textContent = "Ajoutez Chathouz à l’écran d’accueil, puis ouvrez l’application pour activer les notifications.";
      enableNotificationsButton.textContent = "Installez d’abord l’application";
      enableNotificationsButton.disabled = true;
      return;
    }
    const permission = notificationPermission();
    if (permission === "denied") {
      notificationStatus.textContent = "Les notifications sont bloquées par le navigateur. Autorisez-les dans les réglages du site.";
      enableNotificationsButton.textContent = "Notifications bloquées";
      enableNotificationsButton.disabled = true;
      return;
    }
    if (pushBusy) {
      notificationStatus.textContent = "Mise à jour des notifications…";
      enableNotificationsButton.textContent = "Un instant…";
      enableNotificationsButton.disabled = true;
      return;
    }
    if (pushStatus === "error") {
      notificationStatus.textContent = pushError || "Impossible de synchroniser les notifications push.";
      enableNotificationsButton.textContent = "Réessayer";
      return;
    }
    const active = pushStatus === "synced" ||
      (pushSubscription && state.notificationsEnabled && permission === "granted");
    if (active) {
      notificationStatus.textContent = "Notifications push activées, même lorsque l’application est fermée.";
      enableNotificationsButton.textContent = "Désactiver les notifications";
      return;
    }
    notificationStatus.textContent = "Recevez une alerte même lorsque l’application est fermée.";
    enableNotificationsButton.textContent = "Activer les notifications";
  }

  async function enablePush() {
    if (!pushSupported()) {
      showToast("Les notifications push ne sont pas disponibles sur ce navigateur.");
      updateNotificationUi();
      return;
    }
    if (pushNeedsInstall()) {
      updateNotificationUi();
      return;
    }
    if (pushBusy) return;
    unlockMessageSound();
    pushBusy = true;
    pushError = "";
    updateNotificationUi();
    let permission = notificationPermission();
    if (permission === "default") {
      try {
        permission = await Notification.requestPermission();
      } catch (error) {
        console.warn("Demande de permission notification impossible.", error);
      }
    }
    if (permission !== "granted") {
      setNotificationsPreference(false);
      pushStatus = "idle";
      pushBusy = false;
      showToast(permission === "denied" ? "Notifications bloquées par le navigateur." : "Permission de notification non accordée.");
      updateNotificationUi();
      return;
    }

    try {
      const registration = await getServiceWorkerRegistration();
      const key = await fetchVapidPublicKey(true);
      const subscription = await createPushSubscription(registration, key);
      await uploadPushSubscription(subscription);
      pushSubscription = subscription;
      pushStatus = "synced";
      setNotificationsPreference(true);
    } catch (error) {
      console.warn("Activation des notifications push impossible.", error);
      pushStatus = "error";
      if (error && error.name === "NotAllowedError") {
        pushError = "Notifications bloquées par le navigateur.";
        setNotificationsPreference(false);
      } else if (error && error.status === 503) {
        pushError = "Les notifications push ne sont pas configurées sur le serveur.";
      } else {
        pushError = "Impossible d’activer les notifications push.";
      }
      showToast(pushError);
    } finally {
      pushBusy = false;
      updateNotificationUi();
    }
  }

  async function disablePush(options = {}) {
    const { deleteServer = true } = options;
    if (pushBusy) return;
    pushBusy = true;
    updateNotificationUi();
    const subscription = pushSubscription;
    try {
      if (deleteServer && subscription && subscription.endpoint) {
        await api("/push/subscription", {
          method: "DELETE",
          body: JSON.stringify({ endpoint: subscription.endpoint }),
          timeoutMs: 4000
        }).catch(() => {});
      }
      if (subscription) await subscription.unsubscribe().catch(() => {});
    } finally {
      pushSubscription = null;
      pushStatus = "idle";
      pushError = "";
      setNotificationsPreference(false);
      pushBusy = false;
      updateNotificationUi();
    }
  }

  async function initPushInternal() {
    updateNotificationUi();
    if (!state.id || !pushSupported() || pushNeedsInstall() || notificationPermission() === "denied") return;
    try {
      vapidPublicKey = await fetchVapidPublicKey();
    } catch (error) {
      console.warn("Clé publique de notification indisponible.", error);
      return;
    }
    if (notificationPermission() !== "granted") {
      pushStatus = "idle";
      updateNotificationUi();
      return;
    }
    try {
      const registration = await getServiceWorkerRegistration();
      let subscription = await registration.pushManager.getSubscription();
      if (subscription && !subscriptionMatchesKey(subscription, vapidPublicKey)) {
        await subscription.unsubscribe().catch(() => {});
        subscription = null;
      }
      if (!subscription) {
        if (!state.notificationsEnabled) {
          pushSubscription = null;
          pushStatus = "idle";
          return;
        }
        subscription = await createPushSubscription(registration, vapidPublicKey);
      }
      pushSubscription = subscription;
      await uploadPushSubscription(subscription);
      pushStatus = "synced";
      pushError = "";
      setNotificationsPreference(true);
    } catch (error) {
      console.warn("Synchronisation des notifications push impossible.", error);
      pushStatus = "error";
      pushError = "Impossible de synchroniser les notifications push.";
    } finally {
      updateNotificationUi();
    }
  }

  function initPush() {
    if (pushInitPromise) return pushInitPromise;
    pushInitPromise = initPushInternal().finally(() => {
      pushInitPromise = null;
    });
    return pushInitPromise;
  }

  function maybeRecoverPush() {
    if (!ready || !state.notificationsEnabled) return;
    if (notificationPermission() !== "granted" || pushNeedsInstall() || !pushSupported()) return;
    const now = Date.now();
    if (now - lastPushRecoveryAt < 60000) return;
    lastPushRecoveryAt = now;
    initPush().catch(() => {});
  }

  function maybeNotifyIncomingMessage(contact, message) {
    if (!contact || !message || message.from === state.id) return;
    if (!state.notificationsEnabled || notificationPermission() !== "granted") return;
    const isHidden = document.hidden || !document.hasFocus();
    if (!isHidden) return;
    const key = `${contact.id}:${message.id}`;
    if (key === lastNotifiedKey) return;
    lastNotifiedKey = key;
    const title = contact.name || "Nouveau message";
    const body = messagePreviewText(message);
    const silent = Boolean(state.dndEnabled);
    const notificationOptions = {
      body,
      tag: "chathouz-" + contact.id + "-" + message.id,
      renotify: !silent,
      silent,
      vibrate: silent ? [] : [180, 80, 180],
      icon: PUSH_ICON,
      badge: PUSH_BADGE,
      data: { url: "/?chat=" + contact.id, chatId: contact.id }
    };
    (async () => {
      if ("serviceWorker" in navigator) {
        try {
          const registration = await withTimeout(navigator.serviceWorker.ready, 3000, "Service worker indisponible.");
          await registration.showNotification(title, notificationOptions);
          return;
        } catch (error) {
          console.warn("Notification via le service worker impossible.", error);
        }
      }
      try {
        const notification = new Notification(title, {
          body,
          tag: notificationOptions.tag,
          renotify: !silent,
          silent,
          vibrate: notificationOptions.vibrate,
          icon: PUSH_ICON
        });
        notification.onclick = () => {
          window.focus();
          selectContact(contact.id).catch((error) => {
            console.error("Impossible d'ouvrir la conversation depuis la notification.", error);
          });
          notification.close();
        };
        setTimeout(() => notification.close(), 6000);
      } catch (error) {
        console.warn("Impossible d'afficher la notification.", error);
      }
    })();
  }

  function readChatIdFromLocation() {
    try {
      return normalizeAccountId(new URLSearchParams(window.location.search).get("chat"));
    } catch {
      return null;
    }
  }

  function clearChatQuery() {
    try {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("chat")) return;
      url.searchParams.delete("chat");
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch {
      // URL non modifiable : la navigation reste fonctionnelle.
    }
  }

  async function openChatById(rawId) {
    const id = normalizeAccountId(rawId);
    if (!id) {
      showToast("Conversation introuvable.");
      return false;
    }
    let contact = state.contacts.find((entry) => entry.id === id);
    if (!contact) {
      await syncFriendRequests(false).catch(() => {});
      contact = state.contacts.find((entry) => entry.id === id);
    }
    if (!contact) {
      showToast("Cette conversation n’est plus disponible.");
      return false;
    }
    await selectContact(id);
    return true;
  }

  async function consumePendingChat() {
    if (!pendingChatId || !ready || !state.id) return;
    const id = pendingChatId;
    pendingChatId = null;
    clearChatQuery();
    await openChatById(id);
  }

  function queueChatNavigation(rawId) {
    const id = normalizeAccountId(rawId);
    if (!id) return;
    pendingChatId = id;
    if (ready && state.id) {
      consumePendingChat().catch((error) => {
        console.warn("Ouverture de la conversation demandée impossible.", error);
      });
    }
  }

  function handleServiceWorkerMessage(event) {
    const data = event.data;
    if (!data || data.type !== "push:navigate") return;
    let id = normalizeAccountId(data.chatId);
    if (!id && typeof data.url === "string") {
      try {
        id = normalizeAccountId(new URL(data.url, window.location.origin).searchParams.get("chat"));
      } catch {
        id = null;
      }
    }
    if (id) queueChatNavigation(id);
  }

  function updateInstallUi() {
    if (!installAppButton || !installAppStatus) return;
    if (isStandaloneApp()) {
      installAppStatus.textContent = "Chathouz est installé sur cet appareil.";
      installAppButton.hidden = true;
      return;
    }
    if (isIosDevice()) {
      installAppStatus.textContent = "Sur iPhone ou iPad, touchez Partager puis « Sur l’écran d’accueil ».";
      installAppButton.hidden = true;
      return;
    }
    if (deferredInstallPrompt) {
      installAppStatus.textContent = "Installez Chathouz sur votre écran d’accueil pour un accès rapide.";
      installAppButton.hidden = false;
      return;
    }
    installAppStatus.textContent = "Utilisez le menu du navigateur pour installer Chathouz.";
    installAppButton.hidden = true;
  }

  async function promptInstall() {
    const promptEvent = deferredInstallPrompt;
    if (!promptEvent) {
      updateInstallUi();
      return;
    }
    deferredInstallPrompt = null;
    promptEvent.prompt();
    try {
      await promptEvent.userChoice;
    } catch (error) {
      console.warn("Invite d’installation impossible.", error);
    }
    updateInstallUi();
  }

  async function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return null;
    try {
      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none"
      });
      swRegistration = registration;
      registration.update().catch(() => {});
      return registration;
    } catch (error) {
      console.warn("Service worker indisponible.", error);
      return null;
    }
  }

  function togglePushNotifications() {
    if (pushStatus === "error") {
      enablePush();
      return;
    }
    if (pushSubscription || pushStatus === "synced") {
      disablePush();
      return;
    }
    enablePush();
  }

  function connectionLabel() {
    return realtimeReady ? "Temps réel" : "Connecté au serveur";
  }

  function syncIntervalMs() {
    return realtimeReady ? REALTIME_SYNC_INTERVAL_MS : BACKGROUND_SYNC_INTERVAL_MS;
  }

  function sendRealtimePayload(payload) {
    const socket = realtimeSocket;
    if (!realtimeReady || !socket || socket.readyState !== WebSocket.OPEN) return false;
    try {
      socket.send(JSON.stringify(payload));
      return true;
    } catch (error) {
      console.warn("Envoi temps réel impossible.", error);
      return false;
    }
  }

  function sendRealtimeVisibility(visible) {
    return sendRealtimePayload({ type: "visibility", visible: Boolean(visible) });
  }

  function stopRealtimeVisibilityHeartbeat() {
    clearInterval(realtimeVisibilityTimer);
    realtimeVisibilityTimer = null;
  }

  function startRealtimeVisibilityHeartbeat() {
    stopRealtimeVisibilityHeartbeat();
    sendRealtimeVisibility(!document.hidden);
    realtimeVisibilityTimer = setInterval(() => {
      if (document.hidden) {
        stopRealtimeVisibilityHeartbeat();
        return;
      }
      if (!sendRealtimeVisibility(true)) stopRealtimeVisibilityHeartbeat();
    }, REALTIME_VISIBILITY_HEARTBEAT_MS);
  }

  function markSelectedConversationRead() {
    const contact = currentContact();
    if (contact) sendRealtimePayload({ type: "read", with: contact.id });
  }

  async function connectRealtime() {
    if (!ready || !state.id || !state.token || document.hidden) return;
    if (realtimeConnectInFlight) return;
    const current = realtimeSocket;
    if (current && (current.readyState === WebSocket.OPEN || current.readyState === WebSocket.CONNECTING)) return;
    realtimeConnectInFlight = true;
    try {
      const issued = await api("/realtime-ticket", { method: "POST", body: "{}", timeoutMs: 8000 });
      if (!ready || document.hidden) return;
      const scheme = window.location.protocol === "https:" ? "wss:" : "ws:";
      const socket = new WebSocket(
        scheme + "//" + window.location.host + "/ws?ticket=" + encodeURIComponent(issued.ticket)
      );
      realtimeSocket = socket;
      socket.addEventListener("message", (event) => {
        if (realtimeSocket !== socket) return;
        handleRealtimeEvent(event.data).catch((error) => {
          console.warn("Événement temps réel ignoré.", error);
        });
      });
      socket.addEventListener("close", (event) => handleRealtimeClose(socket, event));
      socket.addEventListener("error", () => {
        // La fermeture qui suit déclenche la reconnexion.
      });
    } catch (error) {
      if (error.status === 401) {
        handleExpiredSession("Votre session a expiré ou a été déconnectée. Reconnectez-vous.");
        return;
      }
      console.warn("Connexion temps réel indisponible.", error);
      scheduleRealtimeReconnect();
    } finally {
      realtimeConnectInFlight = false;
    }
  }

  function scheduleRealtimeReconnect() {
    if (!ready || document.hidden || reconnectTimer) return;
    const exponent = Math.min(realtimeAttempts, 5);
    const base = Math.min(REALTIME_RECONNECT_MAX_MS, 1000 * Math.pow(2, exponent));
    const delay = Math.round(base / 2 + Math.random() * (base / 2));
    realtimeAttempts += 1;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      connectRealtime();
    }, delay);
  }

  function disconnectRealtime() {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    stopRealtimeVisibilityHeartbeat();
    if (realtimeReady) sendRealtimeVisibility(false);
    const socket = realtimeSocket;
    realtimeSocket = null;
    realtimeReady = false;
    realtimeAttempts = 0;
    if (socket) {
      try {
        socket.close(1000, "client");
      } catch (error) {
        // Déjà fermée.
      }
    }
  }

  function handleRealtimeClose(socket, event) {
    if (realtimeSocket !== socket) return;
    stopRealtimeVisibilityHeartbeat();
    realtimeSocket = null;
    const wasReady = realtimeReady;
    realtimeReady = false;
    if (event && event.code === 4001) {
      handleExpiredSession("Votre session a été révoquée. Reconnectez-vous.");
      return;
    }
    if (!ready || document.hidden) return;
    backgroundSyncDelay = BACKGROUND_SYNC_INTERVAL_MS;
    if (wasReady) setConnection("online", "Connecté au serveur");
    scheduleTypingStatusPoll(0);
    scheduleBackgroundSync(0);
    scheduleRealtimeReconnect();
  }

  async function handleRealtimeEvent(raw) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (error) {
      return;
    }
    if (!data || typeof data !== "object") return;

    if (data.type === "hello") {
      if (!ready || !state.id) return;
      realtimeReady = true;
      realtimeAttempts = 0;
      startRealtimeVisibilityHeartbeat();
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      backgroundSyncDelay = REALTIME_SYNC_INTERVAL_MS;
      clearTimeout(typingStatusTimer);
      typingStatusTimer = null;
      setConnection("online", "Temps réel");
      scheduleBackgroundSync(0);
      if (state.selectedId) {
        markSelectedConversationRead();
        refreshTypingStatus().catch(() => {});
      }
      return;
    }

    if (!ready) return;

    if (data.type === "message:new") {
      await applyRealtimeMessage(data.message, data.clientId);
      if (data.message.type === "location" && data.message.locationTracking === true) {
        handleLocationUpdate(data.message);
      }
    } else if (data.type === "message:updated") {
      await applyRealtimeMessageUpdate(data.message);
    } else if (data.type === "message:deleted") {
      applyRealtimeMessageDeletion(data.id);
    } else if (data.type === "messages:read") {
      applyRealtimeReadReceipt(data);
    } else if (data.type === "typing") {
      applyRealtimeTyping(data);
    } else if (data.type === "presence") {
      applyRealtimePresence(data.userId, data.online === true);
    } else if (data.type === "friends:changed") {
      scheduleFriendsRefresh();
    } else if (data.type === "session:revoked") {
      handleExpiredSession("Votre session a été révoquée. Reconnectez-vous.");
    }
  }

  function realtimeContactForMessage(message) {
    if (!message || typeof message.id !== "string") return null;
    const peerId = message.from === state.id ? message.to : message.from;
    return state.contacts.find((contact) => contact.id === peerId) || null;
  }

  function findPendingMessageIndex(contact, message, clientId) {
    if (!contact || !message || message.from !== state.id) return -1;
    if (typeof clientId === "string" && clientId) {
      const byClientId = contact.messages.findIndex((known) => known.pending && known.id === clientId);
      if (byClientId >= 0) return byClientId;
    }
    return contact.messages.findIndex((known) => {
      if (!known.pending || known.type !== message.type) return false;
      if (message.type === "text") return known.content === message.content;
      if (message.type === "audio" && Number.isFinite(known.durationMs) && Number.isFinite(message.durationMs)) {
        return Math.abs(known.durationMs - message.durationMs) <= 2000;
      }
      return true;
    });
  }

  function upsertSavedMessage(contact, savedMessage, options = {}) {
    const { tempId = null, clientId = null } = options;
    const existingIndex = contact.messages.findIndex((known) => known.id === savedMessage.id);
    const pendingIndex = tempId
      ? contact.messages.findIndex((known) => known.id === tempId)
      : findPendingMessageIndex(contact, savedMessage, clientId);

    if (existingIndex >= 0) {
      contact.messages[existingIndex] = savedMessage;
      let reconciledFromId = null;
      if (pendingIndex >= 0 && pendingIndex !== existingIndex) {
        reconciledFromId = contact.messages[pendingIndex].id;
        contact.messages.splice(pendingIndex, 1);
      }
      return { isNew: false, reconciledFromId };
    }
    if (pendingIndex >= 0) {
      const reconciledFromId = contact.messages[pendingIndex].id;
      contact.messages[pendingIndex] = savedMessage;
      return { isNew: false, reconciledFromId };
    }
    contact.messages.push(savedMessage);
    return { isNew: true, reconciledFromId: null };
  }

  async function applyRealtimeMessage(message, clientId) {
    const contact = realtimeContactForMessage(message);
    if (!contact) return;
    await decryptMessageIfNeeded(message);

    const { isNew, reconciledFromId } = upsertSavedMessage(contact, message, { clientId });
    contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));

    if (isNew && message.from !== state.id) {
      if (contact.id === state.selectedId && !document.hidden) {
        contact.unreadCount = 0;
        markSelectedConversationRead();
      } else {
        contact.unreadCount = (contact.unreadCount || 0) + 1;
      }
      playMessageSound();
      maybeNotifyIncomingMessage(contact, message);
    }

    if (message.revision && Number.isFinite(Number(message.revision))) {
      contact.syncCursor = Math.max(Number(contact.syncCursor || 0), Number(message.revision));
    }

    persist();
    updateContactRow(contact);
    if (!welcomeScreen || !welcomeScreen.hidden) renderHome();

    if (state.selectedId === contact.id) {
      if (reconciledFromId) {
        reconcileTempMessageInDom(reconciledFromId, message, contact);
      } else if (isNew) {
        appendOrUpdateSingleMessage(contact, message, true);
      } else {
        reconcileTempMessageInDom(message.id, message, contact);
      }
    }
  }

  async function applyRealtimeMessageUpdate(message) {
    const contact = realtimeContactForMessage(message);
    if (!contact) return;
    await decryptMessageIfNeeded(message);
    const index = contact.messages.findIndex((known) => known.id === message.id);
    if (index === -1) {
      contact.messages.push(message);
      contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
    } else {
      contact.messages[index] = message;
    }
    persist();
    updateContactRow(contact);
    if (!welcomeScreen || !welcomeScreen.hidden) renderHome();
    if (state.selectedId === contact.id) {
      const existingNode = messageArea.querySelector('[data-message-id="' + message.id + '"]');
      if (existingNode) {
        existingNode.replaceWith(createMessageElement(message, contact));
      } else {
        renderMessages(contact);
      }
    }
  }

  function applyRealtimeMessageDeletion(messageId) {
    for (const contact of state.contacts) {
      const index = contact.messages.findIndex((known) => known.id === messageId);
      if (index === -1) continue;
      contact.messages.splice(index, 1);
      if (editingMessageId === messageId) editingMessageId = null;
      persist();
      updateContactRow(contact);
      if (!welcomeScreen || !welcomeScreen.hidden) renderHome();
      if (state.selectedId === contact.id) {
        const row = messageArea.querySelector('[data-message-id="' + messageId + '"]');
        if (row) {
          row.style.transition = "opacity 160ms ease, transform 160ms ease";
          row.style.opacity = "0";
          row.style.transform = "scale(0.92)";
          setTimeout(() => {
            row.remove();
            if (!contact.messages.length) renderMessages(contact);
          }, 160);
        } else {
          renderMessages(contact);
        }
      }
      return;
    }
  }

  function applyRealtimeReadReceipt(data) {
    if (!data || !Array.isArray(data.messageIds)) return;
    const peerId = data.by === state.id ? data.with : data.by;
    const contact = state.contacts.find((entry) => entry.id === peerId);
    if (!contact) return;
    const ids = new Set(data.messageIds);
    let changed = false;
    for (const message of contact.messages) {
      if (ids.has(message.id) && data.readAt && message.readAt !== data.readAt) {
        message.readAt = data.readAt;
        changed = true;
        if (state.selectedId === contact.id) {
          const row = messageArea.querySelector('[data-message-id="' + message.id + '"]');
          if (row) {
            const receipt = row.querySelector(".message-receipt");
            if (receipt) {
              receipt.className = "message-receipt read";
              receipt.textContent = "Vu";
            }
          }
        }
      }
    }
    if (data.by === state.id && contact.unreadCount) {
      contact.unreadCount = 0;
      changed = true;
    }
    if (!changed) return;
    persist();
    updateContactRow(contact);
  }

  function refreshChatPresence() {
    const contact = currentContact();
    if (!contact) return;
    chatPresence.textContent = contact.isTyping
      ? "En train d'écrire..."
      : contact.isOnline ? "En ligne" : "Hors ligne";
    chatPresence.classList.toggle("online", contact.isOnline || Boolean(contact.isTyping));
    chatPresence.classList.toggle("typing", Boolean(contact.isTyping));
  }

  function applyRealtimeTyping(data) {
    if (!data || data.to !== state.id || data.from === state.id) return;
    const contact = state.contacts.find((entry) => entry.id === data.from);
    if (!contact) return;
    contact.isTyping = data.typing === true;
    const existing = typingExpiryTimers.get(contact.id);
    if (existing) {
      clearTimeout(existing);
      typingExpiryTimers.delete(contact.id);
    }
    if (contact.isTyping) {
      typingExpiryTimers.set(contact.id, setTimeout(() => {
        typingExpiryTimers.delete(contact.id);
        const current = state.contacts.find((entry) => entry.id === contact.id);
        if (current) {
          current.isTyping = false;
          updateContactRow(current);
        }
        refreshChatPresence();
      }, TYPING_EXPIRY_MS));
    }
    updateContactRow(contact);
    refreshChatPresence();
  }

  function applyRealtimePresence(userId, online) {
    const contact = state.contacts.find((entry) => entry.id === userId);
    if (!contact) return;
    contact.isOnline = online;
    updateContactRow(contact);
    if (!welcomeScreen || !welcomeScreen.hidden) renderHome();
    if (state.selectedId === contact.id) refreshChatPresence();
  }

  function scheduleFriendsRefresh() {
    if (!ready || friendsRefreshTimer) return;
    friendsRefreshTimer = setTimeout(() => {
      friendsRefreshTimer = null;
      if (!ready || document.hidden) return;
      syncFriendRequests(true).catch((error) => {
        console.warn("Actualisation des amis impossible.", error);
        if (error.status === 401) handleServerFailure(error, "Impossible d'actualiser vos amis.");
      });
    }, 250);
  }

  function setConnection(status, message) {
    connectionAvailable = status === "online";
    connectionStatus.textContent = message;
    const indicator = document.querySelector(".status-dot");
    indicator.classList.toggle("offline", status === "offline");
    indicator.classList.toggle("connecting", status === "connecting");
    contactInput.disabled = !ready || !connectionAvailable;
    form.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    if (editProfileName) editProfileName.disabled = !ready || !connectionAvailable;
    if (profileNameInput) profileNameInput.disabled = !ready || !connectionAvailable;
    if (profileNameForm) profileNameForm.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    profilePhotoInput.disabled = !ready || !connectionAvailable;
    openAccountModal.disabled = !ready || !connectionAvailable;
    profileOpenButton.disabled = !ready || !connectionAvailable;
    if (openAddFriendDialogBtn) openAddFriendDialogBtn.disabled = !ready || !connectionAvailable;
    if (shareCodeButton) shareCodeButton.disabled = !ready || !state.id;
    if (storiesStrip) {
      storiesStrip.querySelectorAll(".story-item").forEach((button) => {
        button.disabled = !ready || !connectionAvailable;
      });
    }
    chatProfileButton.disabled = !ready || !connectionAvailable || !currentContact();
    viewContactProfileButton.disabled = !ready || !connectionAvailable || !currentContact();
    contactList.querySelectorAll(".contact-profile-trigger").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    updateProfileDialogAvailability();
    suggestionList.querySelectorAll(".suggestion-add").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    composer.querySelectorAll("button").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    messageInput.disabled = !ready || !connectionAvailable;
  }

  function escapeCode(value) {
    return value.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  }

  function colorFor(value) {
    let hash = 0;
    for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) | 0;
    return COLORS[Math.abs(hash) % COLORS.length];
  }

  function initials(name) {
    return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase() || "?";
  }

  function renderAvatar(element, name, photo) {
    element.replaceChildren();
    if (photo) {
      const image = document.createElement("img");
      image.className = "avatar-photo";
      image.src = photo;
      image.alt = "";
      element.append(image);
    } else {
      element.textContent = initials(name || "Moi");
    }
  }

  function currentContact() {
    return state.contacts.find((contact) => contact.id === state.selectedId) || null;
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 560px)").matches || window.matchMedia("(pointer: coarse)").matches;
  }

  function sendPresenceHeartbeat() {
    return api("/presence", { method: "POST", body: "{}" });
  }

  function renewPresence() {
    if (!ready) return;
    sendPresenceHeartbeat()
      .then((result) => {
        if (result && result.securityAlert) {
          state.lastBlockedAttempt = result.securityAlert;
          if (accountDialog.open) refreshAccountDialogUi();
          showToast("🔒 Tentative de connexion bloquée depuis " + result.securityAlert.device + ".");
        }
      })
      .catch((error) => {
        console.error("Impossible de renouveler le statut de présence.", error);
        if (error.status === 401) handleServerFailure(error, "Impossible de renouveler votre statut.");
      });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  const timeFormatter = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  function messageEquals(left, right) {
    if (left === right) return true;
    if (!left || !right) return false;
    if (
      left.id !== right.id ||
      left.from !== right.from ||
      left.to !== right.to ||
      left.type !== right.type ||
      left.content !== right.content ||
      left.updatedAt !== right.updatedAt ||
      left.readAt !== right.readAt ||
      left.deletedAt !== right.deletedAt ||
      Boolean(left.pending) !== Boolean(right.pending) ||
      Boolean(left.failed) !== Boolean(right.failed)
    ) {
      return false;
    }
    const leftReactions = left.reactions || {};
    const rightReactions = right.reactions || {};
    const leftKeys = Object.keys(leftReactions);
    const rightKeys = Object.keys(rightReactions);
    if (leftKeys.length !== rightKeys.length) return false;
    for (const key of leftKeys) {
      const leftUsers = leftReactions[key] || [];
      const rightUsers = rightReactions[key] || [];
      if (leftUsers.length !== rightUsers.length) return false;
      for (let i = 0; i < leftUsers.length; i++) {
        if (leftUsers[i] !== rightUsers[i]) return false;
      }
    }
    return true;
  }

  function messageArraysEqual(left, right) {
    if (left === right) return true;
    if (!left || !right || left.length !== right.length) return false;
    for (let i = 0; i < left.length; i++) {
      if (!messageEquals(left[i], right[i])) return false;
    }
    return true;
  }

  function formatTime(timestamp) {
    try {
      return timeFormatter.format(new Date(timestamp));
    } catch {
      return "";
    }
  }

  function localDateKey(date) {
    return date.getFullYear() + "-" + date.getMonth() + "-" + date.getDate();
  }

  function formatDay(timestamp) {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (localDateKey(date) === localDateKey(today)) return "Aujourd’hui";
    if (localDateKey(date) === localDateKey(yesterday)) return "Hier";
    try {
      return dayFormatter.format(date);
    } catch {
      return "";
    }
  }

  function messagePreviewText(message) {
    if (!message) return "";
    if (message.deletedAt || message.type === "deleted") return "Message supprimé.";
    if (message.type === "image") return "Photo";
    if (message.type === "audio") return "Note vocale";
    return String(message.content || "").replace(/\s+/g, " ").trim().slice(0, 80);
  }


  async function toggleReaction(messageId, emoji) {
    const contact = currentContact();
    if (!contact) return;
    rememberRecentReaction(emoji);
    try {
      const result = await api("/messages/" + encodeURIComponent(messageId) + "/reactions", {
        method: "POST",
        body: JSON.stringify({ emoji })
      });
      const index = contact.messages.findIndex((message) => message.id === messageId);
      if (index >= 0) contact.messages[index] = result.message;
      persist();
      if (state.selectedId === contact.id) {
        const existingNode = messageArea.querySelector('[data-message-id="' + messageId + '"]');
        if (existingNode) {
          existingNode.replaceWith(createMessageElement(result.message, contact));
        } else {
          renderMessages(contact);
        }
      }
      updateContactRow(contact);
    } catch (error) {
      handleServerFailure(error, "Impossible d'ajouter la réaction.");
    }
  }

  function myReactionEmoji(message) {
    const reactions = message && message.reactions;
    if (!reactions || typeof reactions !== "object") return null;
    for (const [emoji, users] of Object.entries(reactions)) {
      if (Array.isArray(users) && users.includes(state.id)) return emoji;
    }
    return null;
  }

  function reactionUsersLabel(users, contact) {
    return users.map((id) => {
      if (id === state.id) return "Vous";
      if (contact && id === contact.id) return contact.name;
      return "Ami";
    }).join(", ");
  }

  function markSelectedReactionChoices() {
    const contact = currentContact();
    const message = contact && reactionPickerMessageId
      ? contact.messages.find((entry) => entry.id === reactionPickerMessageId)
      : null;
    const selected = message ? myReactionEmoji(message) : null;
    reactionPanels.querySelectorAll(".reaction-choice").forEach((button) => {
      const active = button.dataset.emoji === selected;
      button.classList.toggle("selected", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function makeReactionGrid(items) {
    const grid = document.createElement("div");
    grid.className = "reaction-grid";
    for (const emoji of items) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "reaction-choice";
      button.dataset.emoji = emoji;
      button.textContent = emoji;
      button.title = emoji;
      button.setAttribute("aria-label", "Réagir avec " + emoji);
      grid.append(button);
    }
    grid.addEventListener("click", (event) => {
      const button = event.target.closest(".reaction-choice");
      if (button && button.dataset.emoji) {
        chooseReaction(button.dataset.emoji);
      }
    });
    return grid;
  }

  function chooseReaction(emoji) {
    const messageId = reactionPickerMessageId;
    closeReactionPicker();
    if (messageId) toggleReaction(messageId, emoji);
  }

  function showReactionGroup(groupId) {
    reactionPickerActiveGroup = groupId;
    reactionSearch.value = "";
    const panels = reactionPanels.querySelectorAll(".reaction-panel");
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.group !== groupId;
    });
    reactionTabs.hidden = false;
    reactionTabs.querySelectorAll(".reaction-tab").forEach((tab) => {
      const active = tab.dataset.group === groupId;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (groupId === "recent") {
      const recent = loadRecentReactions();
      const panel = reactionPanels.querySelector('.reaction-panel[data-group="recent"]');
      if (panel) {
        panel.replaceChildren();
        if (recent.length) panel.append(makeReactionGrid(recent));
        else {
          const empty = document.createElement("p");
          empty.className = "reaction-empty";
          empty.textContent = "Vos dernières réactions apparaîtront ici.";
          panel.append(empty);
        }
      }
    }
    markSelectedReactionChoices();
  }

  function showReactionSearch(query) {
    const results = searchEmojiChoices(query);
    const panel = reactionPanels.querySelector(".reaction-search-results");
    if (!panel) return;
    reactionTabs.hidden = true;
    reactionPanels.querySelectorAll(".reaction-panel").forEach((entry) => {
      entry.hidden = entry !== panel;
    });
    panel.hidden = false;
    panel.replaceChildren();
    if (!results.length) {
      const empty = document.createElement("p");
      empty.className = "reaction-empty";
      empty.textContent = "Aucun emoji trouvé.";
      panel.append(empty);
      return;
    }
    panel.append(makeReactionGrid(results));
    markSelectedReactionChoices();
  }

  function renderReactionQuick(message) {
    reactionQuick.replaceChildren();
    const selected = myReactionEmoji(message);
    const emojis = Array.from(new Set([
      ...(selected ? [selected] : []),
      ...loadRecentReactions(),
      ...QUICK_REACTIONS
    ])).slice(0, 8);
    for (const emoji of emojis) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "reaction-quick-btn" + (emoji === selected ? " selected" : "");
      button.textContent = emoji;
      button.title = emoji === selected ? "Retirer ma réaction" : "Réagir avec " + emoji;
      button.setAttribute("aria-label", button.title);
      button.addEventListener("click", () => chooseReaction(emoji));
      reactionQuick.append(button);
    }
  }

  function positionReactionPicker(anchor) {
    if (!reactionPickerCard) return;
    if (window.matchMedia("(max-width: 720px)").matches) {
      reactionPickerCard.style.left = "";
      reactionPickerCard.style.top = "";
      return;
    }
    const rect = anchor && anchor.getBoundingClientRect
      ? anchor.getBoundingClientRect()
      : { left: window.innerWidth / 2, right: window.innerWidth / 2, top: window.innerHeight / 2, bottom: window.innerHeight / 2, width: 0 };
    const width = reactionPickerCard.offsetWidth || 380;
    const height = reactionPickerCard.offsetHeight || 420;
    const margin = 12;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(window.innerWidth - width - margin, left));
    let top = rect.top - height - margin;
    if (top < margin) top = Math.min(window.innerHeight - height - margin, rect.bottom + margin);
    reactionPickerCard.style.left = Math.round(left) + "px";
    reactionPickerCard.style.top = Math.round(top) + "px";
  }

  let reactionPickerBuilt = false;
  function ensureReactionPicker() {
    if (reactionPickerBuilt) return;
    reactionPickerBuilt = true;
    buildReactionPicker();
  }

  function openReactionPicker(messageId, anchor) {
    const contact = currentContact();
    const message = contact && contact.messages.find((entry) => entry.id === messageId);
    if (!message || message.deletedAt) return;
    if (!reactionPicker) return;
    ensureReactionPicker();
    const selection = window.getSelection();
    if (selection) selection.removeAllRanges();
    emojiPicker.hidden = true;
    closeChatMenu();
    reactionPickerMessageId = messageId;
    reactionPickerAnchor = anchor || null;
    reactionPickerPreviousFocus = document.activeElement;
    reactionPicker.hidden = false;
    document.body.classList.add("reaction-picker-open");
    reactionPickerTitle.textContent = "Réagir à ce message";
    renderReactionQuick(message);
    showReactionGroup(loadRecentReactions().length ? "recent" : "smileys");
    requestAnimationFrame(() => {
      positionReactionPicker(reactionPickerAnchor);
      reactionPickerCard.focus({ preventScroll: true });
    });
  }

  function closeReactionPicker(restoreFocus = true) {
    if (!reactionPicker || reactionPicker.hidden) return;
    reactionPicker.hidden = true;
    reactionPickerMessageId = null;
    reactionPickerAnchor = null;
    document.body.classList.remove("reaction-picker-open");
    if (restoreFocus && reactionPickerPreviousFocus && typeof reactionPickerPreviousFocus.focus === "function") {
      reactionPickerPreviousFocus.focus({ preventScroll: true });
    }
    reactionPickerPreviousFocus = null;
  }

  function buildReactionPicker() {
    if (!reactionPicker || !reactionTabs || !reactionPanels) return;
    const groups = [
      { id: "recent", icon: "🕘", name: "Réactions récentes" },
      ...EMOJI_GROUPS
    ];
    for (const [index, group] of groups.entries()) {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "reaction-tab" + (index === 0 ? " active" : "");
      tab.dataset.group = group.id;
      tab.textContent = group.icon;
      tab.title = group.name;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", index === 0 ? "true" : "false");
      tab.setAttribute("aria-label", group.name);
      reactionTabs.append(tab);

      const panel = document.createElement("div");
      panel.className = "reaction-panel";
      panel.dataset.group = group.id;
      panel.setAttribute("role", "tabpanel");
      panel.hidden = index !== 0;
      if (group.items && group.items.length) panel.append(makeReactionGrid(group.items));
      reactionPanels.append(panel);
    }

    const searchPanel = document.createElement("div");
    searchPanel.className = "reaction-panel reaction-search-results";
    searchPanel.hidden = true;
    reactionPanels.append(searchPanel);

    reactionTabs.addEventListener("click", (event) => {
      const tab = event.target.closest(".reaction-tab");
      if (!tab) return;
      showReactionGroup(tab.dataset.group);
    });
    reactionSearch.addEventListener("input", () => {
      const query = reactionSearch.value.trim();
      if (!query) {
        showReactionGroup(reactionPickerActiveGroup);
        return;
      }
      showReactionSearch(query);
    });
    reactionPickerClose.addEventListener("click", () => closeReactionPicker());
    reactionPicker.querySelectorAll("[data-close-reaction-picker]").forEach((element) => {
      element.addEventListener("click", () => closeReactionPicker());
    });
    reactionPicker.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeReactionPicker();
      }
    });
    window.addEventListener("resize", () => {
      if (!reactionPicker.hidden) positionReactionPicker(reactionPickerAnchor);
      const contact = currentContact();
      if (contact) {
        if (isMobileViewport()) shell.classList.add("mobile-chat");
        else shell.classList.remove("mobile-chat");
      }
    });
  }

  function sendTypingState(isTyping) {
    const contact = currentContact();
    if (!contact || !ready) return Promise.resolve();
    if (sendRealtimePayload({ type: "typing", to: contact.id, typing: Boolean(isTyping) })) {
      return Promise.resolve();
    }
    return api("/typing", {
      method: "POST",
      body: JSON.stringify({ to: contact.id, typing: Boolean(isTyping) })
    }).catch((error) => {
      if (error.status !== 401 && error.status !== 403 && error.status !== 404) {
        console.warn("Impossible d'envoyer l'état de saisie.", error);
      }
    });
  }

  function scheduleTypingPing() {
    clearTimeout(typingTimer);
    if (!typingPingInFlight) {
      typingPingInFlight = true;
      sendTypingState(true).finally(() => { typingPingInFlight = false; });
    }
    typingTimer = setTimeout(() => { sendTypingState(false); }, 1800);
  }

  function stopTypingPing() {
    clearTimeout(typingTimer);
    typingTimer = null;
    sendTypingState(false);
  }

  async function refreshTypingStatus() {
    const contact = currentContact();
    if (!contact || !ready) return;
    try {
      const result = await api("/typing?with=" + encodeURIComponent(contact.id), { timeoutMs: 5000 });
      if (state.selectedId !== contact.id) return;
      contact.isTyping = result.typing === true;
      if (contact.isTyping) {
        chatPresence.textContent = "En train d'écrire...";
        chatPresence.classList.add("online", "typing");
      } else {
        chatPresence.textContent = contact.isOnline ? "En ligne" : "Hors ligne";
        chatPresence.classList.toggle("online", contact.isOnline);
        chatPresence.classList.remove("typing");
      }
    } catch (error) {
      // ignore transient typing errors
    }
  }

  function scheduleTypingStatusPoll(delay = TYPING_POLL_INTERVAL_MS) {
    clearTimeout(typingStatusTimer);
    typingStatusTimer = null;
    if (!ready || document.hidden || !state.selectedId || realtimeReady) return;
    typingStatusTimer = setTimeout(pollTypingStatus, delay);
  }

  async function pollTypingStatus() {
    typingStatusTimer = null;
    if (!ready || document.hidden || !state.selectedId) return;
    if (!typingStatusInFlight) {
      typingStatusInFlight = true;
      try {
        await refreshTypingStatus();
      } finally {
        typingStatusInFlight = false;
      }
    }
    scheduleTypingStatusPoll();
  }

  function canManageMessage(message) {
    const createdAt = Date.parse(message.createdAt);
    const age = Date.now() - createdAt;
    return message.from === state.id &&
      Number.isFinite(createdAt) &&
      age >= 0 &&
      age <= MESSAGE_ACTION_WINDOW_MS;
  }

  const graphemeSegmenter = typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;

  function getEmojiOnlyInfo(content) {
    if (typeof content !== "string") return null;
    const trimmed = content.trim();
    if (!trimmed) return null;
    let segments;
    if (graphemeSegmenter) {
      segments = Array.from(graphemeSegmenter.segment(trimmed), function (s) { return s.segment; });
    } else {
      segments = Array.from(trimmed);
    }
    const tokens = segments.filter(function (s) { return !/^\s+$/.test(s); });
    if (tokens.length < 1 || tokens.length > 3) return null;
    const isEmoji = function (ch) {
      return /\p{Extended_Pictographic}/u.test(ch) || /\p{Regional_Indicator}/u.test(ch) || /^[0-9#*]\uFE0F?\u20E3$/u.test(ch);
    };
    if (!tokens.every(isEmoji)) return null;
    return { count: tokens.length, emojis: tokens };
  }

  function lastMessage(contact) {
    if (contact.isTyping) return "Écrit en ce moment…";
    const message = contact.messages[contact.messages.length - 1];
    if (!message) return "Conversation privée";
    if (message.deletedAt || message.type === "deleted") return "Message supprimé";
    if (message.type === "image") return "📷 Photo";
    if (message.type === "audio") return "🎙️ Note vocale";
    if (message.content) {
      const text = String(message.content).trim().replace(/\s+/g, " ");
      return text.length > 38 ? text.slice(0, 38) + "…" : text;
    }
    return "Message privé";
  }

  function contactLastTime(contact) {
    return contact.messages.length ? contact.messages[contact.messages.length - 1].createdAt : "";
  }

  function recentContacts(limit) {
    return state.contacts
      .map((contact) => ({
        contact,
        time: contactLastTime(contact)
      }))
      .sort((left, right) => right.time.localeCompare(left.time))
      .slice(0, limit)
      .map((entry) => entry.contact);
  }

  function renderHome() {
    if (!homeRecentList) return;
    if (welcomeScreen && welcomeScreen.hidden) return;
    if (homeMyCode) homeMyCode.textContent = state.id || "CH-XXXXXX";
    if (homeFriendsCount) homeFriendsCount.textContent = String(state.contacts.length);
    const onlineCount = state.contacts.filter((contact) => contact.isOnline).length;
    if (homeOnlineCount) {
      homeOnlineCount.textContent = String(onlineCount);
      homeOnlineCount.parentElement?.classList.toggle("empty", onlineCount === 0);
    }

    const featured = [...state.contacts]
      .sort((left, right) => {
        if (Boolean(left.isOnline) !== Boolean(right.isOnline)) return right.isOnline ? 1 : -1;
        return contactLastTime(right).localeCompare(contactLastTime(left));
      })
      .slice(0, 6);
    if (homeFriendsGrid) {
      homeFriendsGrid.replaceChildren();
      for (const contact of featured) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "home-friend-card";
        button.disabled = !ready || !connectionAvailable;
        const head = document.createElement("span");
        head.className = "home-friend-head";
        const avatar = document.createElement("span");
        avatar.className = "home-friend-avatar";
        renderAvatar(avatar, contact.name, contact.avatar);
        avatar.style.background = colorFor(contact.id);
        const presence = document.createElement("span");
        presence.className = "home-friend-presence" + (contact.isOnline ? " online" : "");
        presence.textContent = contact.isOnline ? "En ligne" : "Hors ligne";
        head.append(avatar, presence);
        const name = document.createElement("strong");
        name.textContent = contact.name;
        const preview = document.createElement("span");
        preview.className = "home-friend-preview";
        preview.textContent = lastMessage(contact);
        const foot = document.createElement("span");
        foot.className = "home-friend-foot";
        if (contact.messages.length) {
          const time = document.createElement("time");
          time.textContent = formatTime(contactLastTime(contact));
          foot.append(time);
        }
        if (contact.unreadCount > 0) {
          const unread = document.createElement("span");
          unread.className = "unread-count";
          unread.textContent = contact.unreadCount > 99 ? "99+" : String(contact.unreadCount);
          foot.append(unread);
        }
        button.append(head, name, preview, foot);
        button.addEventListener("click", () => {
          selectContact(contact.id).catch((error) => handleConversationFailure(contact.id, error));
        });
        homeFriendsGrid.append(button);
      }
    }
    if (homeFriendsEmpty) homeFriendsEmpty.hidden = featured.length > 0;

    const recent = recentContacts(3);
    if (homeRecentCount) homeRecentCount.textContent = String(recent.length);
    homeRecentEmpty.hidden = recent.length > 0;
    homeRecentList.replaceChildren();
    for (const contact of recent) {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "home-recent-item";
      button.disabled = !ready || !connectionAvailable;
      const avatar = document.createElement("span");
      avatar.className = "home-recent-avatar";
      renderAvatar(avatar, contact.name, contact.avatar);
      avatar.style.background = colorFor(contact.id);
      const copy = document.createElement("span");
      copy.className = "home-recent-copy";
      const name = document.createElement("strong");
      name.textContent = contact.name;
      const preview = document.createElement("span");
      preview.textContent = lastMessage(contact);
      copy.append(name, preview);
      const meta = document.createElement("span");
      meta.className = "home-recent-meta";
      if (contact.messages.length) {
        const time = document.createElement("time");
        time.textContent = formatTime(contactLastTime(contact));
        meta.append(time);
      }
      if (contact.unreadCount > 0) {
        const unread = document.createElement("span");
        unread.className = "unread-count";
        unread.textContent = contact.unreadCount > 99 ? "99+" : String(contact.unreadCount);
        meta.append(unread);
      }
      button.append(avatar, copy, meta);
      button.addEventListener("click", () => {
        selectContact(contact.id).catch((error) => handleConversationFailure(contact.id, error));
      });
      item.append(button);
      homeRecentList.append(item);
    }
  }

  function createFriendRequest(id) {
    return api("/friend-requests", {
      method: "POST",
      body: JSON.stringify({ to: id })
    });
  }

  function updateContactRow(contact) {
    if (!contactList) return;
    syncAppBadge();
    const item = contactList.querySelector('li[data-contact-id="' + contact.id + '"]');
    if (!item) {
      renderContacts();
      return;
    }
    const button = item.querySelector(".contact-item");
    if (!button) return;

    const isActive = contact.id === state.selectedId;
    const hasUnread = contact.unreadCount > 0;
    button.classList.toggle("active", isActive);
    button.classList.toggle("has-unread", hasUnread);

    const avatarWrap = button.querySelector(".list-avatar-wrap");
    let dot = avatarWrap ? avatarWrap.querySelector(".presence-dot") : null;
    if (contact.isOnline) {
      if (!dot && avatarWrap) {
        dot = document.createElement("span");
        dot.className = "presence-dot online";
        dot.setAttribute("aria-hidden", "true");
        avatarWrap.append(dot);
      }
    } else if (dot) {
      dot.remove();
    }

    const preview = button.querySelector(".contact-preview");
    if (preview) {
      preview.textContent = lastMessage(contact);
      preview.classList.toggle("is-typing", Boolean(contact.isTyping));
    }

    let meta = button.querySelector(".contact-meta");
    if (!meta) {
      meta = document.createElement("span");
      meta.className = "contact-meta";
      button.append(meta);
    }
    let timeEl = meta.querySelector(".contact-time");
    if (contact.messages.length) {
      if (!timeEl) {
        timeEl = document.createElement("span");
        timeEl.className = "contact-time";
        meta.prepend(timeEl);
      }
      timeEl.textContent = formatTime(contactLastTime(contact));
    } else if (timeEl) {
      timeEl.remove();
    }

    let unreadEl = meta.querySelector(".unread-count");
    if (contact.unreadCount > 0) {
      if (!unreadEl) {
        unreadEl = document.createElement("span");
        unreadEl.className = "unread-count";
        meta.append(unreadEl);
      }
      unreadEl.textContent = contact.unreadCount > 99 ? "99+" : String(contact.unreadCount);
    } else if (unreadEl) {
      unreadEl.remove();
    }

    if (contactCount) contactCount.textContent = String(state.contacts.length);
    if (friendsOnlineCount) {
      const onlineCount = state.contacts.filter((c) => c.isOnline).length;
      friendsOnlineCount.textContent = onlineCount + " en ligne";
      friendsOnlineCount.classList.toggle("empty", onlineCount === 0);
    }
    renderStories();
  }

  function openAddFriendModal() {
    if (!addFriendDialog) return;
    setFeedback("Ajoutez une personne avec son identifiant.", "");
    if (!addFriendDialog.open) addFriendDialog.showModal();
    requestAnimationFrame(() => contactInput?.focus());
  }

  function renderStories() {
    if (!storiesStrip) return;
    storiesStrip.replaceChildren();
    const sorted = [...state.contacts].sort((left, right) => {
      if (Boolean(left.isOnline) !== Boolean(right.isOnline)) return right.isOnline ? 1 : -1;
      return contactLastTime(right).localeCompare(contactLastTime(left));
    });
    for (const contact of sorted) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "story-item" + (contact.isOnline ? " is-online" : "") + (contact.id === state.selectedId ? " is-active" : "");
      btn.disabled = !ready || !connectionAvailable;
      btn.setAttribute("aria-label", "Ouvrir la discussion avec " + contact.name);

      const wrap = document.createElement("span");
      wrap.className = "story-avatar-wrap";
      const avatar = document.createElement("span");
      avatar.className = "story-avatar";
      renderAvatar(avatar, contact.name, contact.avatar);
      avatar.style.background = colorFor(contact.id);
      wrap.append(avatar);
      if (contact.isOnline) {
        const dot = document.createElement("span");
        dot.className = "story-online-dot";
        dot.setAttribute("aria-hidden", "true");
        wrap.append(dot);
      }

      const label = document.createElement("span");
      label.className = "story-label";
      label.textContent = contact.name;
      btn.append(wrap, label);
      btn.addEventListener("click", () => {
        selectContact(contact.id).catch((error) => handleConversationFailure(contact.id, error));
      });
      storiesStrip.append(btn);
    }

    const invite = document.createElement("button");
    invite.type = "button";
    invite.className = "story-item story-invite";
    invite.disabled = !ready || !connectionAvailable;
    invite.setAttribute("aria-label", "Inviter ou ajouter un ami");
    const inviteWrap = document.createElement("span");
    inviteWrap.className = "story-avatar-wrap story-invite-wrap";
    inviteWrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    const inviteLabel = document.createElement("span");
    inviteLabel.className = "story-label";
    inviteLabel.textContent = "Inviter";
    invite.append(inviteWrap, inviteLabel);
    invite.addEventListener("click", openAddFriendModal);
    storiesStrip.append(invite);
  }

  function renderContacts() {
    syncAppBadge();
    contactList.replaceChildren();
    contactCount.textContent = String(state.contacts.length);
    const onlineCount = state.contacts.filter((contact) => contact.isOnline).length;
    if (friendsOnlineCount) {
      friendsOnlineCount.textContent = onlineCount + " en ligne";
      friendsOnlineCount.classList.toggle("empty", onlineCount === 0);
    }
    renderStories();
    if (!state.contacts.length) {
      const empty = document.createElement("li");
      empty.className = "empty-contacts";
      empty.textContent = "Aucun ami pour l’instant.";
      contactList.append(empty);
      return;
    }

    for (const contact of state.contacts) {
      const item = document.createElement("li");
      item.className = "contact-row";
      item.dataset.contactId = contact.id;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "contact-item" +
        (contact.id === state.selectedId ? " active" : "") +
        (contact.unreadCount > 0 ? " has-unread" : "");
      button.disabled = !ready || !connectionAvailable;
      const unreadText = contact.unreadCount === 1
        ? "1 message non lu"
        : contact.unreadCount + " messages non lus";
      const presenceText = contact.isOnline ? "En ligne" : "Hors ligne";
      const unreadLabel = contact.unreadCount > 0
        ? ", " + unreadText
        : "";
      button.setAttribute("aria-label", "Ouvrir la conversation avec " + contact.name + ", " + presenceText + unreadLabel);
      const avatarWrap = document.createElement("span");
      avatarWrap.className = "list-avatar-wrap";
      const avatar = document.createElement("span");
      avatar.className = "list-avatar";
      renderAvatar(avatar, contact.name, contact.avatar);
      avatar.style.background = colorFor(contact.id);
      avatarWrap.append(avatar);
      if (contact.isOnline) {
        const presenceDot = document.createElement("span");
        presenceDot.className = "presence-dot online";
        presenceDot.setAttribute("aria-hidden", "true");
        avatarWrap.append(presenceDot);
      }
      const text = document.createElement("span");
      text.className = "contact-text";
      const nameRow = document.createElement("span");
      nameRow.className = "contact-name-row";
      const name = document.createElement("strong");
      name.textContent = contact.name;
      nameRow.append(name);
      const preview = document.createElement("span");
      preview.className = "contact-preview" + (contact.isTyping ? " is-typing" : "");
      preview.textContent = lastMessage(contact);
      text.append(nameRow, preview);
      button.append(avatarWrap, text);
      const meta = document.createElement("span");
      meta.className = "contact-meta";
      if (contact.messages.length) {
        const time = document.createElement("span");
        time.className = "contact-time";
        time.textContent = formatTime(contactLastTime(contact));
        meta.append(time);
      }
      if (contact.unreadCount > 0) {
        const unread = document.createElement("span");
        unread.className = "unread-count";
        unread.textContent = contact.unreadCount > 99 ? "99+" : String(contact.unreadCount);
        unread.setAttribute("aria-label", unreadText);
        unread.title = unreadText;
        meta.append(unread);
      }
      if (meta.childElementCount) button.append(meta);
      button.addEventListener("click", () => {
        selectContact(contact.id).catch((error) => {
          handleConversationFailure(contact.id, error);
        });
      });
      const profileTrigger = document.createElement("button");
      profileTrigger.type = "button";
      profileTrigger.className = "contact-profile-trigger";
      profileTrigger.disabled = !ready || !connectionAvailable;
      profileTrigger.setAttribute("aria-label", "Voir le profil de " + contact.name);
      profileTrigger.addEventListener("click", (event) => {
        event.stopPropagation();
        openContactProfile(contact.id);
      });
      item.append(button, profileTrigger);
      contactList.append(item);
    }
  }

  function renderFriendRequests() {
    incomingRequestList.replaceChildren();
    outgoingRequestList.replaceChildren();
    incomingRequestsGroup.hidden = state.incomingRequests.length === 0;
    outgoingRequestsGroup.hidden = state.outgoingRequests.length === 0;
    friendRequestsPanel.hidden = !state.incomingRequests.length && !state.outgoingRequests.length;
    incomingRequestCount.textContent = String(state.incomingRequests.length);

    for (const request of state.incomingRequests) {
      const item = document.createElement("li");
      item.className = "friend-request-item";
      const avatar = document.createElement("span");
      avatar.className = "request-avatar";
      avatar.textContent = initials(request.name);
      avatar.style.background = colorFor(request.userId);
      const copy = document.createElement("span");
      copy.className = "request-copy";
      const name = document.createElement("strong");
      name.textContent = request.name;
      const description = document.createElement("span");
      description.textContent = request.status === "rejected"
        ? "Vous avez refusé cette demande. Vous pouvez encore l’approuver."
        : request.userId + " veut vous ajouter comme ami(e).";
      copy.append(name, description);
      const actions = document.createElement("div");
      actions.className = "request-actions";
      const actionsForRequest = request.status === "rejected"
        ? [{ name: "Approuver", decision: "accept", approve: true }]
        : [
            { name: "Refuser", decision: "reject", approve: false },
            { name: "Approuver", decision: "accept", approve: true }
          ];
      for (const action of actionsForRequest) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "request-action" + (action.approve ? " approve" : "");
        button.textContent = action.name;
        button.addEventListener("click", () => respondToFriendRequest(request, action.decision, button));
        actions.append(button);
      }
      item.append(avatar, copy, actions);
      incomingRequestList.append(item);
    }

    for (const request of state.outgoingRequests) {
      const item = document.createElement("li");
      item.className = "friend-request-item" + (request.status === "rejected" ? " request-rejected" : "");
      const avatar = document.createElement("span");
      avatar.className = "request-avatar";
      avatar.textContent = initials(request.name);
      avatar.style.background = colorFor(request.userId);
      const copy = document.createElement("span");
      copy.className = "request-copy";
      const name = document.createElement("strong");
      name.textContent = request.name;
      const status = document.createElement("span");
      status.textContent = request.status === "rejected"
        ? request.name + " a refusé, mais peut encore approuver cette demande."
        : "Demande envoyée · en attente de réponse";
      copy.append(name, status);
      if (request.status === "pending") {
        const actions = document.createElement("div");
        actions.className = "request-actions";
        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.className = "request-action";
        cancelButton.textContent = "Annuler";
        cancelButton.setAttribute("aria-label", "Annuler la demande envoyée à " + request.name);
        cancelButton.addEventListener("click", () => cancelSentFriendRequest(request, cancelButton));
        actions.append(cancelButton);
        item.append(avatar, copy, actions);
      } else {
        item.append(avatar, copy);
      }
      outgoingRequestList.append(item);
    }
  }

  function renderFriendSuggestions() {
    const suggestions = Array.isArray(state.suggestions) ? state.suggestions : [];
    suggestionCount.textContent = String(suggestions.length);
    suggestionEmpty.hidden = suggestions.length > 0;
    suggestionList.replaceChildren();
    if (suggestionsPanel) suggestionsPanel.hidden = false;

    for (const suggestion of suggestions) {
      const item = document.createElement("li");
      item.className = "suggestion-item";
      const avatar = document.createElement("span");
      avatar.className = "suggestion-avatar";
      avatar.textContent = initials(suggestion.name);
      avatar.style.background = colorFor(suggestion.id);
      const copy = document.createElement("span");
      copy.className = "suggestion-copy";
      const name = document.createElement("strong");
      name.textContent = suggestion.name;
      const details = document.createElement("span");
      details.className = "suggestion-details";
      details.textContent = suggestion.mutualFriends > 0
        ? suggestion.mutualFriends + " ami" + (suggestion.mutualFriends > 1 ? "s" : "") + " en commun"
        : "Nouveau profil";
      const id = document.createElement("span");
      id.className = "suggestion-id";
      id.textContent = suggestion.id;
      copy.append(name, details, id);
      const add = document.createElement("button");
      add.type = "button";
      add.className = "suggestion-add";
      add.textContent = "+";
      add.setAttribute("aria-label", "Ajouter " + suggestion.name);
      add.title = "Envoyer une demande à " + suggestion.name;
      add.addEventListener("click", () => addSuggestedFriend(suggestion, add));
      item.append(avatar, copy, add);
      suggestionList.append(item);
    }

    if (suggestionsSeeAll) {
      const expandable = suggestions.length > 4;
      suggestionsSeeAll.hidden = !expandable;
      const expanded = expandable && suggestionList.classList.contains("show-all");
      suggestionsSeeAll.textContent = expanded ? "Voir moins" : "Voir tout ›";
      suggestionsSeeAll.setAttribute("aria-expanded", String(expanded));
    }
  }

  function voiceRowFor(messageId) {
    return Array.from(messageArea.querySelectorAll(".message-row"))
      .find((row) => row.dataset.messageId === messageId) || null;
  }

  function refreshVoicePlaybackUi() {
    const audio = voiceAudioPlayer;
    const activeId = voicePlayingMessageId;
    const playing = Boolean(audio && activeId && !audio.paused);
    const currentTime = audio ? audio.currentTime || 0 : 0;
    const audioDuration = audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
    messageArea.querySelectorAll(".voice-player").forEach((player) => {
      const row = player.closest(".message-row");
      const isActive = Boolean(row && row.dataset.messageId === activeId);
      const button = player.querySelector(".voice-play");
      const icon = button && button.querySelector(".voice-play-icon");
      const active = isActive && playing;
      if (icon) icon.textContent = active ? "II" : "▶";
      if (button) button.setAttribute("aria-label", active ? "Mettre en pause" : "Lire la note vocale");
      const bars = player.querySelectorAll(".voice-wave-bar");
      const duration = Number(player.dataset.durationSeconds) || audioDuration;
      if (!active || !duration) {
        bars.forEach((bar) => bar.classList.remove("active"));
        return;
      }
      const activeBar = Math.floor(Math.min(1, currentTime / duration) * bars.length);
      bars.forEach((bar, index) => bar.classList.toggle("active", index <= activeBar));
    });
  }

  function ensureVoiceAudioPlayer() {
    if (voiceAudioPlayer) return voiceAudioPlayer;
    const audio = new Audio();
    audio.id = "voicePlayerAudio";
    audio.className = "voice-audio";
    audio.preload = "metadata";
    audio.hidden = true;
    audio.addEventListener("play", refreshVoicePlaybackUi);
    audio.addEventListener("pause", refreshVoicePlaybackUi);
    audio.addEventListener("ended", refreshVoicePlaybackUi);
    audio.addEventListener("timeupdate", refreshVoicePlaybackUi);
    audio.addEventListener("loadedmetadata", () => {
      const row = voicePlayingMessageId ? voiceRowFor(voicePlayingMessageId) : null;
      const player = row && row.querySelector(".voice-player");
      if (player && Number.isFinite(audio.duration) && audio.duration > 0) {
        player.dataset.durationSeconds = String(audio.duration);
        const label = player.querySelector(".voice-duration");
        if (label && label.textContent === "--:--") {
          const total = Math.round(audio.duration);
          label.textContent = Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
        }
      }
      refreshVoicePlaybackUi();
    });
    audio.addEventListener("error", () => {
      console.error("Impossible de lire la note vocale.", {
        messageId: voicePlayingMessageId,
        mediaErrorCode: audio.error ? audio.error.code : null
      });
      showToast("Cette note vocale ne peut pas être lue par ce navigateur.");
    });
    document.body.append(audio);
    voiceAudioPlayer = audio;
    return audio;
  }

  function stopVoicePlayback() {
    if (!voiceAudioPlayer) return;
    voiceAudioPlayer.pause();
    voicePlayingMessageId = null;
    refreshVoicePlaybackUi();
  }

  function findMessageById(contact, id) {
    if (!contact || !contact.messages) return null;
    return contact.messages.find((m) => m.id === id) || null;
  }

  function downloadMedia(url) {
    const downloadUrl = url + (url.includes("?") ? "&download=1" : "?download=1");
    const fileName = url.split("/").pop().split("?")[0] || "fichier";
    fetch(downloadUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Téléchargement impossible.");
        return response.blob();
      })
      .then((blob) => {
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        document.body.append(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(blobUrl);
      })
      .catch(() => showToast("Téléchargement impossible."));
  }

  function openImageLightbox(url) {
    const overlay = document.createElement("div");
    overlay.className = "image-lightbox-overlay";
    overlay.addEventListener("click", () => closeImageLightbox(overlay));

    const img = document.createElement("img");
    img.src = url;
    img.className = "image-lightbox";
    img.addEventListener("click", (event) => {
      event.stopPropagation();
      closeImageLightbox(overlay);
    });

    const close = document.createElement("button");
    close.type = "button";
    close.className = "image-lightbox-close";
    close.textContent = "Fermer";
    close.addEventListener("click", () => closeImageLightbox(overlay));

    overlay.append(img, close);
    document.body.append(overlay);
    requestAnimationFrame(() => overlay.classList.add("is-open"));
  }

  function closeImageLightbox(overlay) {
    overlay.classList.remove("is-open");
    overlay.addEventListener("transitionend", () => overlay.remove(), { once: true });
  }

  function createMessageElement(message, contact = currentContact()) {
    const row = document.createElement("div");
    const outgoing = message.from === state.id;
    row.className = "message-row" + (outgoing ? " outgoing" : " incoming") +
      (message.pending ? " is-pending" : "") +
      (message.failed ? " is-failed" : "");
    row.dataset.messageId = message.id;
    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = initials(outgoing ? "Moi" : (contact ? contact.name : ""));
    if (!outgoing && contact) avatar.style.background = colorFor(contact.id);
    const content = document.createElement("div");
    content.className = "message-content";
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";


    if (message.type === "image") {
      bubble.classList.add("image-bubble");
      const image = document.createElement("img");
      image.className = "message-image";
      image.src = message.content;
      image.alt = outgoing ? "Photo envoyée" : "Photo reçue";
      image.style.cursor = "pointer";
      image.addEventListener("click", (event) => {
        event.stopPropagation();
        openImageLightbox(message.content);
      });
      bubble.append(image);
    } else if (message.type === "audio") {
      bubble.classList.add("voice-bubble");
      const label = document.createElement("span");
      label.className = "voice-label";
      label.textContent = "Note vocale";

      const player = document.createElement("div");
      player.className = "voice-player";
      if (Number.isFinite(message.durationMs)) {
        player.dataset.durationSeconds = String(message.durationMs / 1000);
      }

      const author = outgoing
        ? { id: state.id, name: state.name, avatar: state.avatar, avatarVersion: null, avatarLoaded: true, avatarLoading: false }
        : (state.contacts.find((entry) => entry.id === message.from) || contact);
      if (!outgoing && author.avatarVersion && !author.avatarLoaded && !author.avatarLoading) {
        syncContactAvatar(author).catch(() => {});
      }

      const play = document.createElement("button");
      play.type = "button";
      play.className = "voice-play";
      play.setAttribute("aria-label", "Lire la note vocale");
      const playPhoto = document.createElement("span");
      playPhoto.className = "voice-play-photo";
      renderAvatar(playPhoto, author.name, author.avatar);
      playPhoto.style.background = colorFor(author.id || contact.id);
      const playIcon = document.createElement("span");
      playIcon.className = "voice-play-icon";
      playIcon.textContent = "▶";
      play.append(playPhoto, playIcon);

      const wave = document.createElement("div");
      wave.className = "voice-wave";
      const rawBars = Array.isArray(message.waveform) && message.waveform.length
        ? message.waveform
        : Array.from({ length: 22 }, () => 0.2);
      const targetBarCount = 22;
      const bars = rawBars.length <= targetBarCount
        ? rawBars
        : Array.from({ length: targetBarCount }, (_, index) => {
            const start = Math.floor((index * rawBars.length) / targetBarCount);
            const end = Math.max(start + 1, Math.floor(((index + 1) * rawBars.length) / targetBarCount));
            let sum = 0;
            for (let i = start; i < end; i++) sum += Number(rawBars[i]) || 0.15;
            return sum / (end - start);
          });
      bars.forEach((value) => {
        const bar = document.createElement("span");
        bar.className = "voice-wave-bar";
        bar.style.height = Math.max(18, Math.round((Number(value) || 0.15) * 100)) + "%";
        wave.append(bar);
      });

      const duration = document.createElement("span");
      duration.className = "voice-duration";
      const formatDuration = (ms) => {
        const total = Math.max(0, Math.round(ms / 1000));
        const m = Math.floor(total / 60);
        const s = String(total % 60).padStart(2, "0");
        return m + ":" + s;
      };
      duration.textContent = Number.isFinite(message.durationMs) ? formatDuration(message.durationMs) : "--:--";

      const speed = document.createElement("button");
      speed.type = "button";
      speed.className = "voice-speed";
      const rateIndex = voicePlaybackRateIndexes.get(message.id) || 0;
      speed.textContent = VOICE_PLAYBACK_RATES[rateIndex] + "x";

      play.addEventListener("click", async () => {
        const audio = ensureVoiceAudioPlayer();
        const isCurrent = voicePlayingMessageId === message.id;
        if (isCurrent && !audio.paused) {
          audio.pause();
          return;
        }
        try {
          if (!isCurrent) {
            audio.pause();
            voicePlayingMessageId = message.id;
            audio.src = message.content;
            try { audio.currentTime = 0; } catch (error) { /* metadata pas encore prête */ }
          } else if (audio.ended) {
            audio.currentTime = 0;
          }
          audio.playbackRate = VOICE_PLAYBACK_RATES[voicePlaybackRateIndexes.get(message.id) || 0];
          await audio.play();
          refreshVoicePlaybackUi();
        } catch (error) {
          console.error("Lecture vocale impossible.", error);
          showToast("Impossible de lire cette note vocale.");
        }
      });

      speed.addEventListener("click", () => {
        const nextIndex = ((voicePlaybackRateIndexes.get(message.id) || 0) + 1) % VOICE_PLAYBACK_RATES.length;
        voicePlaybackRateIndexes.set(message.id, nextIndex);
        speed.textContent = VOICE_PLAYBACK_RATES[nextIndex] + "x";
        if (voicePlayingMessageId === message.id) {
          ensureVoiceAudioPlayer().playbackRate = VOICE_PLAYBACK_RATES[nextIndex];
        }
      });

      player.append(play, wave, duration, speed);
      bubble.append(label, player);
    } else if (message.type === "file") {
      bubble.classList.add("file-bubble");
      const fileName = message.fileName || "Fichier";
      const mimeType = message.mimeType || "application/octet-stream";
      const isImage = mimeType.startsWith("image/");
      const wrapper = document.createElement("div");
      wrapper.className = "file-wrapper";
      const icon = document.createElement("div");
      icon.className = "file-icon";
      icon.textContent = getFileIcon(mimeType);
      const info = document.createElement("div");
      info.className = "file-info";
      const name = document.createElement("div");
      name.className = "file-name";
      name.textContent = fileName;
      const type = document.createElement("div");
      type.className = "file-type";
      type.textContent = mimeType.split("/")[0] + " · " + formatFileSize(message.content.length);
      const actions = document.createElement("div");
      actions.className = "file-actions";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "file-open";
      openBtn.textContent = isImage ? "Ouvrir" : "Télécharger";
      openBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        if (isImage) openImageLightbox(message.content);
        else downloadMedia(message.content);
      });
      actions.append(openBtn);
      info.append(name, type, actions);
      wrapper.append(icon, info);
      bubble.append(wrapper);
      bubble.style.cursor = "pointer";
      bubble.addEventListener("click", (event) => {
        if (event.target.closest(".file-actions")) return;
        if (isImage) openImageLightbox(message.content);
        else downloadMedia(message.content);
      });
    } else if (message.type === "location") {
      bubble.classList.add("location-bubble");
      const lat = message.latitude;
      const lng = message.longitude;
      const acc = message.locationAccuracy;
      const addr = message.locationAddress;
      const isTracking = message.locationTracking === true;

      const info = document.createElement("div");
      info.className = "location-info";
      const title = document.createElement("div");
      title.className = "location-title";
      title.textContent = isTracking ? "Position en direct" : "Position partagée";
      const coords = document.createElement("div");
      coords.className = "location-coords";
      coords.textContent = lat.toFixed(5) + ", " + lng.toFixed(5) + (acc ? " (±" + Math.round(acc) + " m)" : "");
      const addrEl = document.createElement("div");
      addrEl.className = "location-address";
      addrEl.textContent = addr || "Adresse inconnue";
      const trackBtn = document.createElement("button");
      trackBtn.type = "button";
      trackBtn.className = "location-track-btn";
      trackBtn.textContent = isTracking ? "Suivre en direct" : "Suivre en direct";
      trackBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        openLocationTracking(message);
      });

      info.append(title, coords, addrEl, trackBtn);
      bubble.append(info);
      bubble.style.cursor = "pointer";
      bubble.addEventListener("click", (event) => {
        if (event.target.closest(".location-track-btn")) return;
        openLocationTracking(message);
      });
    } else {
      if (editingMessageId === message.id && outgoing) {
        const editForm = document.createElement("form");
        editForm.className = "message-edit-form";
        const editInput = document.createElement("textarea");
        editInput.className = "message-edit-input";
        editInput.maxLength = 2000;
        editInput.value = message.content;
        editInput.setAttribute("aria-label", "Modifier le message");
        const editActions = document.createElement("div");
        editActions.className = "message-edit-buttons";
        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "message-edit-cancel";
        cancel.textContent = "Annuler";
        cancel.addEventListener("click", () => {
          editingMessageId = null;
          renderMessages(currentContact());
        });
        const save = document.createElement("button");
        save.type = "submit";
        save.className = "message-edit-save";
        save.textContent = "Enregistrer";
        editActions.append(cancel, save);
        editForm.append(editInput, editActions);
        editForm.addEventListener("submit", (event) => {
          event.preventDefault();
          saveMessageEdit(message.id, editInput, save);
        });
        bubble.append(editForm);
        setTimeout(() => editInput.focus(), 0);
      } else {
        const emojiInfo = getEmojiOnlyInfo(message.content);
        if (emojiInfo) {
          bubble.classList.add("emoji-only", "emoji-only-" + emojiInfo.count);
        }
        const text = document.createElement("span");
        text.className = "message-text";
        text.textContent = message.content;
        bubble.append(text);

        // Bouton traduire sous la bulle (design NeoLuxe)
        if (message.type === "text") {
          const translateBtn = document.createElement("button");
          translateBtn.type = "button";
          translateBtn.className = "message-translate-btn";
          translateBtn.setAttribute("aria-label", "Traduire ce message");
          translateBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.27h4.93l1.75 1.75C7.31 8.81 8.5 10 10 10c1.61 0 3.09-.79 4.08-2H15c-.55 2.27-2.52 4-4.92 4-2.31 0-4.32-1.39-5.19-3.5H2v-2h3.12c.41-.89.67-1.89.67-3 0-1.1-.26-2.11-.67-3H2v-2zM21 21.73h-4.93l-1.75-1.75c1.05 1.36 2.24 2.18 3.69 2.18 1.61 0 3.09-.79 4.08-2H21c.55-2.27 2.52-4 4.92-4 2.31 0 4.32 1.39 5.19 3.5H22v2h-3.12c-.41.89-.67 1.89-.67 3 0 1.1.26 2.11.67 3H22v2zM14.17 12.8c-.21-.47-.33-1-.33-1.58 0-.58.12-1.11.33-1.58h1.92c.21.47.33 1 .33 1.58 0 .58-.12 1.11-.33 1.58z"/></svg>';
          translateBtn.addEventListener("click", () => {
            openAssistantDialog({ task: "translate", text: message.content, origin: "message" });
          });
          bubble.append(translateBtn);
        }
      }
    }

    if (message.replyTo) {
      const cited = findMessageById(contact, message.replyTo);
      const citedSender = cited ? (cited.from === state.id ? "Vous" : (contact?.name || cited.from)) : "Contact";
      const citedText = !cited
        ? "Message cité"
        : cited.type === "image"
          ? "Photo"
          : cited.type === "audio"
            ? "Note vocale"
            : cited.content.replace(/\n/g, " ").slice(0, 70);
      const replyPreview = document.createElement("div");
      replyPreview.className = "message-replied-to";
      const senderSpan = document.createElement("span");
      senderSpan.className = "replied-sender";
      senderSpan.textContent = citedSender;
      const textSpan = document.createElement("span");
      textSpan.className = "replied-text";
      textSpan.textContent = citedText;
      replyPreview.append(senderSpan, textSpan);
      bubble.prepend(replyPreview);
    }

    if (message.ogTitle) {
      const ogCard = document.createElement("div");
      ogCard.className = "og-card";
      if (message.ogImage) {
        const ogImg = document.createElement("img");
        ogImg.className = "og-image";
        ogImg.src = message.ogImage;
        ogImg.alt = "";
        ogImg.loading = "lazy";
        ogCard.append(ogImg);
      }
      const ogBody = document.createElement("div");
      ogBody.className = "og-body";
      const ogTitle = document.createElement("div");
      ogTitle.className = "og-title";
      ogTitle.textContent = message.ogTitle;
      const ogDesc = document.createElement("div");
      ogDesc.className = "og-description";
      ogDesc.textContent = message.ogDescription || "";
      const ogLink = document.createElement("a");
      ogLink.className = "og-link";
      ogLink.href = message.ogUrl || message.content;
      ogLink.target = "_blank";
      ogLink.rel = "noopener noreferrer";
      ogLink.textContent = message.ogUrl || message.content;
      ogBody.append(ogTitle, ogDesc, ogLink);
      ogCard.append(ogBody);
      ogCard.addEventListener("click", (event) => {
        event.stopPropagation();
        window.open(message.ogUrl || message.content, "_blank");
      });
      bubble.append(ogCard);
    }

    const meta = document.createElement("div");
    meta.className = "message-meta";
    const time = document.createElement("time");
    time.className = "message-time";
    time.dateTime = new Date(message.createdAt).toISOString();
    const parts = [formatTime(message.createdAt)];
    if (message.updatedAt) parts.push("modifié");
    time.textContent = parts.join(" · ");
    meta.append(time);
    if (outgoing) {
      const receipt = document.createElement("span");
      receipt.className = "message-receipt" + (message.readAt ? " read" : "") + (message.pending ? " pending" : "") + (message.failed ? " failed" : "");
      if (message.readAt) {
        receipt.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg> Vu';
      } else if (message.pending) {
        receipt.textContent = "Envoi…";
      } else if (message.failed) {
        receipt.textContent = "Échec";
      } else {
        receipt.textContent = "Envoyé";
      }
      meta.append(receipt);
      if (message.failed) {
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "message-retry";
        retry.textContent = "Réessayer";
        retry.addEventListener("click", () => retryMessage(message.id));
        meta.append(retry);
      }
    }
    bubble.append(meta);
    content.append(bubble);

    const reactions = message.reactions && typeof message.reactions === "object" ? message.reactions : null;
    if (reactions && Object.keys(reactions).length) {
      const reactionsRow = document.createElement("div");
      reactionsRow.className = "message-reactions";
      for (const [emoji, users] of Object.entries(reactions)) {
        if (!Array.isArray(users) || !users.length) continue;
        const mine = users.includes(state.id);
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "reaction-chip" + (mine ? " mine" : "");
        chip.textContent = emoji + " " + users.length;
        chip.title = reactionUsersLabel(users, contact) + (mine ? " · Cliquez pour retirer" : " · Cliquez pour réagir");
        chip.setAttribute("aria-pressed", mine ? "true" : "false");
        chip.setAttribute("aria-label", chip.title);
        chip.addEventListener("click", () => toggleReaction(message.id, emoji));
        reactionsRow.append(chip);
      }
      if (reactionsRow.childElementCount) content.append(reactionsRow);
    }

    const actions = document.createElement("div");
    actions.className = "message-actions";


    const reactBtn = document.createElement("button");
    reactBtn.type = "button";
    reactBtn.className = "message-action";
    reactBtn.textContent = "😊";
    reactBtn.setAttribute("aria-label", "Choisir une réaction");
    reactBtn.setAttribute("aria-haspopup", "dialog");
    reactBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      openReactionPicker(message.id, bubble);
    });
    actions.append(reactBtn);

    if (message.type === "image") {
      const download = document.createElement("button");
      download.type = "button";
      download.className = "message-action";
      download.textContent = "Télécharger";
      download.setAttribute("aria-label", "Télécharger la photo");
      download.addEventListener("click", (event) => {
        event.stopPropagation();
        downloadMedia(message.content);
      });
      actions.append(download);
    }

    if (outgoing && canManageMessage(message)) {
      if (message.type === "text") {
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "message-action";
        edit.textContent = "Modifier";
        edit.addEventListener("click", () => beginMessageEdit(message.id));
        actions.append(edit);
      }
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "message-action message-delete-action";
      remove.textContent = "Supprimer";
      remove.addEventListener("click", () => deleteMessage(message.id, remove));
      actions.append(remove);
    }

    content.append(actions);

    let pressTimer = null;
    let pressOrigin = null;
    let swipeStartX = null;
    let swipeStartY = null;
    let isSwiping = false;
    let swipeDir = 0;

    const cancelLongPress = () => {
      clearTimeout(pressTimer);
      pressTimer = null;
      pressOrigin = null;
    };
    const cancelSwipe = () => {
      swipeStartX = null;
      swipeStartY = null;
      isSwiping = false;
      swipeDir = 0;
      row.classList.remove("is-swiping");
      bubble.style.transform = "";
      hint.style.opacity = "";
      hint.style.transform = "";
    };

    const hint = document.createElement("div");
    hint.className = "message-swipe-hint";
    hint.textContent = "Répondre";

    row.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button,a,audio,img,input,textarea")) return;
      cancelLongPress();
      cancelSwipe();
      pressOrigin = { x: event.clientX, y: event.clientY, touch: event.pointerType === "touch" };
      swipeStartX = event.clientX;
      swipeStartY = event.clientY;
      pressTimer = setTimeout(() => {
        pressTimer = null;
        const origin = pressOrigin;
        pressOrigin = null;
        if (!origin) return;
        if (navigator.vibrate) navigator.vibrate(12);
        openReactionPicker(message.id, bubble);
      }, 430);
    });
    row.addEventListener("pointermove", (event) => {
      if (!pressOrigin && swipeStartX == null) return;
      const dx = event.clientX - swipeStartX;
      const dy = event.clientY - swipeStartY;
      const threshold = pressOrigin ? (pressOrigin.touch ? 18 : 10) : 18;

      if (!isSwiping && pressOrigin && (Math.abs(dx) > threshold || Math.abs(dy) > threshold)) {
        cancelLongPress();
      }

      if (pressOrigin) {
        if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          isSwiping = true;
          pressOrigin = null;
          clearTimeout(pressTimer);
          pressTimer = null;
          row.classList.add("is-swiping");
        }
      }

      if (isSwiping) {
        swipeDir = dx;
        const clamped = Math.max(0, Math.min(dx, 120));
        bubble.style.transform = "translateX(" + clamped + "px)";
        hint.style.opacity = String(Math.min(clamped / 60, 1));
        hint.style.transform = "translate(" + (clamped - 22) + "px, -50%)";
      }
    });
    row.addEventListener("pointerup", (event) => {
      if (isSwiping) {
        const dx = event.clientX - swipeStartX;
        if (dx > 70) {
          const target = message.id;
          if (pendingReplyTo === target) {
            clearReplyTo();
          } else {
            const sender = message.from === state.id ? "Vous" : (contact?.name || message.from);
            const preview = message.type === "image"
              ? "Photo"
              : message.type === "audio"
                ? "Note vocale"
                : message.content.replace(/\n/g, " ").slice(0, 60);
            setReplyTo(target, sender, preview);
          }
          cancelSwipe();
        } else {
          bubble.style.transform = "translateX(0px)";
          hint.style.opacity = "0";
          requestAnimationFrame(() => cancelSwipe());
        }
        return;
      }
      cancelLongPress();
      cancelSwipe();
    });
    row.addEventListener("pointerleave", () => {
      if (isSwiping) {
        bubble.style.transform = "translateX(0px)";
        hint.style.opacity = "0";
        requestAnimationFrame(() => cancelSwipe());
      } else {
        cancelLongPress();
      }
    });
    row.addEventListener("pointercancel", cancelSwipe);
    row.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      cancelLongPress();
      cancelSwipe();
      openReactionPicker(message.id, bubble);
    });

    const swipeHint = hint;
    row.append(avatar, content, swipeHint);
    return row;
  }

  function renderMessage(message) {
    const row = createMessageElement(message, currentContact());
    messageArea.append(row);
    return row;
  }

  function appendOrUpdateSingleMessage(contact, message, animate = false) {
    if (!contact || state.selectedId !== contact.id) return;
    const existing = messageArea.querySelector('[data-message-id="' + message.id + '"]');
    if (existing) {
      const updatedNode = createMessageElement(message, contact);
      existing.replaceWith(updatedNode);
      scheduleMessageActionExpiry(contact);
      refreshVoicePlaybackUi();
      return;
    }
    const empty = messageArea.querySelector(".empty-conversation");
    if (empty) empty.remove();

    const dayLabels = messageArea.querySelectorAll(".day-label");
    const currentDayKey = localDateKey(new Date(message.createdAt));
    const lastDayNode = dayLabels.length ? dayLabels[dayLabels.length - 1] : null;
    if (!lastDayNode || lastDayNode.dataset.dayKey !== currentDayKey) {
      const day = document.createElement("div");
      day.className = "day-label";
      day.dataset.dayKey = currentDayKey;
      day.textContent = formatDay(message.createdAt);
      messageArea.append(day);
    }

    const node = createMessageElement(message, contact);
    if (animate) node.classList.add("is-new");
    messageArea.append(node);
    messageArea.scrollTo({ top: messageArea.scrollHeight, behavior: "smooth" });
    scheduleMessageActionExpiry(contact);
    refreshVoicePlaybackUi();
  }

  function reconcileTempMessageInDom(tempId, savedMessage, contact) {
    const tempNode = tempId && tempId !== savedMessage.id
      ? messageArea.querySelector('[data-message-id="' + tempId + '"]')
      : null;
    const savedNodes = Array.from(messageArea.querySelectorAll('[data-message-id="' + savedMessage.id + '"]'));
    if (savedNodes.length) {
      const updatedNode = createMessageElement(savedMessage, contact);
      savedNodes[0].replaceWith(updatedNode);
      for (let i = 1; i < savedNodes.length; i++) savedNodes[i].remove();
      if (tempNode) tempNode.remove();
      scheduleMessageActionExpiry(contact);
      refreshVoicePlaybackUi();
    } else if (tempNode) {
      const updatedNode = createMessageElement(savedMessage, contact);
      tempNode.replaceWith(updatedNode);
      scheduleMessageActionExpiry(contact);
      refreshVoicePlaybackUi();
    }
  }

  function updateMessageStatusInDom(messageId, pending, failed) {
    const row = messageArea.querySelector('[data-message-id="' + messageId + '"]');
    if (!row) return;
    row.classList.toggle("is-pending", Boolean(pending));
    row.classList.toggle("is-failed", Boolean(failed));
    const receipt = row.querySelector(".message-receipt");
    if (receipt) {
      receipt.className = "message-receipt" + (pending ? " pending" : "") + (failed ? " failed" : "");
      receipt.textContent = failed ? "Échec" : pending ? "Envoi…" : "Envoyé";
    }
    const meta = row.querySelector(".message-meta");
    if (meta && failed && !meta.querySelector(".message-retry")) {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "message-retry";
      retry.textContent = "Réessayer";
      retry.addEventListener("click", () => retryMessage(messageId));
      meta.append(retry);
    }
  }

  async function retryMessage(messageId) {
    const contact = currentContact();
    if (!contact) return;
    const msg = contact.messages.find((m) => m.id === messageId);
    if (!msg) return;
    msg.pending = true;
    msg.failed = false;
    updateMessageStatusInDom(messageId, true, false);
    const retryBtn = messageArea.querySelector('[data-message-id="' + messageId + '"] .message-retry');
    if (retryBtn) retryBtn.remove();
    const payload = {
      to: contact.id,
      type: msg.type,
      content: msg.content,
      clientId: messageId,
      ...(msg.durationMs ? { durationMs: msg.durationMs } : {}),
      ...(msg.waveform ? { waveform: msg.waveform } : {})
    };
    try {
      const result = await api("/messages", {
        method: "POST",
        body: JSON.stringify(payload)
      });
      upsertSavedMessage(contact, result.message, { tempId: messageId });
      contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
      persist();
      reconcileTempMessageInDom(messageId, result.message, contact);
      updateContactRow(contact);
    } catch (err) {
      console.error("Échec du nouvel essai:", err);
      msg.pending = false;
      msg.failed = true;
      updateMessageStatusInDom(messageId, false, true);
    }
  }

  function scheduleMessageActionExpiry(contact) {
    clearTimeout(messageExpiryTimer);
    if (!contact || state.selectedId !== contact.id) return;
    const now = Date.now();
    const nextExpiry = contact.messages.reduce((next, message) => {
      const createdAt = Date.parse(message.createdAt);
      if (message.from !== state.id || !Number.isFinite(createdAt)) return next;
      const expiresAt = createdAt + MESSAGE_ACTION_WINDOW_MS + 1;
      return expiresAt > now && expiresAt < next ? expiresAt : next;
    }, Infinity);
    if (Number.isFinite(nextExpiry)) {
      messageExpiryTimer = setTimeout(() => {
        if (state.selectedId === contact.id) renderMessages(contact);
      }, nextExpiry - now);
    }
  }

  function renderMessages(contact) {
    clearTimeout(messageExpiryTimer);
    const previousContactId = renderedContactId;
    const previousScrollTop = messageArea.scrollTop;
    const distanceFromBottom = messageArea.scrollHeight - messageArea.scrollTop - messageArea.clientHeight;
    if (previousContactId !== contact.id) stopVoicePlayback();
    renderedContactId = contact.id;
    messageArea.replaceChildren();
    if (!contact.messages.length) {
      stopVoicePlayback();
      const empty = document.createElement("div");
      empty.className = "empty-conversation";
      const icon = document.createElement("span");
      icon.className = "empty-conversation-icon";
      icon.textContent = "💬";
      const title = document.createElement("strong");
      title.className = "empty-conversation-title";
      title.textContent = "C’est calme… trop calme.";
      const text = document.createElement("p");
      text.className = "empty-conversation-text";
      text.textContent = "Lance le premier message avant que le silence devienne gênant.";
      empty.append(icon, title, text);
      messageArea.append(empty);
      return;
    }

    let previousDay = null;
    for (const message of contact.messages) {
      const dayKey = localDateKey(new Date(message.createdAt));
      if (dayKey !== previousDay) {
        const day = document.createElement("div");
        day.className = "day-label";
        day.dataset.dayKey = dayKey;
        day.textContent = formatDay(message.createdAt);
        messageArea.append(day);
        previousDay = dayKey;
      }
      renderMessage(message);
    }
    if (previousContactId !== contact.id || distanceFromBottom < 80) {
      messageArea.scrollTop = messageArea.scrollHeight;
    } else {
      messageArea.scrollTop = previousScrollTop;
    }
    scheduleMessageActionExpiry(contact);
    refreshVoicePlaybackUi();
  }

  function openGallery(contact) {
    if (!galleryDialog || !galleryGrid || !galleryCount) return;
    const media = (contact.messages || []).filter((m) => m.type === "image" || m.type === "file" || m.type === "audio");
    galleryCount.textContent = media.length + " élément" + (media.length > 1 ? "s" : "");
    galleryGrid.replaceChildren();
    if (!media.length) {
      const empty = document.createElement("div");
      empty.className = "gallery-empty";
      empty.textContent = "Aucun média partagé pour le moment.";
      galleryGrid.append(empty);
    } else {
      for (const message of media) {
        const item = document.createElement("div");
        item.className = "gallery-item";
        const isImage = message.type === "image";
        if (isImage) {
          const img = document.createElement("img");
          img.className = "gallery-image";
          img.src = message.content;
          img.alt = message.fileName || "Photo";
          img.loading = "lazy";
          img.addEventListener("click", (event) => {
            event.stopPropagation();
            openImageLightbox(message.content);
            galleryDialog.close();
          });
          item.append(img);
        } else {
          const icon = document.createElement("div");
          icon.className = "gallery-file-icon";
          icon.textContent = getFileIcon(message.mimeType || "application/octet-stream");
          const name = document.createElement("div");
          name.className = "gallery-file-name";
          name.textContent = message.fileName || "Fichier";
          const type = document.createElement("div");
          type.className = "gallery-file-type";
          type.textContent = (message.mimeType || "application/octet-stream").split("/")[0];
          const openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.className = "gallery-open";
          openBtn.textContent = "Ouvrir";
          openBtn.addEventListener("click", (event) => {
            event.stopPropagation();
            if (isImage) openImageLightbox(message.content);
            else downloadMedia(message.content);
            galleryDialog.close();
          });
          item.append(icon, name, type, openBtn);
          item.addEventListener("click", (event) => {
            if (event.target === openBtn) return;
            downloadMedia(message.content);
            galleryDialog.close();
          });
        }
        galleryGrid.append(item);
      }
    }
    galleryDialog.showModal();
  }

  function beginMessageEdit(messageId) {
    const contact = currentContact();
    const message = contact && contact.messages.find((entry) => entry.id === messageId);
    if (!contact || !message) return;
    if (!canManageMessage(message)) {
      showToast("Le délai de 20 minutes pour modifier ce message est dépassé.");
      return;
    }
    editingMessageId = messageId;
    renderMessages(contact);
  }

  async function saveMessageEdit(messageId, input, button) {
    const content = input.value.trim();
    if (!content) {
      showToast("Le message ne peut pas être vide.");
      input.focus();
      return;
    }
    button.disabled = true;
    try {
      const response = await api("/messages/" + encodeURIComponent(messageId), {
        method: "PATCH",
        body: JSON.stringify({ content })
      });
      const contact = currentContact();
      const index = contact ? contact.messages.findIndex((message) => message.id === messageId) : -1;
      if (index >= 0) contact.messages[index] = response.message;
      editingMessageId = null;
      if (contact) {
        if (state.selectedId === contact.id) {
          const existing = messageArea.querySelector('[data-message-id="' + messageId + '"]');
          if (existing) {
            existing.replaceWith(createMessageElement(response.message, contact));
          } else {
            renderMessages(contact);
          }
        }
        updateContactRow(contact);
      }
    } catch (error) {
      console.error("Impossible de modifier le message.", error);
      if (error.status === 400 || error.status === 404 || error.status === 409) showToast(error.message);
      else handleServerFailure(error, "Impossible de modifier ce message.");
      button.disabled = false;
    }
  }

  async function deleteMessage(messageId, button) {
    button.disabled = true;
    try {
      await api("/messages/" + encodeURIComponent(messageId), { method: "DELETE" });
      const contact = state.contacts.find((entry) => entry.id === state.selectedId);
      if (contact) {
        contact.messages = contact.messages.filter((message) => message.id !== messageId);
        if (state.selectedId === contact.id) {
          const row = messageArea.querySelector('[data-message-id="' + messageId + '"]');
          if (row) {
            row.style.transition = "opacity 160ms ease, transform 160ms ease";
            row.style.opacity = "0";
            row.style.transform = "scale(0.92)";
            setTimeout(() => {
              row.remove();
              if (!contact.messages.length) renderMessages(contact);
            }, 160);
          } else {
            renderMessages(contact);
          }
        }
        updateContactRow(contact);
      }
      if (editingMessageId === messageId) editingMessageId = null;
    } catch (error) {
      console.error("Impossible de supprimer le message.", error);
      if (error.status === 404 || error.status === 409) showToast(error.message);
      else handleServerFailure(error, "Impossible de supprimer ce message.");
      button.disabled = false;
    }
  }

  function render() {
    myCode.textContent = state.id || "Connexion…";
    if (profileName) profileName.textContent = state.name || "Mon espace";
    renderAvatar(myAvatar, state.name, state.avatar);
    myAvatar.style.background = colorFor(state.id || "moi");
    const needsPassword = Boolean(state.id) && !state.hasPassword;
    openAccountModal.classList.toggle("warning", needsPassword);
    openAccountModal.title = needsPassword ? "Ajouter un mot de passe" : "Ouvrir les paramètres";
    openAccountModal.setAttribute("aria-label", needsPassword ? "Paramètres — ajouter un mot de passe" : "Ouvrir les paramètres");
    openAccountModal.disabled = !ready || !connectionAvailable;
    profileOpenButton.disabled = !ready || !connectionAvailable;
    if (openAddFriendDialogBtn) openAddFriendDialogBtn.disabled = !ready || !connectionAvailable;
    if (shareCodeButton) shareCodeButton.disabled = !ready || !state.id;
    if (profileVerified) profileVerified.hidden = !(state.id && state.hasPassword);
    contactInput.disabled = !ready || !connectionAvailable;
    form.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    contactList.querySelectorAll(".contact-item").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    contactList.querySelectorAll(".contact-profile-trigger").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    chatProfileButton.disabled = !currentContact() || !ready || !connectionAvailable;
    viewContactProfileButton.disabled = !currentContact() || !ready || !connectionAvailable;
    updateProfileDialogAvailability();
    renderContacts();
    renderFriendRequests();
    renderFriendSuggestions();
    renderHome();
    if (state.id) ensureMyKeyPair();
    const contact = currentContact();
    const selectedExists = Boolean(contact);
    welcome.hidden = selectedExists;
    conversation.hidden = !selectedExists;
    if (!selectedExists) {
      shell.classList.remove("mobile-chat");
      renderedContactId = null;
      return;
    }
    if (isMobileViewport()) shell.classList.add("mobile-chat");
    else shell.classList.remove("mobile-chat");
    chatName.textContent = contact.name;
    chatId.textContent = contact.id;
    renderAvatar(chatAvatar, contact.name, contact.avatar);
    chatAvatar.style.background = colorFor(contact.id);
    chatPresence.textContent = contact.isTyping
      ? "En train d'écrire..."
      : contact.isOnline ? "En ligne" : "Hors ligne";
    chatPresence.classList.toggle("online", contact.isOnline || Boolean(contact.isTyping));
    chatPresence.classList.toggle("typing", Boolean(contact.isTyping));
    renderMessages(contact);
  }

  async function selectContact(id) {
    closeReactionPicker(false);
    editingMessageId = null;
    state.selectedId = id;
    const contact = state.contacts.find((entry) => entry.id === id);
    if (contact) {
      contact.unreadCount = 0;
      contact.isTyping = false;
      if (!contact.publicKey) {
        try {
          const profile = await api("/users/" + encodeURIComponent(id));
          if (profile.publicKey) contact.publicKey = profile.publicKey;
        } catch (error) {
          console.warn("Impossible de récupérer la clé publique du contact.", error);
        }
      }
    }
    persist();
    render();
    scheduleTypingStatusPoll(0);
    if (!isMobileViewport()) {
      messageInput.focus();
    } else {
      messageArea.scrollTop = messageArea.scrollHeight;
    }
    markSelectedConversationRead();
    syncConversation(id).catch((error) => {
      handleConversationFailure(id, error);
    });
  }

  async function syncConversation(id, notify) {
    const contact = state.contacts.find((entry) => entry.id === id);
    if (!contact) return;
    const params = new URLSearchParams({ with: id });
    const initialSync = !Number.isSafeInteger(contact.syncCursor) || contact.messages.length === 0;
    if (!initialSync) params.set("afterRevision", String(contact.syncCursor));
    const response = await api("/messages?" + params.toString());
    if (!Number.isSafeInteger(response.cursor)) {
      throw new Error("Le serveur a renvoyé un curseur de synchronisation invalide.");
    }
    let updated = false;
    let receivedMessage = false;
    if (initialSync) {
      const messages = response.messages.filter((message) => !message.deleted);
      for (const m of messages) await decryptMessageIfNeeded(m);
      updated = !messageArraysEqual(contact.messages, messages);
      contact.messages = messages;
    } else {
      for (const message of response.messages) {
        const index = contact.messages.findIndex((known) => known.id === message.id);
        if (message.deleted) {
          if (index >= 0) {
            contact.messages.splice(index, 1);
            if (editingMessageId === message.id) editingMessageId = null;
            updated = true;
          }
        } else if (index === -1) {
          const pendingIndex = findPendingMessageIndex(contact, message);
          await decryptMessageIfNeeded(message);
          if (pendingIndex >= 0) {
            contact.messages[pendingIndex] = message;
          } else {
            contact.messages.push(message);
            if (notify && message.from !== state.id) receivedMessage = true;
          }
          updated = true;
        } else if (!messageEquals(contact.messages[index], message)) {
          await decryptMessageIfNeeded(message);
          contact.messages[index] = message;
          updated = true;
        }
      }
    }
    contact.syncCursor = Number.isSafeInteger(contact.syncCursor)
      ? Math.max(contact.syncCursor, response.cursor)
      : response.cursor;
    if (updated) {
      contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
      persist();
      updateContactRow(contact);
      if (state.selectedId === id) renderMessages(contact);
    }
    if (receivedMessage) {
      playMessageSound();
      const latestIncoming = [...contact.messages].reverse().find((m) => m.from !== state.id);
      if (latestIncoming) maybeNotifyIncomingMessage(contact, latestIncoming);
    }
    setConnection("online", connectionLabel());
  }

  async function addMessage(type, content, extra, options = {}) {
    const contact = options.contactId
      ? state.contacts.find((entry) => entry.id === options.contactId)
      : currentContact();
    if (!contact || !ready) throw new Error("La conversation n'est pas prête.");

    const tempId = "temp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
    const tempMessage = {
      id: tempId,
      from: state.id,
      to: contact.id,
      type,
      content,
      replyTo: options.replyTo || null,
      mediaKey: null,
      durationMs: extra && Number.isFinite(extra.durationMs) ? Math.round(extra.durationMs) : null,
      waveform: extra && Array.isArray(extra.waveform) ? extra.waveform : null,
      fileName: extra && extra.fileName ? extra.fileName : null,
      mimeType: extra && extra.mimeType ? extra.mimeType : null,
      reactions: {},
      createdAt: new Date().toISOString(),
      updatedAt: null,
      deletedAt: null,
      readAt: null,
      pending: true,
      failed: false
    };

    contact.messages.push(tempMessage);
    stopTypingPing();
    persist();

    if (state.selectedId === contact.id) {
      appendOrUpdateSingleMessage(contact, tempMessage, true);
    }
    updateContactRow(contact);

    const payload = {
      to: contact.id,
      type,
      content,
      clientId: tempId,
      ...(extra && typeof extra === "object" ? extra : {}),
      ...(options.replyTo ? { reply_to: options.replyTo } : {})
    };
    let encryptedPayload = null;
    if (type === "text" && contact.publicKey) {
      try {
        encryptedPayload = await encryptTextFor(content, contact.publicKey);
      } catch (error) {
        console.warn("Chiffrement E2EE impossible, envoi en clair.", error);
      }
    }
    if (encryptedPayload) {
      payload.content = "";
      payload.iv = encryptedPayload.iv;
      payload.ephemeral_public_key = encryptedPayload.ephemeralPublicKey;
      payload.ciphertext = encryptedPayload.ciphertext;
      payload.encrypted = 1;
      tempMessage.encrypted = true;
      tempMessage.iv = encryptedPayload.iv;
      tempMessage.ephemeralPublicKey = encryptedPayload.ephemeralPublicKey;
      tempMessage.ciphertext = encryptedPayload.ciphertext;
    }
    try {
      const result = await api("/messages", {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: options.timeoutMs
      });
      upsertSavedMessage(contact, result.message, { tempId });
      contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
      persist();

      if (state.selectedId === contact.id) {
        reconcileTempMessageInDom(tempId, result.message, contact);
      }
      updateContactRow(contact);
      return result.message;
    } catch (error) {
      console.error("Échec de l'envoi du message:", error);
      tempMessage.pending = false;
      tempMessage.failed = true;
      persist();
      if (state.selectedId === contact.id) {
        updateMessageStatusInDom(tempId, false, true);
      }
      throw error;
    }
  }

  async function sendFriendRequest(value, feedbackEl = feedback) {
    const id = escapeCode(value);
    if (!/^CH-[A-Z0-9]{6}$/.test(id)) {
      setFeedback("Format attendu : CH-XXXXXX.", "error", feedbackEl);
      return false;
    }
    if (id === state.id) {
      setFeedback("C'est votre propre identifiant.", "error", feedbackEl);
      return false;
    }
    if (state.contacts.some((contact) => contact.id === id)) {
      setFeedback("Vous êtes déjà amis avec ce compte.", "error", feedbackEl);
      return false;
    }
    setFeedback("Recherche du contact…", "", feedbackEl);
    let response;
    try {
      response = await createFriendRequest(id);
    } catch (error) {
      if (error.status === 404) {
        setFeedback("Aucun compte ne correspond à cet identifiant.", "error", feedbackEl);
        return false;
      }
      if (error.status === 403 || error.status === 409) {
        setFeedback(error.message, "error", feedbackEl);
        if (error.status === 409) {
          try {
            await sendPresenceHeartbeat();
            await syncFriendRequests(false);
          } catch (syncError) {
            console.error("Impossible de synchroniser les demandes.", syncError);
          }
        }
        return false;
      }
      handleServerFailure(error, "Impossible d’envoyer la demande.");
      return false;
    }

    if (feedbackEl === feedback) contactInput.value = "";
    setFeedback("Demande envoyée à " + response.request.name + ".", "success", feedbackEl);
    try {
      await syncFriendRequests(false);
    } catch (error) {
      console.error("Impossible de synchroniser les demandes.", error);
      setConnection("offline", "Serveur indisponible");
      showToast(error.message || "La demande est envoyée, mais la liste n’a pas pu être actualisée.");
    }
    return true;
  }

  async function addSuggestedFriend(suggestion, button) {
    button.disabled = true;
    try {
      const response = await createFriendRequest(suggestion.id);
      state.suggestions = state.suggestions.filter((entry) => entry.id !== suggestion.id);
      state.outgoingRequests = [
        response.request,
        ...state.outgoingRequests.filter((request) => request.userId !== suggestion.id)
      ];
      render();
      try {
        await syncFriendRequests(false);
      } catch (error) {
        console.error("La demande est envoyée, mais les suggestions n’ont pas pu être actualisées.", error);
        handleServerFailure(error, "La demande est envoyée, mais la liste n’a pas pu être actualisée.");
      }
    } catch (error) {
      console.error("Impossible d’ajouter " + suggestion.name + " depuis les suggestions.", error);
      if (error.status === 403 || error.status === 404 || error.status === 409) {
        showToast(error.message);
        try {
          await syncFriendRequests(false);
        } catch (syncError) {
          handleServerFailure(syncError, "Impossible d’actualiser les suggestions.");
        }
      } else {
        handleServerFailure(error, "Impossible d’envoyer la demande d’amitié.");
      }
    } finally {
      if (button.isConnected) button.disabled = !ready || !connectionAvailable;
    }
  }

  function applyFriendRequests(response, notify) {
    if (!response || !Array.isArray(response.suggestions)) {
      throw new Error("Le serveur a renvoyé une liste de suggestions invalide.");
    }
    const oldContacts = new Map(state.contacts.map((contact) => [contact.id, contact]));
    const hasNewUnreadMessages = notify && response.friends.some((friend) => {
      if (friend.id === state.selectedId) return false;
      const previous = oldContacts.get(friend.id);
      return previous && friend.unreadCount > (previous.unreadCount || 0);
    });
    const nextContacts = response.friends.map((friend) => {
      const oldContact = oldContacts.get(friend.id);
      return {
        id: friend.id,
        name: friend.name,
        messages: oldContact ? oldContact.messages : [],
        syncCursor: oldContact ? oldContact.syncCursor : undefined,
        unreadCount: friend.id === state.selectedId ? 0 : (friend.unreadCount || 0),
        isOnline: friend.isOnline === true,
        isTyping: oldContact ? Boolean(oldContact.isTyping) : false,
        avatarVersion: friend.avatarVersion || null,
        avatar: oldContact && oldContact.avatarVersion === (friend.avatarVersion || null)
          ? oldContact.avatar
          : null,
        avatarLoaded: oldContact && oldContact.avatarVersion === (friend.avatarVersion || null)
          ? oldContact.avatarLoaded
          : !friend.avatarVersion,
        avatarLoading: oldContact && oldContact.avatarVersion === (friend.avatarVersion || null)
          ? oldContact.avatarLoading
          : false
      };
    });
    const changed =
      JSON.stringify(state.contacts.map((contact) => [contact.id, contact.name, contact.unreadCount || 0, Boolean(contact.isOnline), contact.avatarVersion || null]).sort()) !==
        JSON.stringify(nextContacts.map((contact) => [contact.id, contact.name, contact.unreadCount, contact.isOnline, contact.avatarVersion]).sort()) ||
      JSON.stringify(state.incomingRequests.map((request) => [request.id, request.status, request.name]).sort()) !==
        JSON.stringify(response.incoming.map((request) => [request.id, request.status, request.name]).sort()) ||
      JSON.stringify(state.outgoingRequests.map((request) => [request.id, request.status, request.name]).sort()) !==
        JSON.stringify(response.outgoing.map((request) => [request.id, request.status, request.name]).sort()) ||
      JSON.stringify(state.suggestions.map((suggestion) => [suggestion.id, suggestion.name, suggestion.mutualFriends]).sort()) !==
        JSON.stringify(response.suggestions.map((suggestion) => [suggestion.id, suggestion.name, suggestion.mutualFriends]).sort());

    state.contacts = nextContacts;
    state.incomingRequests = response.incoming;
    state.outgoingRequests = response.outgoing;
    state.suggestions = response.suggestions;
    if (!state.contacts.some((contact) => contact.id === state.selectedId)) {
      state.selectedId = null;
    }
    closeContactProfileIfUnavailable();

    for (const contact of state.contacts) {
      if (contact.avatarVersion && !contact.avatarLoaded && !contact.avatarLoading) {
        syncContactAvatar(contact);
      }
    }

    if (changed) {
      persist();
      render();
    }

    if (notify && hasNewUnreadMessages) playMessageSound();
    setConnection("online", connectionLabel());
  }

  async function syncFriendRequests(notify) {
    const response = await api("/friend-requests");
    applyFriendRequests(response, notify);
  }

  async function syncContactAvatar(contact) {
    contact.avatarLoading = true;
    try {
      const profile = await api("/users/" + encodeURIComponent(contact.id));
      const current = state.contacts.find((entry) => entry.id === contact.id);
      if (!current || current.avatarVersion !== contact.avatarVersion) return;
      current.avatar = profile.avatar || null;
      current.avatarLoaded = true;
      persist();
      render();
    } catch (error) {
      console.error("Impossible de charger la photo de profil de " + contact.name + ".", error);
      if (error.status === 401) handleServerFailure(error, "Impossible de charger la photo de profil.");
      else showToast("Impossible de charger la photo de profil de " + contact.name + ".");
      const current = state.contacts.find((entry) => entry.id === contact.id);
      if (current && current.avatarVersion === contact.avatarVersion) current.avatarLoaded = true;
    } finally {
      const current = state.contacts.find((entry) => entry.id === contact.id);
      if (current && current.avatarVersion === contact.avatarVersion) current.avatarLoading = false;
    }
  }

  async function handleConversationFailure(contactId, error) {
    if (error.status === 403 || error.status === 404) {
      try {
        await syncFriendRequests(false);
        if (!state.contacts.some((contact) => contact.id === contactId)) {
          showToast("Cette personne n’est pas dans votre liste d’amis. Une demande acceptée est nécessaire.");
        }
      } catch (syncError) {
        handleServerFailure(syncError, "Impossible de vérifier vos amis.");
      }
      return;
    }
    handleServerFailure(error, "Impossible de charger les messages.");
  }

  function discardVoiceRecording() {
    voiceCancelRequested = true;
    voiceStartToken += 1;
    clearTimeout(recordingTimeout);
    recordingTimeout = null;
    if (voiceState === "starting") {
      voiceState = "idle";
      setVoiceIdleUi();
      return;
    }
    if (voiceState !== "recording" || !voiceRecording) return;
    const session = voiceRecording;
    voiceRecording = null;
    voiceState = "idle";
    releaseVoiceSession(session);
    setVoiceIdleUi();
  }

  async function handleExpiredSession(noticeMessage) {
    if (handlingSessionExpiration) return;
    handlingSessionExpiration = true;
    try {
      ready = false;
      disconnectRealtime();
      editingMessageId = null;
      discardVoiceRecording();
      if (accountDialog.open) accountDialog.close();
      closeProfileDialogs();
      rememberAccountId(state.id);
      state = createEmptyState();
      localStorage.removeItem(STORAGE_KEY);
      render();
      setConnection("offline", "Session expirée");
      await openAuthDialog("login", { notice: noticeMessage });
      await completeSessionSetup();
    } catch (error) {
      console.error("Impossible de rouvrir une session.", error);
      setConnection("offline", "Serveur indisponible");
      showToast("Impossible de joindre le serveur. Vérifiez votre connexion puis rechargez la page.");
    } finally {
      handlingSessionExpiration = false;
    }
  }

  function handleServerFailure(error, fallback) {
    if (error.status === 401) {
      handleExpiredSession("Votre session a expiré ou a été déconnectée. Reconnectez-vous.");
      return;
    }
    setConnection("offline", "Serveur indisponible");
    showToast(error.message || fallback);
  }

  function closeProfileNameEditor() {
    if (profileNameForm) profileNameForm.hidden = true;
    if (profileNameRow) profileNameRow.hidden = false;
  }

  async function saveProfileName(event) {
    event.preventDefault();
    if (!profileNameInput) return;
    const name = profileNameInput.value.trim().replace(/\s+/g, " ");
    if (!name || Array.from(name).length > 24) {
      showToast("Le nom doit contenir de 1 à 24 caractères.");
      profileNameInput.focus();
      return;
    }

    try {
      const account = await api("/me", {
        method: "PATCH",
        body: JSON.stringify({ name })
      });
      state.name = account.name;
      persist();
      if (profileName) profileName.textContent = state.name;
      renderAvatar(myAvatar, state.name, state.avatar);
      renderProfileDialogIdentity();
      closeProfileNameEditor();
    } catch (error) {
      console.error("Impossible de modifier le nom du profil.", error);
      if (error.status === 400) showToast(error.message);
      else handleServerFailure(error, "Impossible de modifier votre nom.");
    }
  }

  let profileDialogRequestToken = 0;
  let profileSaving = false;
  let contactProfileRequestToken = 0;
  let contactProfileContactId = null;

  function updateProfileDialogAvailability() {
    const available = ready && connectionAvailable;
    profileDialogNameInput.disabled = !available;
    profileBioInput.disabled = !available;
    profileSubmit.disabled = profileSaving || !available;
    profileDialogPhotoButton.disabled = profileSaving || !available;
    profileDialogAvatar.disabled = profileSaving || !available;
  }

  function updateProfileBioCounter() {
    profileBioCounter.textContent = Array.from(profileBioInput.value).length + " / 160";
  }

  function renderProfileDialogIdentity() {
    profileDialogName.textContent = state.name || "Mon espace";
    profileDialogId.textContent = state.id || "";
    renderAvatar(profileDialogAvatar, state.name, state.avatar);
    profileDialogAvatar.style.background = colorFor(state.id || "moi");
  }

  function openProfileDialogModal() {
    if (!state.id) return;
    profileFeedback.hidden = true;
    profileDialogNameInput.value = state.name || "";
    profileBioInput.value = state.bio || "";
    updateProfileBioCounter();
    renderProfileDialogIdentity();
    updateProfileDialogAvailability();
    if (!profileDialog.open) profileDialog.showModal();
    refreshProfileDialog(profileDialogNameInput.value, profileBioInput.value).catch((error) => {
      console.warn("Actualisation du profil impossible.", error);
    });
  }

  async function refreshProfileDialog(initialName, initialBio) {
    const token = ++profileDialogRequestToken;
    try {
      const account = await api("/me");
      if (token !== profileDialogRequestToken || !profileDialog.open) return;
      state.name = account.name;
      state.bio = account.bio || null;
      state.avatar = account.avatar || null;
      if (profileDialogNameInput.value === initialName) profileDialogNameInput.value = state.name;
      if (profileBioInput.value === initialBio) profileBioInput.value = state.bio || "";
      updateProfileBioCounter();
      renderProfileDialogIdentity();
      persist();
      render();
    } catch (error) {
      if (error.status === 401) handleServerFailure(error, "Impossible d’actualiser votre profil.");
    }
  }

  async function saveProfileForm(event) {
    event.preventDefault();
    const name = profileDialogNameInput.value.trim().replace(/\s+/g, " ");
    if (!name || Array.from(name).length > 24) {
      profileFeedback.textContent = "Le nom doit contenir de 1 à 24 caractères.";
      profileFeedback.hidden = false;
      profileDialogNameInput.focus();
      return;
    }
    const bio = profileBioInput.value.replace(/\s+/g, " ").trim();
    if (Array.from(bio).length > 160) {
      profileFeedback.textContent = "La description ne doit pas dépasser 160 caractères.";
      profileFeedback.hidden = false;
      profileBioInput.focus();
      return;
    }

    const nameChanged = name !== state.name;
    const bioChanged = bio !== (state.bio || "");
    if (!nameChanged && !bioChanged) {
      profileDialog.close();
      return;
    }

    profileSaving = true;
    profileFeedback.hidden = true;
    updateProfileDialogAvailability();
    try {
      if (nameChanged) {
        const account = await api("/me", {
          method: "PATCH",
          body: JSON.stringify({ name })
        });
        state.name = account.name;
        profileDialogNameInput.value = state.name;
      }
      if (bioChanged) {
        const account = await api("/me/bio", {
          method: "PATCH",
          body: JSON.stringify({ bio })
        });
        state.bio = account.bio;
        profileBioInput.value = state.bio || "";
      }
      updateProfileBioCounter();
      renderProfileDialogIdentity();
      persist();
      render();
      profileDialog.close();
    } catch (error) {
      console.error("Impossible d'enregistrer le profil.", error);
      profileFeedback.textContent = formatAuthError(error, "Impossible d’enregistrer votre profil.");
      profileFeedback.hidden = false;
    } finally {
      profileSaving = false;
      updateProfileDialogAvailability();
    }
  }

  function resetContactProfileStatus() {
    contactProfileStatus.hidden = true;
    contactProfileStatus.textContent = "";
    contactProfileStatus.classList.remove("alert");
  }

  function showContactProfileStatus(message, isError) {
    contactProfileStatus.textContent = message;
    contactProfileStatus.hidden = false;
    contactProfileStatus.classList.toggle("alert", Boolean(isError));
  }

  function renderContactProfileIdentity(source) {
    renderAvatar(contactProfileAvatar, source.name, source.avatar);
    contactProfileAvatar.style.background = colorFor(source.id);
    contactProfileName.textContent = source.name;
    contactProfileId.textContent = source.id;
    contactProfilePresence.textContent = source.isOnline ? "En ligne" : "Hors ligne";
    contactProfilePresence.classList.toggle("online", Boolean(source.isOnline));
  }

  function openContactProfile(contactId) {
    if (!ready || !connectionAvailable) return;
    const contact = state.contacts.find((entry) => entry.id === contactId);
    if (!contact) {
      showToast("Cette personne ne fait plus partie de vos amis.");
      return;
    }
    const token = ++contactProfileRequestToken;
    contactProfileContactId = contactId;
    renderContactProfileIdentity(contact);
    contactProfileBio.textContent = "Chargement…";
    contactProfileBio.classList.add("empty");
    resetContactProfileStatus();
    openContactConversationButton.disabled = false;
    if (!contactProfileDialog.open) contactProfileDialog.showModal();
    loadContactProfile(contactId, token).catch((error) => {
      console.warn("Chargement du profil impossible.", error);
    });
  }

  async function loadContactProfile(contactId, token) {
    try {
      const profile = await api("/users/" + encodeURIComponent(contactId));
      if (token !== contactProfileRequestToken || !contactProfileDialog.open) return;
      if (profile.isFriend !== true) {
        contactProfileBio.textContent = "";
        openContactConversationButton.disabled = true;
        showContactProfileStatus("Cette personne ne fait plus partie de vos amis.", true);
        syncFriendRequests(false).catch(() => {});
        return;
      }
      renderContactProfileIdentity({
        id: contactId,
        name: profile.name,
        avatar: profile.avatar || null,
        isOnline: profile.isOnline === true
      });
      contactProfileBio.textContent = profile.bio || "Aucune description pour le moment.";
      contactProfileBio.classList.toggle("empty", !profile.bio);
      resetContactProfileStatus();
      openContactConversationButton.disabled = false;
      const contact = state.contacts.find((entry) => entry.id === contactId);
      if (contact) {
        contact.name = profile.name;
        contact.avatar = profile.avatar || null;
        contact.avatarVersion = profile.avatarVersion || null;
        contact.avatarLoaded = true;
        persist();
        render();
      }
    } catch (error) {
      if (token !== contactProfileRequestToken || !contactProfileDialog.open) return;
      if (error.status === 401) {
        handleServerFailure(error, "Impossible de charger ce profil.");
        return;
      }
      openContactConversationButton.disabled = error.status === 403 || error.status === 404;
      contactProfileBio.textContent = "";
      if (error.status === 403 || error.status === 404) {
        showContactProfileStatus("Cette personne ne fait plus partie de vos amis.", true);
        syncFriendRequests(false).catch(() => {});
      } else {
        showContactProfileStatus("Impossible de charger ce profil.", true);
      }
    }
  }

  function closeProfileDialogs() {
    profileDialogRequestToken += 1;
    contactProfileRequestToken += 1;
    contactProfileContactId = null;
    if (profileDialog.open) profileDialog.close();
    if (contactProfileDialog.open) contactProfileDialog.close();
  }

  function closeContactProfileIfUnavailable() {
    if (!contactProfileDialog.open || !contactProfileContactId) return;
    if (state.contacts.some((contact) => contact.id === contactProfileContactId)) return;
    contactProfileRequestToken += 1;
    contactProfileContactId = null;
    contactProfileDialog.close();
    showToast("Cette personne ne fait plus partie de vos amis.");
  }

  function updateAssistantCount() {
    assistantCount.textContent = Array.from(assistantInput.value).length + " / 2000";
  }

  function abortAssistantRequest() {
    if (!assistantAbortController) return;
    assistantAbortController.abort();
    assistantAbortController = null;
  }

  function clearAssistantResult() {
    assistantRequestToken += 1;
    abortAssistantRequest();
    assistantLastResult = "";
    assistantResultText.textContent = "";
    assistantResultText.classList.remove("is-streaming");
    assistantResult.hidden = true;
    assistantCopy.disabled = false;
    assistantUse.disabled = false;
    assistantRun.disabled = false;
  }

  function setAssistantFeedback(message = "", kind = "") {
    assistantFeedback.textContent = message;
    assistantFeedback.classList.toggle("error", kind === "error");
  }

  async function streamAssistantRequest(payload, { signal, onDelta }) {
    const headers = new Headers({
      "Content-Type": "application/json",
      "Accept": "text/event-stream"
    });
    if (state.id && state.token) {
      headers.set("X-User-Id", state.id);
      headers.set("Authorization", "Bearer " + state.token);
    }

    const response = await fetch("/api/ai/assist", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal
    });

    if (!response.ok) {
      let message = "Erreur du serveur.";
      try {
        const body = await response.json();
        if (body && typeof body.error === "string") message = body.error;
      } catch {
        message = "L’assistant est momentanément indisponible.";
      }
      const requestError = new Error(message);
      requestError.status = response.status;
      throw requestError;
    }
    if (!response.body) throw new Error("L’assistant n’a pas renvoyé de réponse.");

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let liveText = "";
    let finalText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let index;
      while ((index = buffer.indexOf("\n\n")) !== -1) {
        const frame = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        for (const line of frame.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const data = line.slice(5).trim();
          if (!data) continue;
          let event;
          try {
            event = JSON.parse(data);
          } catch {
            continue;
          }
          if (typeof event.delta === "string" && event.delta) {
            liveText += event.delta;
            onDelta(liveText);
          }
          if (typeof event.error === "string" && event.error) throw new Error(event.error);
          if (event.done) {
            finalText = typeof event.text === "string" ? event.text : liveText;
            onDelta(finalText);
          }
        }
      }
    }
    buffer += decoder.decode();
    const trailing = buffer.trim();
    if (trailing.startsWith("data:")) {
      let event;
      try {
        event = JSON.parse(trailing.slice(5).trim());
      } catch {
        event = null;
      }
      if (event && typeof event.error === "string" && event.error) throw new Error(event.error);
      if (event && event.done) {
        finalText = typeof event.text === "string" ? event.text : liveText;
        onDelta(finalText);
      }
    }

    return finalText || liveText;
  }

  function setAssistantTask(task) {
    assistantActiveTask = ["correct", "translate", "suggest"].includes(task) ? task : "correct";
    for (const button of assistantTasks) {
      const active = button.dataset.assistantTask === assistantActiveTask;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    }
    assistantLanguageField.hidden = assistantActiveTask !== "translate";
    assistantSourceField.hidden = assistantActiveTask === "suggest";
    assistantContext.hidden = assistantActiveTask !== "suggest";
    setAssistantFeedback("");
    clearAssistantResult();
    if (assistantActiveTask === "correct") {
      assistantInputLabel.textContent = "Votre message";
      assistantHelp.textContent = "L’assistant corrige l’orthographe et la grammaire sans changer le sens.";
      assistantRun.textContent = "Corriger le message";
    } else if (assistantActiveTask === "translate") {
      assistantInputLabel.textContent = "Texte à traduire";
      assistantHelp.textContent = "La traduction conserve le ton, les emojis et les retours à la ligne.";
      assistantRun.textContent = "Traduire le message";
    } else {
      assistantHelp.textContent = "L’assistant propose une réponse courte à partir du dernier message reçu.";
      assistantRun.textContent = "Suggérer une réponse";
    }
  }

  function openAssistantDialog({ task = "correct", text = "", origin = "composer" } = {}) {
    if (!currentContact()) {
      showToast("Ouvrez une conversation pour utiliser l’assistant.");
      return;
    }
    closeReactionPicker(false);
    emojiPicker.hidden = true;
    assistantInput.value = origin === "composer" ? messageInput.value : (text || "");
    updateAssistantCount();
    setAssistantTask(task);
    if (assistantActiveTask === "suggest") assistantInput.value = "";
    assistantUse.textContent = origin === "message" ? "Insérer dans le message" : "Utiliser";
    if (!assistantDialog.open) assistantDialog.showModal();
    setTimeout(() => {
      if (assistantActiveTask === "suggest") assistantRun.focus();
      else assistantInput.focus();
    }, 0);
  }

  function closeAssistantDialog() {
    assistantRequestToken += 1;
    abortAssistantRequest();
    assistantRun.disabled = false;
    assistantResultText.classList.remove("is-streaming");
    if (assistantDialog.open) assistantDialog.close();
  }

  async function runAssistant() {
    const contact = currentContact();
    if (!contact) {
      showToast("Ouvrez une conversation pour utiliser l’assistant.");
      return;
    }
    const task = assistantActiveTask;
    const payload = { task };
    if (task === "suggest") {
      payload.contactId = contact.id;
    } else {
      const text = assistantInput.value.trim();
      if (!text) {
        setAssistantFeedback("Indiquez le texte à traiter.", "error");
        assistantInput.focus();
        return;
      }
      payload.text = text;
      if (task === "translate") payload.target = assistantLanguage.value;
    }

    const token = ++assistantRequestToken;
    const label = assistantRun.textContent;
    abortAssistantRequest();
    const controller = new AbortController();
    assistantAbortController = controller;
    const timeout = setTimeout(() => controller.abort(), 60000);
    assistantRun.disabled = true;
    assistantRun.textContent = "L’assistant rédige…";
    assistantCopy.disabled = true;
    assistantUse.disabled = true;
    setAssistantFeedback("");
    assistantResult.hidden = false;
    assistantResultText.textContent = "";
    assistantResultText.classList.add("is-streaming");
    assistantLastResult = "";

    const render = (text) => {
      if (token !== assistantRequestToken) return;
      assistantResultText.textContent = text;
      assistantResultText.scrollTop = assistantResultText.scrollHeight;
    };

    try {
      const result = await streamAssistantRequest(payload, {
        signal: controller.signal,
        onDelta: render
      });
      if (token !== assistantRequestToken) return;
      if (!result) throw new Error("L’assistant n’a pas renvoyé de texte. Réessayez.");
      assistantLastResult = result;
      render(result);
      assistantResultText.classList.remove("is-streaming");
      assistantCopy.disabled = false;
      assistantUse.disabled = false;
      assistantResult.scrollIntoView({ block: "nearest" });
    } catch (error) {
      if (token !== assistantRequestToken) return;
      assistantResult.hidden = true;
      assistantResultText.textContent = "";
      if (error.name === "AbortError") {
        setAssistantFeedback("L’assistant met trop de temps à répondre. Réessayez.", "error");
        return;
      }
      if (error.status === 401) {
        handleExpiredSession("Votre session a expiré ou a été déconnectée. Reconnectez-vous.");
        return;
      }
      setAssistantFeedback(error.message || "L’assistant est momentanément indisponible.", "error");
    } finally {
      clearTimeout(timeout);
      if (assistantAbortController === controller) assistantAbortController = null;
      if (token === assistantRequestToken) {
        assistantRun.disabled = false;
        assistantRun.textContent = label;
        assistantResultText.classList.remove("is-streaming");
        if (assistantResult.hidden) {
          assistantCopy.disabled = false;
          assistantUse.disabled = false;
        }
      }
    }
  }

  function useAssistantResult() {
    if (!assistantLastResult) return;
    messageInput.value = assistantLastResult;
    messageInput.dispatchEvent(new Event("input", { bubbles: true }));
    closeAssistantDialog();
    setTimeout(() => messageInput.focus(), 0);
  }

  let avatarEditor = null;

  function drawAvatarCrop() {
    if (!avatarEditor) return;
    const ctx = avatarCropCanvas.getContext("2d");
    if (!ctx) return;
    const size = avatarCropCanvas.width;
    const { image, zoom, offsetX, offsetY } = avatarEditor;
    const baseScale = Math.max(size / image.naturalWidth, size / image.naturalHeight);
    const scale = baseScale * zoom;
    const drawW = image.naturalWidth * scale;
    const drawH = image.naturalHeight * scale;
    const minX = size - drawW;
    const minY = size - drawH;
    avatarEditor.offsetX = Math.min(0, Math.max(minX, offsetX));
    avatarEditor.offsetY = Math.min(0, Math.max(minY, offsetY));
    const x = avatarEditor.offsetX;
    const y = avatarEditor.offsetY;

    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#12161b";
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(image, x, y, drawW, drawH);

    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.rect(0, 0, size, size);
    ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2, true);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "rgba(201,242,108,0.95)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function closeAvatarEditor() {
    if (avatarDialog.open) avatarDialog.close();
    avatarEditor = null;
    avatarZoom.value = "100";
    profilePhotoInput.value = "";
    profileOpenButton.disabled = !ready || !connectionAvailable;
    profilePhotoInput.disabled = !ready || !connectionAvailable;
    updateProfileDialogAvailability();
  }

  async function openAvatarEditor(file) {
    const image = await loadImageFile(file);
    avatarEditor = { image, zoom: 1, offsetX: 0, offsetY: 0, dragging: false, pointerId: null, startX: 0, startY: 0, originX: 0, originY: 0 };
    avatarZoom.value = "100";
    const size = avatarCropCanvas.width;
    const baseScale = Math.max(size / image.naturalWidth, size / image.naturalHeight);
    const drawW = image.naturalWidth * baseScale;
    const drawH = image.naturalHeight * baseScale;
    avatarEditor.offsetX = (size - drawW) / 2;
    avatarEditor.offsetY = (size - drawH) / 2;
    drawAvatarCrop();
    avatarDialog.showModal();
  }

  async function saveProfilePhoto() {
    const file = profilePhotoInput.files && profilePhotoInput.files[0];
    if (!file) return;
    profileOpenButton.disabled = true;
    profilePhotoInput.disabled = true;
    try {
      await openAvatarEditor(file);
    } catch (error) {
      console.error("Impossible d'ouvrir la photo de profil.", error);
      showToast(error.message || "Impossible d'ouvrir cette photo.");
      profilePhotoInput.value = "";
      profileOpenButton.disabled = !ready || !connectionAvailable;
      profilePhotoInput.disabled = !ready || !connectionAvailable;
    }
  }

  async function confirmAvatarCrop() {
    if (!avatarEditor) return;
    saveAvatarCrop.disabled = true;
    try {
      drawAvatarCrop();
      // export at display size (320x320) which is enough for avatar and small payload
      const avatar = avatarCropCanvas.toDataURL("image/jpeg", 0.9);
      const result = await api("/me/avatar", {
        method: "PATCH",
        body: JSON.stringify({ avatar })
      });
      state.avatar = result.avatar;
      renderAvatar(myAvatar, state.name, state.avatar);
      renderProfileDialogIdentity();
      closeAvatarEditor();
      await syncFriendRequests(false);
    } catch (error) {
      console.error("Impossible de modifier la photo de profil.", error);
      if (error.status === 400 || error.status === 413) showToast(error.message);
      else handleServerFailure(error, "Impossible de modifier votre photo de profil.");
    } finally {
      saveAvatarCrop.disabled = false;
    }
  }

  async function copyText(text, fallbackMessage) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Impossible de copier dans le presse-papiers.", error);
      showToast(fallbackMessage);
    }
  }

  function syncLoginIntro() {
    if (!loginIntro) return;
    const enteredId = normalizeAccountId(loginIdInput.value);
    loginIntro.textContent = enteredId && enteredId === getRememberedAccountId()
      ? "Identifiant mémorisé sur cet appareil. Saisissez votre mot de passe."
      : "Un seul appareil connecté à la fois.";
  }

  function setAuthView(viewName, options) {
    const legacyOnboarding = Boolean(options && options.legacyOnboarding);
    authTabs.hidden = legacyOnboarding || viewName === "created";
    tabRegister.classList.toggle("active", viewName === "register");
    tabRegister.setAttribute("aria-selected", String(viewName === "register"));
    tabLogin.classList.toggle("active", viewName === "login" || viewName === "recover");
    tabLogin.setAttribute("aria-selected", String(viewName === "login" || viewName === "recover"));

    registerView.hidden = viewName !== "register";
    accountCreatedView.hidden = viewName !== "created";
    loginView.hidden = viewName !== "login";
    recoverView.hidden = viewName !== "recover";
    syncLoginIntro();

    onboardingFeedback.hidden = true;
    loginFeedback.hidden = true;
    recoverFeedback.hidden = true;

    if (viewName === "register") {
      onboardingTitle.textContent = legacyOnboarding ? "Finaliser le compte" : "Nouveau compte";
      onboardingIntro.textContent = legacyOnboarding
        ? "Choisissez votre prénom et un mot de passe pour garder ce compte partout."
        : "Un identifiant CH-XXXXXX et un mot de passe pour garder votre compte sur tout appareil.";
      const requirePassword = !state.hasPassword;
      onboardingPasswordGroup.hidden = !requirePassword;
      onboardingPasswordInput.required = requirePassword;
      onboardingSubmit.textContent = legacyOnboarding ? "Continuer" : "Créer mon compte";
    }
  }

  async function openAuthDialog(mode, options) {
    await hideSplash();
    onboardingForm.reset();
    loginForm.reset();
    recoverForm.reset();
    onboardingSubmit.disabled = false;
    loginSubmit.disabled = false;
    recoverSubmit.disabled = false;
    if (options && options.defaultName) {
      onboardingNameInput.value = options.defaultName;
    }
    if (mode === "login") {
      const rememberedId = getRememberedAccountId();
      if (rememberedId) loginIdInput.value = rememberedId;
    }
    setAuthView(mode, options);
    if (options && options.notice && mode === "login") {
      loginFeedback.textContent = options.notice;
      loginFeedback.hidden = false;
    }
    if (!onboardingDialog.open) onboardingDialog.showModal();
    if (mode === "register") onboardingNameInput.focus();
    else if (mode === "login") (loginIdInput.value ? loginPasswordInput : loginIdInput).focus();
    else if (mode === "recover") recoverIdInput.focus();
    return new Promise((resolve) => {
      onboardingResolve = resolve;
    });
  }

  function resolveAuthDialog() {
    loginPasswordInput.value = "";
    onboardingPasswordInput.value = "";
    recoverKeyInput.value = "";
    recoverNewPasswordInput.value = "";
    if (onboardingDialog.open) onboardingDialog.close();
    const resolve = onboardingResolve;
    onboardingResolve = null;
    if (resolve) resolve();
  }

  function showAccountCreatedBackup(id, recoveryKey) {
    createdAccountId.textContent = id;
    createdRecoveryKey.textContent = recoveryKey;
    setAuthView("created");
    finishCreatedAccount.focus();
  }

  function getSavedOnboardingName(name) {
    if (typeof name !== "string") return null;
    const normalized = name.trim().replace(/\s+/g, " ");
    if (
      !normalized ||
      normalized === "Mon espace" ||
      Array.from(normalized).length > 24 ||
      /[\u0000-\u001f\u007f]/.test(normalized)
    ) return null;
    return normalized;
  }

  function formatAuthError(error, fallback) {
    if (error.status === 404) {
      return "Le serveur actif doit être redémarré (npm start) pour activer cette fonctionnalité.";
    }
    return error.status ? error.message : fallback;
  }

  async function saveOnboardingForm(event) {
    event.preventDefault();
    const name = onboardingNameInput.value.trim().replace(/\s+/g, " ");
    if (!name || Array.from(name).length > 24) {
      onboardingFeedback.textContent = "Le prénom doit contenir de 1 à 24 caractères.";
      onboardingFeedback.hidden = false;
      onboardingNameInput.focus();
      return;
    }

    const needPassword = !onboardingPasswordGroup.hidden;
    const password = onboardingPasswordInput.value;
    if (needPassword && (Array.from(password).length < 6 || Array.from(password).length > 128)) {
      onboardingFeedback.textContent = "Le mot de passe doit contenir entre 6 et 128 caractères.";
      onboardingFeedback.hidden = false;
      onboardingPasswordInput.focus();
      return;
    }

    onboardingSubmit.disabled = true;
    onboardingFeedback.hidden = true;
    try {
      if (!state.id) {
        const account = await api("/users", {
          method: "POST",
          body: JSON.stringify({ name, password })
        });
        state = {
          ...createEmptyState(),
          id: account.id,
          token: account.token,
          name: account.name,
          bio: account.bio || null,
          hasPassword: account.hasPassword === true,
          hasRecoveryKey: account.hasRecoveryKey === true,
          activeDevice: account.activeDevice || null,
          dndEnabled: false
        };
        persist();
        setDndPreference(false);
        if (account.recoveryKey) {
          showAccountCreatedBackup(account.id, account.recoveryKey);
        } else {
          resolveAuthDialog();
        }
        return;
      }

      const updated = await api("/me", {
        method: "PATCH",
        body: JSON.stringify({ name })
      });
      state.name = updated.name;
      let recoveryKey = null;
      if (needPassword) {
        const security = await api("/me/password", {
          method: "PATCH",
          body: JSON.stringify({ newPassword: password })
        });
        state.hasPassword = security.hasPassword === true;
        state.hasRecoveryKey = security.hasRecoveryKey === true;
        recoveryKey = security.recoveryKey || null;
      }
      persist();
      if (recoveryKey) {
        showAccountCreatedBackup(state.id, recoveryKey);
      } else {
        resolveAuthDialog();
      }
    } catch (error) {
      console.error("Impossible de créer ou finaliser le compte.", error);
      onboardingFeedback.textContent = formatAuthError(
        error,
        "Impossible de joindre le serveur. Vérifiez votre connexion puis réessayez."
      );
      onboardingFeedback.hidden = false;
      if (error.status === 401) setConnection("offline", "Session expirée");
      else if (!error.status) setConnection("offline", "Serveur indisponible");
    } finally {
      onboardingSubmit.disabled = false;
    }
  }

  async function submitLoginForm(event) {
    event.preventDefault();
    const id = escapeCode(loginIdInput.value);
    const password = loginPasswordInput.value;
    if (!/^CH-[A-Z0-9]{6}$/.test(id)) {
      loginFeedback.textContent = "Format attendu : CH- suivi de 6 lettres ou chiffres.";
      loginFeedback.hidden = false;
      loginIdInput.focus();
      return;
    }
    if (!password) {
      loginFeedback.textContent = "Saisissez votre mot de passe.";
      loginFeedback.hidden = false;
      loginPasswordInput.focus();
      return;
    }

    loginSubmit.disabled = true;
    loginFeedback.hidden = true;
    try {
      const account = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ id, password })
      });
      state = {
        ...createEmptyState(),
        id: account.id,
        token: account.token,
        name: account.name,
        bio: account.bio || null,
        avatar: account.avatar || null,
        hasPassword: account.hasPassword === true,
        hasRecoveryKey: account.hasRecoveryKey === true,
        activeDevice: account.activeDevice || null,
        sessionCreatedAt: account.sessionCreatedAt || null
      };
      persist();
      setDndPreference(account.dnd === true);
      if (account.needsOnboarding === true) {
        setAuthView("register", { legacyOnboarding: true });
        onboardingNameInput.focus();
      } else {
        resolveAuthDialog();
      }
    } catch (error) {
      console.error("Impossible de se connecter.", error);
      loginFeedback.textContent = formatAuthError(error, "Impossible de joindre le serveur.");
      loginFeedback.hidden = false;
    } finally {
      loginSubmit.disabled = false;
    }
  }

  async function submitRecoverForm(event) {
    event.preventDefault();
    const id = escapeCode(recoverIdInput.value);
    const recoveryKey = recoverKeyInput.value.trim().toUpperCase();
    const newPassword = recoverNewPasswordInput.value;
    if (!/^CH-[A-Z0-9]{6}$/.test(id)) {
      recoverFeedback.textContent = "Format attendu : CH- suivi de 6 lettres ou chiffres.";
      recoverFeedback.hidden = false;
      recoverIdInput.focus();
      return;
    }
    if (recoveryKey.replace(/[^A-Z0-9]/g, "").length !== 16) {
      recoverFeedback.textContent = "La clé de secours doit contenir 16 caractères.";
      recoverFeedback.hidden = false;
      recoverKeyInput.focus();
      return;
    }
    if (Array.from(newPassword).length < 6 || Array.from(newPassword).length > 128) {
      recoverFeedback.textContent = "Le nouveau mot de passe doit contenir entre 6 et 128 caractères.";
      recoverFeedback.hidden = false;
      recoverNewPasswordInput.focus();
      return;
    }

    recoverSubmit.disabled = true;
    recoverFeedback.hidden = true;
    try {
      const account = await api("/auth/recover", {
        method: "POST",
        body: JSON.stringify({ id, recoveryKey, newPassword })
      });
      state = {
        ...createEmptyState(),
        id: account.id,
        token: account.token,
        name: account.name,
        bio: account.bio || null,
        avatar: account.avatar || null,
        hasPassword: true,
        hasRecoveryKey: true,
        activeDevice: account.activeDevice || null
      };
      persist();
      showAccountCreatedBackup(account.id, account.recoveryKey);
    } catch (error) {
      console.error("Impossible de récupérer le compte.", error);
      recoverFeedback.textContent = formatAuthError(error, "Impossible de joindre le serveur.");
      recoverFeedback.hidden = false;
    } finally {
      recoverSubmit.disabled = false;
    }
  }

  function refreshAccountDialogUi() {
    accountModalId.textContent = state.id || "";
    accountActiveDevice.textContent = state.activeDevice || "Navigateur actuel";
    if (state.lastBlockedAttempt && state.lastBlockedAttempt.at) {
      accountBlockedAlert.textContent =
        "Connexion bloquée depuis " +
        state.lastBlockedAttempt.device +
        " à " +
        formatTime(state.lastBlockedAttempt.at) +
        ".";
      accountBlockedAlert.hidden = false;
    } else {
      accountBlockedAlert.hidden = true;
    }
    if (state.hasPassword) {
      accountSecurityStatus.textContent = "Protégé · 1 appareil connecté à la fois";
      accountSecurityStatus.classList.remove("warning");
      accountPasswordTitle.textContent = "Changer le mot de passe";
      accountCurrentPasswordGroup.hidden = false;
      accountCurrentPasswordInput.required = true;
      accountRecoverySection.hidden = false;
    } else {
      accountSecurityStatus.textContent = "Sans mot de passe · Définissez-en un pour garder ce compte.";
      accountSecurityStatus.classList.add("warning");
      accountPasswordTitle.textContent = "Définir un mot de passe";
      accountCurrentPasswordGroup.hidden = true;
      accountCurrentPasswordInput.required = false;
      accountRecoverySection.hidden = true;
    }
  }

  function renderBlockedUsers() {
    blockedUsersList.replaceChildren();
    if (!blockedUsers.length) {
      blockedUsersStatus.textContent = "Aucun utilisateur bloqué.";
      blockedUsersStatus.hidden = false;
      return;
    }
    blockedUsersStatus.hidden = true;
    for (const entry of blockedUsers) {
      const item = document.createElement("li");
      item.className = "friend-request-item";
      const avatar = document.createElement("span");
      avatar.className = "request-avatar";
      avatar.textContent = initials(entry.name || entry.id);
      avatar.style.background = colorFor(entry.id);
      const copy = document.createElement("span");
      copy.className = "request-copy";
      const name = document.createElement("strong");
      name.textContent = entry.name || entry.id;
      const desc = document.createElement("span");
      desc.textContent = entry.id;
      copy.append(name, desc);
      const actions = document.createElement("div");
      actions.className = "request-actions";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "request-action";
      button.textContent = "Débloquer";
      button.addEventListener("click", () => unblockUser(entry.id, button));
      actions.append(button);
      item.append(avatar, copy, actions);
      blockedUsersList.append(item);
    }
  }

  async function loadBlockedUsers() {
    if (!ready) {
      blockedUsers = [];
      renderBlockedUsers();
      return;
    }
    blockedUsersStatus.hidden = false;
    blockedUsersStatus.textContent = "Chargement…";
    try {
      const response = await api("/blocks");
      blockedUsers = Array.isArray(response.blocks) ? response.blocks : [];
      renderBlockedUsers();
    } catch (error) {
      console.error("Impossible de charger les utilisateurs bloqués.", error);
      blockedUsers = [];
      blockedUsersStatus.hidden = false;
      blockedUsersStatus.textContent = "Impossible de charger la liste des utilisateurs bloqués.";
    }
  }

  async function unblockUser(userId, button) {
    if (button) button.disabled = true;
    try {
      await api("/blocks/" + encodeURIComponent(userId), { method: "DELETE" });
      blockedUsers = blockedUsers.filter((entry) => entry.id !== userId);
      renderBlockedUsers();
      syncFriendRequests(false).catch(() => {});
    } catch (error) {
      console.error("Impossible de débloquer cet utilisateur.", error);
      showToast("Impossible de débloquer cet utilisateur.");
      if (button) button.disabled = false;
    }
  }

  function openAccountDialogModal() {
    accountPasswordForm.reset();
    regenerateRecoveryForm.reset();
    accountPasswordFeedback.hidden = true;
    regenerateRecoveryFeedback.hidden = true;
    accountNewRecoveryResult.hidden = true;
    refreshAccountDialogUi();
    updateNotificationUi();
    updateDndUi();
    updateInstallUi();
    renderBlockedUsers();
    accountDialog.showModal();
    loadBlockedUsers();
  }

  async function saveAccountPassword(event) {
    event.preventDefault();
    const newPassword = accountNewPasswordInput.value;
    if (Array.from(newPassword).length < 6 || Array.from(newPassword).length > 128) {
      accountPasswordFeedback.textContent = "Le mot de passe doit contenir entre 6 et 128 caractères.";
      accountPasswordFeedback.hidden = false;
      accountNewPasswordInput.focus();
      return;
    }
    const payload = state.hasPassword
      ? { currentPassword: accountCurrentPasswordInput.value, newPassword }
      : { newPassword };

    accountPasswordSubmit.disabled = true;
    accountPasswordFeedback.hidden = true;
    try {
      const result = await api("/me/password", {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      state.hasPassword = result.hasPassword === true;
      state.hasRecoveryKey = result.hasRecoveryKey === true;
      accountPasswordForm.reset();
      refreshAccountDialogUi();
      render();
      if (result.recoveryKey) {
        accountNewRecoveryKey.textContent = result.recoveryKey;
        accountNewRecoveryResult.hidden = false;
      }
    } catch (error) {
      console.error("Impossible de mettre à jour le mot de passe.", error);
      accountPasswordFeedback.textContent = formatAuthError(error, "Impossible de joindre le serveur.");
      accountPasswordFeedback.hidden = false;
    } finally {
      accountPasswordSubmit.disabled = false;
    }
  }

  async function submitRegenerateRecovery(event) {
    event.preventDefault();
    const password = regenerateRecoveryPasswordInput.value;
    if (!password) {
      regenerateRecoveryFeedback.textContent = "Confirmez votre mot de passe actuel.";
      regenerateRecoveryFeedback.hidden = false;
      return;
    }
    regenerateRecoverySubmit.disabled = true;
    regenerateRecoveryFeedback.hidden = true;
    try {
      const result = await api("/me/recovery-key", {
        method: "POST",
        body: JSON.stringify({ password })
      });
      regenerateRecoveryForm.reset();
      accountNewRecoveryKey.textContent = result.recoveryKey;
      accountNewRecoveryResult.hidden = false;
    } catch (error) {
      console.error("Impossible de régénérer la clé de secours.", error);
      regenerateRecoveryFeedback.textContent = formatAuthError(error, "Impossible de joindre le serveur.");
      regenerateRecoveryFeedback.hidden = false;
    } finally {
      regenerateRecoverySubmit.disabled = false;
    }
  }

  async function performLogout() {
    if (!state.id) return;
    rememberAccountId(state.id);
    if (!state.hasPassword) {
      const confirmed = window.confirm(
        "Aucun mot de passe défini pour " + state.id +
        ". Sans mot de passe, vous ne pourrez pas retrouver ce compte. Se déconnecter ?"
      );
      if (!confirmed) {
        if (!accountDialog.open) openAccountDialogModal();
        return;
      }
    }

    discardVoiceRecording();

    await disablePush({ deleteServer: false });
    ready = false;
    disconnectRealtime();
    editingMessageId = null;
    if (accountDialog.open) accountDialog.close();
    closeProfileDialogs();
    try {
      await api("/auth/logout", { method: "POST", body: "{}" });
    } catch (error) {
      console.warn("Déconnexion côté serveur ignorée.", error);
    }

    state = createEmptyState();
    localStorage.removeItem(STORAGE_KEY);
    render();
    setConnection("connecting", "Connectez-vous ou créez un compte…");
    try {
      await openAuthDialog("login");
      await completeSessionSetup();
    } catch (error) {
      console.error("Impossible d’ouvrir la nouvelle session.", error);
      setConnection("offline", "Serveur indisponible");
      showToast("Impossible de joindre le serveur. Vérifiez votre connexion puis rechargez la page.");
    }
  }

  function removeFriend(contact) {
    if (!contact) return;
    pendingFriendRemoval = contact;
    removeFriendName.textContent = contact.name;
    if (!removeFriendDialog.open) removeFriendDialog.showModal();
  }

  async function performFriendRemoval() {
    const contact = pendingFriendRemoval;
    pendingFriendRemoval = null;
    if (removeFriendDialog.open) removeFriendDialog.close();
    if (!contact) return;
    try {
      await api("/friends/" + encodeURIComponent(contact.id), { method: "DELETE" });
      state.contacts = state.contacts.filter((entry) => entry.id !== contact.id);
      if (state.selectedId === contact.id) state.selectedId = null;
      persist();
      render();
      syncFriendRequests(false).catch(() => {});
    } catch (error) {
      console.error("Impossible de supprimer cet ami.", error);
      handleServerFailure(error, "Impossible de supprimer cet ami.");
    }
  }

  async function blockUser(userId, name) {
    if (!userId) return;
    if (!window.confirm("Bloquer " + (name || userId) + " ? Cette personne ne pourra plus vous contacter ni vous voir.")) return;
    try {
      await api("/blocks", { method: "POST", body: JSON.stringify({ userId }) });
      state.contacts = state.contacts.filter((entry) => entry.id !== userId);
      state.incomingRequests = state.incomingRequests.filter((entry) => entry.userId !== userId);
      state.outgoingRequests = state.outgoingRequests.filter((entry) => entry.userId !== userId);
      state.suggestions = state.suggestions.filter((entry) => entry.id !== userId);
      if (state.selectedId === userId) state.selectedId = null;
      persist();
      render();
      syncFriendRequests(false).catch(() => {});
    } catch (error) {
      console.error("Impossible de bloquer cet utilisateur.", error);
      if (error.status === 404 || error.status === 409 || error.status === 400) showToast(error.message);
      else handleServerFailure(error, "Impossible de bloquer cet utilisateur.");
    }
  }

  async function reportUser(userId, name) {
    const reason = window.prompt("Signaler " + (name || userId) + ". Motif (spam, harcèlement, autre) :", "");
    if (reason === null) return;
    const trimmed = reason.trim().slice(0, 500);
    if (!trimmed) { showToast("Indiquez un motif."); return; }
    try {
      await api("/reports", { method: "POST", body: JSON.stringify({ userId, reason: trimmed }) });
    } catch (error) {
      console.error("Impossible d'envoyer le signalement.", error);
      handleServerFailure(error, "Impossible d'envoyer le signalement.");
    }
  }
  async function respondToFriendRequest(request, decision, button) {
    button.disabled = true;
    try {
      await api("/friend-requests/" + encodeURIComponent(request.id) + "/" + decision, {
        method: "POST",
        body: "{}"
      });
      await syncFriendRequests(false);
      if (decision === "accept") {
        state.selectedId = request.userId;
        persist();
        render();
        await syncConversation(request.userId);
      }
    } catch (error) {
      console.error("Impossible de traiter la demande d’amitié.", error);
      handleServerFailure(error, "Impossible de traiter cette demande.");
    } finally {
      button.disabled = false;
    }
  }

  async function cancelSentFriendRequest(request, button) {
    button.disabled = true;
    try {
      await api("/friend-requests/" + encodeURIComponent(request.id), { method: "DELETE" });
      state.outgoingRequests = state.outgoingRequests.filter((entry) => entry.id !== request.id);
      persist();
      render();
    } catch (error) {
      console.error("Impossible d’annuler la demande d’amitié.", error);
      if (error.status === 404 || error.status === 409) {
        showToast(error.message);
        try {
          await syncFriendRequests(false);
        } catch (syncError) {
          handleServerFailure(syncError, "Impossible d’actualiser les demandes.");
        }
      } else {
        handleServerFailure(error, "Impossible d’annuler cette demande.");
      }
      if (button.isConnected) button.disabled = false;
    }
  }

  function setFeedback(message, kind, target) {
    const element = target || feedback;
    if (element === feedback && feedbackTimer) {
      clearTimeout(feedbackTimer);
      feedbackTimer = undefined;
    }
    element.textContent = message;
    element.classList.add("form-feedback");
    element.classList.toggle("success", kind === "success");
    element.classList.toggle("error", kind === "error");
    if (element === feedback && kind === "success" && message) {
      feedbackTimer = setTimeout(() => {
        if (feedback.classList.contains("success") && feedback.textContent === message) {
          setFeedback("Ajoutez une personne avec son identifiant.", "");
        }
      }, 4000);
    }
  }

  function scheduleBackgroundSync(delay = backgroundSyncDelay) {
    clearTimeout(backgroundSyncTimer);
    backgroundSyncTimer = null;
    if (!ready || document.hidden) return;
    backgroundSyncTimer = setTimeout(runBackgroundSync, delay);
  }

  async function runBackgroundSync() {
    backgroundSyncTimer = null;
    if (!ready || document.hidden || backgroundSyncInFlight) return;
    backgroundSyncInFlight = true;
    let syncError = null;
    try {
      try {
        await syncFriendRequests(true);
      } catch (error) {
        syncError = error;
      }
      const conversationId = state.selectedId;
      if (!syncError && conversationId) {
        try {
          await syncConversation(conversationId, true);
        } catch (error) {
          if (error.status === 403 || error.status === 404) {
            await handleConversationFailure(conversationId, error);
          } else {
            syncError = error;
          }
        }
      }

      if (syncError) {
        if (syncError.status === 401) {
          handleServerFailure(syncError, "Impossible de synchroniser vos conversations.");
        } else {
          backgroundSyncDelay = Math.min(backgroundSyncDelay * 2, MAX_BACKGROUND_BACKOFF_MS);
          if (!backgroundSyncFailureNotified) {
            backgroundSyncFailureNotified = true;
            handleServerFailure(syncError, "Impossible de synchroniser vos conversations.");
          } else {
            console.error("Synchronisation en arrière-plan interrompue.", syncError);
            setConnection("offline", "Serveur indisponible");
          }
        }
      } else {
        backgroundSyncDelay = syncIntervalMs();
        backgroundSyncFailureNotified = false;
      }
    } finally {
      backgroundSyncInFlight = false;
      if (ready && !document.hidden) scheduleBackgroundSync(backgroundSyncDelay);
    }
  }

  function suspendBackgroundWork() {
    clearTimeout(backgroundSyncTimer);
    backgroundSyncTimer = null;
    clearTimeout(typingStatusTimer);
    typingStatusTimer = null;
    if (typingTimer) stopTypingPing();
    disconnectRealtime();
  }

  function resumeForegroundWork() {
    if (!ready || document.hidden) return;
    unlockMessageSound();
    const now = Date.now();
    if (now - lastForegroundResumeAt < 800) return;
    lastForegroundResumeAt = now;
    renewPresence();
    backgroundSyncDelay = syncIntervalMs();
    backgroundSyncFailureNotified = false;
    scheduleBackgroundSync(0);
    scheduleTypingStatusPoll(0);
    connectRealtime();
    maybeRecoverPush();
  }

  function startBackgroundSync() {
    if (!pollingStarted) {
      pollingStarted = true;
      setInterval(() => {
        if (!document.hidden) renewPresence();
      }, PRESENCE_HEARTBEAT_MS);
    }
    backgroundSyncDelay = syncIntervalMs();
    backgroundSyncFailureNotified = false;
    scheduleBackgroundSync(backgroundSyncDelay);
    scheduleTypingStatusPoll(0);
  }

  async function completeSessionSetup(options = {}) {
    if (!options.skipFriendRequests) {
      await syncFriendRequests(false);
    }
    ready = true;
    persist();
    setConnection("online", connectionLabel());
    render();
    renewPresence();
    if (currentContact()) {
      syncConversation(state.selectedId).catch((error) => {
        handleConversationFailure(state.selectedId, error);
      });
    }
    startBackgroundSync();
    connectRealtime();
    initPush().catch((error) => {
      console.warn("Initialisation des notifications push impossible.", error);
    });
    updateInstallUi();
    consumePendingChat().catch((error) => {
      console.warn("Ouverture de la conversation depuis le lien impossible.", error);
    });
  }

  async function initialize() {
    updateSplash(26, "Connexion au serveur…");
    setConnection("connecting", "Connexion au serveur…");
    let needsOnboarding = false;
    let preloadedFriends = false;
    try {
      if (state.id && state.token) {
        try {
          const [account, friendRequests] = await Promise.all([
            api("/me"),
            api("/friend-requests")
          ]);
          if (account.id !== state.id) throw new Error("Le compte ne correspond pas à cette session.");
          state.name = account.name;
          state.bio = account.bio || null;
          state.avatar = account.avatar || null;
          state.hasPassword = account.hasPassword === true;
          state.hasRecoveryKey = account.hasRecoveryKey === true;
          state.activeDevice = account.activeDevice || null;
          state.sessionCreatedAt = account.sessionCreatedAt || null;
          state.lastBlockedAttempt = account.lastBlockedAttempt || null;
          setDndPreference(account.dnd === true);
          needsOnboarding = account.needsOnboarding === true;
          applyFriendRequests(friendRequests, false);
          preloadedFriends = true;
          updateSplash(72, "Session vérifiée…");
        } catch (error) {
          if (error.status !== 401) throw error;
          state = createEmptyState();
          localStorage.removeItem(STORAGE_KEY);
        }
      } else {
        state = createEmptyState();
      }

      if (!state.id) {
        await api("/health");
        setConnection("connecting", "Connectez-vous ou créez un compte…");
        updateSplash(64, "Serveur prêt…");
        await openAuthDialog(getRememberedAccountId() ? "login" : "register");
      } else if (needsOnboarding) {
        const savedName = getSavedOnboardingName(state.name);
        if (savedName && state.hasPassword) {
          const account = await api("/me", {
            method: "PATCH",
            body: JSON.stringify({ name: savedName })
          });
          state.name = account.name;
          needsOnboarding = account.needsOnboarding === true;
        }
        if (needsOnboarding) {
          await openAuthDialog("register", {
            legacyOnboarding: true,
            defaultName: savedName || ""
          });
        }
      }

      updateSplash(88, "Chargement de votre espace…");
      await completeSessionSetup({ skipFriendRequests: preloadedFriends });
    } catch (error) {
      console.error("Impossible de démarrer la session Chathouz.", error);
      setConnection("offline", "Serveur indisponible");
      updateSplash(100, "Serveur indisponible.");
      showToast("Impossible de joindre le serveur. Vérifiez votre connexion puis rechargez la page.");
    }
  }

  async function loadImageFile(file) {
    if (!file.type.startsWith("image/")) throw new Error("Choisissez un fichier image.");
    if (file.type === "image/gif" || file.type === "image/svg+xml") {
      throw new Error("Choisissez une photo JPEG, PNG ou WebP.");
    }
    const imageUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = imageUrl;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  }

  async function compressImage(file) {
    const image = await loadImageFile(file);
    const scale = Math.min(1, 1200 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Impossible de traiter cette photo.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.75);
  }

  async function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
      reader.readAsDataURL(file);
    });
  }

  function encodeVoiceNote(chunks, sourceSampleRate) {
    const inputLength = chunks.reduce((length, chunk) => length + chunk.length, 0);
    if (!inputLength) return null;
    const input = new Float32Array(inputLength);
    let inputOffset = 0;
    for (const chunk of chunks) {
      input.set(chunk, inputOffset);
      inputOffset += chunk.length;
    }

    const nativeRate = Math.round(Number(sourceSampleRate)) || 48000;
    const sampleRate = Math.min(48000, Math.max(8000, nativeRate));
    const ratio = nativeRate / sampleRate;
    const outputLength = ratio === 1 ? input.length : Math.floor(input.length / ratio);
    const output = new Int16Array(outputLength);
    for (let index = 0; index < output.length; index++) {
      let sample;
      if (ratio === 1) {
        sample = input[index];
      } else {
        const start = Math.floor(index * ratio);
        const end = Math.min(input.length, Math.max(start + 1, Math.floor((index + 1) * ratio)));
        let total = 0;
        for (let sampleIndex = start; sampleIndex < end; sampleIndex++) total += input[sampleIndex];
        sample = total / (end - start);
      }
      sample = Math.max(-1, Math.min(1, sample));
      output[index] = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
    }

    const dataSize = output.length * 2;
    const wave = new ArrayBuffer(44 + dataSize);
    const view = new DataView(wave);
    const writeText = (offset, text) => {
      for (let index = 0; index < text.length; index++) view.setUint8(offset + index, text.charCodeAt(index));
    };
    writeText(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, dataSize, true);
    new Uint8Array(wave, 44).set(new Uint8Array(output.buffer));
    return new Blob([wave], { type: "audio/wav" });
  }

  function pickVoiceMimeType() {
    if (typeof MediaRecorder === "undefined") return null;
    if (typeof MediaRecorder.isTypeSupported !== "function") return "";
    for (const type of VOICE_MIME_TYPES) {
      try {
        if (MediaRecorder.isTypeSupported(type)) return type;
      } catch {
        // Type refusé par le navigateur : on essaie le suivant.
      }
    }
    return null;
  }

  function startFallbackRecorder(session) {
    const processor = session.audioContext.createScriptProcessor(4096, 1, 1);
    processor.addEventListener("audioprocess", (event) => {
      if (!session.active) return;
      session.chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));
    });
    session.source.connect(processor);
    processor.connect(session.silentOutput);
    session.processor = processor;
  }

  function releaseVoiceSession(session) {
    if (!session) return;
    session.active = false;
    if (session.recorder && session.recorder.state !== "inactive") {
      try {
        session.recorder.stop();
      } catch {
        // Le recorder a déjà été arrêté par le navigateur.
      }
    }
    for (const node of [session.processor, session.source, session.analyser, session.silentOutput]) {
      if (!node) continue;
      try {
        node.disconnect();
      } catch {
        // Noeud déjà déconnecté.
      }
    }
    if (session.stream) {
      for (const track of session.stream.getTracks()) {
        track.onended = null;
        try {
          track.stop();
        } catch {
          // Piste déjà arrêtée.
        }
      }
    }
    if (session.audioContext && session.audioContext.state !== "closed") {
      session.audioContext.close().catch((error) => console.warn("Impossible de fermer l’enregistreur vocal.", error));
    }
  }

  function setVoiceIdleUi() {
    clearTimeout(recordingTimeout);
    recordingTimeout = null;
    voiceButton.classList.remove("recording", "preparing", "sending");
    voiceButton.setAttribute("aria-label", "Enregistrer une note vocale");
    voiceButton.setAttribute("title", "Enregistrer une note vocale");
    voiceButton.setAttribute("aria-pressed", "false");
    voiceButton.removeAttribute("aria-busy");
    recordingHint.textContent = "Entrée pour envoyer";
    hideRecordingUi();
  }

  function setVoicePreparingUi() {
    voiceButton.classList.remove("recording", "sending");
    voiceButton.classList.add("preparing");
    voiceButton.setAttribute("aria-label", "Préparation du microphone");
    voiceButton.setAttribute("title", "Préparation du microphone");
    voiceButton.setAttribute("aria-pressed", "false");
    voiceButton.setAttribute("aria-busy", "true");
    recordingHint.textContent = "Autorisez l’accès au microphone…";
    showRecordingUi("preparing");
  }

  function setVoiceRecordingUi() {
    voiceButton.classList.remove("preparing", "sending");
    voiceButton.classList.add("recording");
    voiceButton.setAttribute("aria-label", "Arrêter l’enregistrement");
    voiceButton.setAttribute("title", "Arrêter l’enregistrement");
    voiceButton.setAttribute("aria-pressed", "true");
    voiceButton.setAttribute("aria-busy", "false");
    recordingHint.textContent = "Touchez le micro pour terminer";
    showRecordingUi("recording");
  }

  function setVoiceSendingUi(message, label) {
    voiceButton.classList.remove("recording", "preparing");
    voiceButton.classList.add("sending");
    voiceButton.setAttribute("aria-label", label || "Envoi de la note vocale");
    voiceButton.setAttribute("title", label || "Envoi de la note vocale");
    voiceButton.setAttribute("aria-pressed", "false");
    voiceButton.setAttribute("aria-busy", "true");
    recordingHint.textContent = message;
    showRecordingUi("sending");
  }

  async function requestMicrophone(constraints) {
    const request = navigator.mediaDevices.getUserMedia(constraints);
    try {
      return await withTimeout(request, VOICE_START_TIMEOUT_MS, "L’accès au microphone ne répond pas.");
    } catch (error) {
      request
        .then((lateStream) => lateStream.getTracks().forEach((track) => track.stop()))
        .catch(() => {});
      throw error;
    }
  }

  function buildVoiceWaveform(session) {
    const waveform = [];
    if (!session.waveform.length) return waveform;
    const barCount = Math.min(40, session.waveform.length);
    for (let index = 0; index < barCount; index++) {
      const start = Math.floor(index * session.waveform.length / barCount);
      const end = Math.max(start + 1, Math.floor((index + 1) * session.waveform.length / barCount));
      let peak = 0;
      for (let point = start; point < end; point++) peak = Math.max(peak, session.waveform[point]);
      waveform.push(Math.max(0.08, Math.min(1, Math.round(peak * 100) / 100)));
    }
    return waveform;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("Impossible de préparer la note vocale."));
      });
      reader.addEventListener("error", () => reject(new Error("Impossible de préparer la note vocale.")));
      reader.readAsDataURL(blob);
    });
  }

  async function startRecording() {
    if (voiceState !== "idle") return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !AudioContextConstructor) {
      showToast("L’enregistrement vocal n’est pas disponible dans ce navigateur.");
      return;
    }
    const contact = currentContact();
    if (!contact || !ready) {
      showToast("Sélectionnez une conversation avant d’enregistrer une note vocale.");
      return;
    }

    const token = ++voiceStartToken;
    voiceCancelRequested = false;
    voiceState = "starting";
    setVoicePreparingUi();
    let stream = null;
    let audioContext = null;

    const releasePending = () => {
      if (stream) {
        for (const track of stream.getTracks()) {
          try {
            track.stop();
          } catch {
            // Piste déjà arrêtée.
          }
        }
        stream = null;
      }
      if (audioContext && audioContext.state !== "closed") {
        audioContext.close().catch(() => {});
      }
    };

    try {
      audioContext = new AudioContextConstructor();
      if (audioContext.state === "suspended") await audioContext.resume().catch(() => {});
      const constraints = { audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
      try {
        stream = await requestMicrophone(constraints);
      } catch (constraintError) {
        if (constraintError && (constraintError.name === "OverconstrainedError" || constraintError.name === "ConstraintNotSatisfiedError")) {
          stream = await requestMicrophone({ audio: true });
        } else {
          throw constraintError;
        }
      }

      if (token !== voiceStartToken || voiceCancelRequested) {
        releasePending();
        if (token === voiceStartToken) {
          voiceState = "idle";
          setVoiceIdleUi();
        }
        return;
      }

      if (audioContext.state === "suspended") await audioContext.resume().catch(() => {});
      if (token !== voiceStartToken || voiceCancelRequested) {
        releasePending();
        if (token === voiceStartToken) {
          voiceState = "idle";
          setVoiceIdleUi();
        }
        return;
      }

      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.65;
      const silentOutput = audioContext.createGain();
      silentOutput.gain.value = 0;
      source.connect(analyser);
      analyser.connect(silentOutput);
      silentOutput.connect(audioContext.destination);

      const session = {
        audioContext,
        stream,
        source,
        analyser,
        analyserBuffer: new Uint8Array(analyser.fftSize),
        silentOutput,
        processor: null,
        chunks: [],
        recorder: null,
        recorderData: [],
        recorderMimeType: "",
        recorderDone: null,
        active: true,
        startedAt: Date.now(),
        level: 0,
        lastWaveSampleAt: 0,
        waveform: [],
        contactId: contact.id,
        contactName: contact.name
      };

      const mimeType = pickVoiceMimeType();
      if (mimeType !== null) {
        try {
          const options = { audioBitsPerSecond: 48000 };
          if (mimeType) options.mimeType = mimeType;
          const recorder = new MediaRecorder(stream, options);
          session.recorder = recorder;
          session.recorderMimeType = recorder.mimeType || mimeType || "audio/webm";
          session.recorderDone = new Promise((resolve) => {
            recorder.addEventListener("stop", resolve, { once: true });
            recorder.addEventListener("error", resolve, { once: true });
          });
          recorder.addEventListener("dataavailable", (event) => {
            if (event.data && event.data.size) session.recorderData.push(event.data);
          });
          recorder.start(1000);
        } catch (recorderError) {
          console.warn("MediaRecorder indisponible, repli sur WAV.", recorderError);
          if (session.recorder) {
            try {
              session.recorder.stop();
            } catch {
              // Le recorder n’a pas démarré.
            }
          }
          session.recorder = null;
          session.recorderData = [];
          session.recorderDone = null;
          startFallbackRecorder(session);
        }
      } else {
        startFallbackRecorder(session);
      }

      for (const track of stream.getTracks()) {
        track.onended = () => {
          if (voiceState === "recording" && voiceRecording === session) stopRecording();
        };
      }

      voiceRecording = session;
      voiceState = "recording";
      setVoiceRecordingUi();
      recordingTimeout = setTimeout(() => {
        if (voiceState === "recording" && voiceRecording === session) stopRecording();
      }, VOICE_MAX_DURATION_MS);
    } catch (error) {
      releasePending();
      if (token !== voiceStartToken) return;
      voiceRecording = null;
      voiceState = "idle";
      setVoiceIdleUi();
      console.error("Impossible d’accéder au microphone.", error);
      const name = error && error.name ? error.name : "";
      let message = "Impossible de démarrer l’enregistrement vocal.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        message = "Autorisez l’accès au microphone pour enregistrer une note vocale.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        message = "Aucun micro détecté sur cet appareil.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        message = "Le micro est déjà utilisé par une autre application.";
      } else if (name === "SecurityError") {
        message = "L’accès au micro est bloqué par le navigateur (HTTPS requis).";
      } else if (error && error.message) {
        message = "Impossible de démarrer l’enregistrement vocal (" + error.message + ").";
      }
      showToast(message);
    }
  }

  async function stopRecording() {
    if (voiceState !== "recording" || !voiceRecording) return;
    const session = voiceRecording;
    voiceRecording = null;
    voiceState = "stopping";
    clearTimeout(recordingTimeout);
    recordingTimeout = null;
    clearInterval(recordingUiTimer);
    recordingUiTimer = null;
    const elapsedMs = Math.max(1, Date.now() - session.startedAt);
    setVoiceSendingUi("Finalisation de la note vocale…", "Finalisation de la note vocale");

    let blob = null;
    try {
      if (session.recorder) {
        try {
          if (session.recorder.state !== "inactive") session.recorder.stop();
          await withTimeout(session.recorderDone, VOICE_STOP_TIMEOUT_MS, "La note vocale n’a pas pu être finalisée.");
        } catch (error) {
          console.warn("Finalisation de la note vocale incomplète.", error);
        }
        if (session.recorderData.length) {
          const type = session.recorderMimeType || session.recorder.mimeType || "audio/webm";
          blob = new Blob(session.recorderData, { type });
        }
      } else {
        blob = encodeVoiceNote(session.chunks, session.audioContext.sampleRate);
      }
    } finally {
      releaseVoiceSession(session);
    }

    if (elapsedMs < VOICE_MIN_DURATION_MS || !blob || blob.size === 0) {
      voiceState = "idle";
      setVoiceIdleUi();
      showToast(elapsedMs < VOICE_MIN_DURATION_MS
        ? "Note vocale trop courte : enregistrez au moins une demi-seconde."
        : "Aucun son n’a été enregistré. Réessayez.");
      return;
    }

    voiceState = "sending";
    setVoiceSendingUi("Envoi de la note vocale…", "Envoi de la note vocale");
    const durationMs = Math.min(120000, Math.max(VOICE_MIN_DURATION_MS, Math.round(elapsedMs)));
    const waveform = buildVoiceWaveform(session);

    try {
      const dataUrl = await blobToDataUrl(blob);
      await addMessage("audio", dataUrl, { durationMs, waveform }, {
        contactId: session.contactId,
        timeoutMs: VOICE_UPLOAD_TIMEOUT_MS
      });
    } catch (error) {
      console.error("Impossible d’envoyer la note vocale.", error);
      if (error && (error.status === 403 || error.status === 404) && session.contactId) {
        await handleConversationFailure(session.contactId, error);
      } else {
        showToast(error && error.message ? error.message : "Impossible d’envoyer cette note vocale.");
      }
    } finally {
      voiceState = "idle";
      setVoiceIdleUi();
    }
  }

  document.getElementById("copyId").addEventListener("click", () => {
    copyText(state.id, "La copie n'est pas disponible. Votre code est " + state.id);
  });
  if (shareCodeButton) {
    shareCodeButton.addEventListener("click", async () => {
      if (!state.id) return;
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: "Chathouz",
            text: "Rejoins-moi sur Chathouz avec mon code : " + state.id
          });
          return;
        } catch (error) {
          if (error && error.name === "AbortError") return;
        }
      }
      copyText(state.id, "La copie n'est pas disponible. Votre code est " + state.id);
    });
  }

  if (openAddFriendDialogBtn) {
    openAddFriendDialogBtn.addEventListener("click", openAddFriendModal);
  }
  if (closeAddFriendDialogBtn && addFriendDialog) {
    closeAddFriendDialogBtn.addEventListener("click", () => addFriendDialog.close());
  }
  if (addFriendDialog) {
    addFriendDialog.addEventListener("click", (event) => {
      if (event.target === addFriendDialog) addFriendDialog.close();
    });
  }
  copyCreatedId.addEventListener("click", () => {
    copyText(createdAccountId.textContent, "Votre code est " + createdAccountId.textContent);
  });
  copyCreatedRecoveryKey.addEventListener("click", () => {
    copyText(createdRecoveryKey.textContent, "Clé : " + createdRecoveryKey.textContent);
  });
  copyAccountModalId.addEventListener("click", () => {
    copyText(accountModalId.textContent, "Votre code est " + accountModalId.textContent);
  });
  copyAccountNewRecoveryKey.addEventListener("click", () => {
    copyText(accountNewRecoveryKey.textContent, "Clé : " + accountNewRecoveryKey.textContent);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendFriendRequest(contactInput.value);
  });
  if (editProfileName && profileNameInput && profileNameRow && profileNameForm) {
    editProfileName.addEventListener("click", () => {
      profileNameInput.value = state.name || "";
      profileNameRow.hidden = true;
      profileNameForm.hidden = false;
      profileNameInput.focus();
      profileNameInput.select();
    });
    profileNameForm.addEventListener("submit", saveProfileName);
  }
  if (cancelProfileName) cancelProfileName.addEventListener("click", closeProfileNameEditor);
  tabRegister.addEventListener("click", () => {
    setAuthView("register");
    onboardingNameInput.focus();
  });
  tabLogin.addEventListener("click", () => {
    if (!loginIdInput.value) {
      const rememberedId = getRememberedAccountId();
      if (rememberedId) loginIdInput.value = rememberedId;
    }
    setAuthView("login");
    (loginIdInput.value ? loginPasswordInput : loginIdInput).focus();
  });
  openRecoverView.addEventListener("click", () => {
    recoverIdInput.value = loginIdInput.value;
    setAuthView("recover");
    (recoverIdInput.value ? recoverKeyInput : recoverIdInput).focus();
  });
  backToLoginView.addEventListener("click", () => {
    loginIdInput.value = recoverIdInput.value;
    setAuthView("login");
    loginIdInput.focus();
  });
  finishCreatedAccount.addEventListener("click", resolveAuthDialog);
  onboardingForm.addEventListener("submit", saveOnboardingForm);
  loginIdInput.addEventListener("input", syncLoginIntro);
  loginForm.addEventListener("submit", submitLoginForm);
  recoverForm.addEventListener("submit", submitRecoverForm);
  onboardingDialog.addEventListener("cancel", (event) => event.preventDefault());

  function closeChatMenu() {
    if (!chatMenu) return;
    chatMenu.hidden = true;
    if (chatMenuButton) chatMenuButton.setAttribute("aria-expanded", "false");
  }
  if (chatMenuButton) {
    chatMenuButton.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!chatMenu) return;
      const open = chatMenu.hidden;
      chatMenu.hidden = !open;
      chatMenuButton.setAttribute("aria-expanded", String(open));
    });
  }
  if (removeFriendButton) removeFriendButton.addEventListener("click", async () => { closeChatMenu(); const c=currentContact(); if(c) await removeFriend(c); });
  if (blockContactButton) blockContactButton.addEventListener("click", async () => { closeChatMenu(); const c=currentContact(); if(c) await blockUser(c.id, c.name); });
  if (reportContactButton) reportContactButton.addEventListener("click", async () => { closeChatMenu(); const c=currentContact(); if(c) await reportUser(c.id, c.name); });
  document.addEventListener("click", (event) => {
    if (!chatMenu || chatMenu.hidden) return;
    if (event.target.closest(".chat-menu-wrap")) return;
    closeChatMenu();
  });

  openAccountModal.addEventListener("click", openAccountDialogModal);
  profileOpenButton.addEventListener("click", openProfileDialogModal);
  closeProfileDialogBtn.addEventListener("click", () => profileDialog.close());
  profileDialog.addEventListener("cancel", () => {
    profileDialogRequestToken += 1;
  });
  profileDialog.addEventListener("close", () => {
    profileDialogRequestToken += 1;
  });
  profileDialog.addEventListener("click", (event) => {
    if (event.target === profileDialog) profileDialog.close();
  });
  profileForm.addEventListener("submit", saveProfileForm);
  profileBioInput.addEventListener("input", updateProfileBioCounter);
  profileDialogAvatar.addEventListener("click", () => profilePhotoInput.click());
  profileDialogPhotoButton.addEventListener("click", () => profilePhotoInput.click());
  chatProfileButton.addEventListener("click", () => {
    const contact = currentContact();
    if (contact) openContactProfile(contact.id);
  });
  viewContactProfileButton.addEventListener("click", () => {
    closeChatMenu();
    const contact = currentContact();
    if (contact) openContactProfile(contact.id);
  });
  closeContactProfileDialogBtn.addEventListener("click", () => contactProfileDialog.close());
  closeContactProfileButton.addEventListener("click", () => contactProfileDialog.close());
  contactProfileDialog.addEventListener("click", (event) => {
    if (event.target === contactProfileDialog) contactProfileDialog.close();
  });
  contactProfileDialog.addEventListener("close", () => {
    contactProfileRequestToken += 1;
    contactProfileContactId = null;
  });
  assistantButton.addEventListener("click", () => {
    openAssistantDialog({ task: "correct", origin: "composer" });
  });
  closeAssistantDialogBtn.addEventListener("click", closeAssistantDialog);
  assistantDialog.addEventListener("cancel", () => {
    assistantRequestToken += 1;
  });
  assistantDialog.addEventListener("close", () => {
    assistantRequestToken += 1;
  });
  assistantDialog.addEventListener("click", (event) => {
    if (event.target === assistantDialog) closeAssistantDialog();
  });
  for (const button of assistantTasks) {
    button.addEventListener("click", () => setAssistantTask(button.dataset.assistantTask));
  }
  assistantInput.addEventListener("input", () => {
    updateAssistantCount();
    clearAssistantResult();
    setAssistantFeedback("");
  });
  assistantLanguage.addEventListener("change", () => {
    clearAssistantResult();
    setAssistantFeedback("");
  });
  assistantRun.addEventListener("click", runAssistant);
  assistantCopy.addEventListener("click", () => {
    if (!assistantLastResult) return;
    copyText(assistantLastResult, "Copie impossible. Le résultat reste affiché.");
  });
  assistantUse.addEventListener("click", useAssistantResult);
  openContactConversationButton.addEventListener("click", () => {
    const contactId = contactProfileContactId;
    if (!contactId) return;
    contactProfileDialog.close();
    selectContact(contactId).catch((error) => {
      handleConversationFailure(contactId, error);
    });
  });
  suggestionsSeeAll.addEventListener("click", () => {
    const expanded = suggestionList.classList.toggle("show-all");
    suggestionsSeeAll.textContent = expanded ? "Voir moins" : "Voir tout ›";
    suggestionsSeeAll.setAttribute("aria-expanded", String(expanded));
  });
  friendsChevron.addEventListener("click", () => {
    const collapsed = !contactList.hidden;
    contactList.hidden = collapsed;
    friendsChevron.setAttribute("aria-expanded", String(!collapsed));
    friendsChevron.setAttribute("aria-label", collapsed ? "Déplier la liste des amis" : "Replier la liste des amis");
  });
  enableNotificationsButton.addEventListener("click", togglePushNotifications);
  dndToggleButton.addEventListener("click", toggleDnd);
  if (installAppButton) installAppButton.addEventListener("click", promptInstall);
  closeAccountDialog.addEventListener("click", () => accountDialog.close());
  accountDialog.addEventListener("click", (event) => {
    if (event.target === accountDialog) accountDialog.close();
  });
  cancelRemoveFriend.addEventListener("click", () => removeFriendDialog.close());
  confirmRemoveFriendButton.addEventListener("click", performFriendRemoval);
  removeFriendDialog.addEventListener("click", (event) => {
    if (event.target === removeFriendDialog) removeFriendDialog.close();
  });
  removeFriendDialog.addEventListener("close", () => { pendingFriendRemoval = null; });
  accountPasswordForm.addEventListener("submit", saveAccountPassword);
  regenerateRecoveryForm.addEventListener("submit", submitRegenerateRecovery);
  logoutAccountButton.addEventListener("click", performLogout);
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    if (!event.newValue) {
      if (state.id) handleExpiredSession("Vous avez été déconnecté depuis un autre onglet.");
      return;
    }
    try {
      const updated = JSON.parse(event.newValue);
      if (!updated || updated.token !== state.token || updated.id !== state.id) {
        window.location.reload();
      }
    } catch {
      // Ignore malformed storage updates
    }
  });
  [loginIdInput, recoverIdInput, recoverKeyInput].forEach((input) => {
    input.addEventListener("input", () => {
      const start = input.selectionStart;
      input.value = input.value.toUpperCase();
      input.setSelectionRange(start, start);
    });
  });
  profilePhotoInput.addEventListener("change", saveProfilePhoto);

  function getAvatarPointerPos(event) {
    const rect = avatarCropCanvas.getBoundingClientRect();
    const scaleX = avatarCropCanvas.width / rect.width;
    const scaleY = avatarCropCanvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  avatarCropCanvas.addEventListener("pointerdown", (event) => {
    if (!avatarEditor) return;
    const pos = getAvatarPointerPos(event);
    avatarEditor.dragging = true;
    avatarEditor.pointerId = event.pointerId;
    avatarEditor.startX = pos.x;
    avatarEditor.startY = pos.y;
    avatarEditor.originX = avatarEditor.offsetX;
    avatarEditor.originY = avatarEditor.offsetY;
    avatarCropCanvas.classList.add("dragging");
    avatarCropCanvas.setPointerCapture(event.pointerId);
  });
  avatarCropCanvas.addEventListener("pointermove", (event) => {
    if (!avatarEditor || !avatarEditor.dragging || avatarEditor.pointerId !== event.pointerId) return;
    const pos = getAvatarPointerPos(event);
    avatarEditor.offsetX = avatarEditor.originX + (pos.x - avatarEditor.startX);
    avatarEditor.offsetY = avatarEditor.originY + (pos.y - avatarEditor.startY);
    drawAvatarCrop();
  });
  function endAvatarDrag(event) {
    if (!avatarEditor || avatarEditor.pointerId !== event.pointerId) return;
    avatarEditor.dragging = false;
    avatarEditor.pointerId = null;
    avatarCropCanvas.classList.remove("dragging");
  }
  avatarCropCanvas.addEventListener("pointerup", endAvatarDrag);
  avatarCropCanvas.addEventListener("pointercancel", endAvatarDrag);

  avatarZoom.addEventListener("input", () => {
    if (!avatarEditor) return;
    const previousZoom = avatarEditor.zoom;
    const nextZoom = Number(avatarZoom.value) / 100;
    const size = avatarCropCanvas.width;
    const baseScale = Math.max(size / avatarEditor.image.naturalWidth, size / avatarEditor.image.naturalHeight);
    const prevScale = baseScale * previousZoom;
    const nextScale = baseScale * nextZoom;
    const drawWPrev = avatarEditor.image.naturalWidth * prevScale;
    const drawHPrev = avatarEditor.image.naturalHeight * prevScale;
    const drawWNext = avatarEditor.image.naturalWidth * nextScale;
    const drawHNext = avatarEditor.image.naturalHeight * nextScale;
    // keep center stable while zooming
    const centerX = (size / 2 - avatarEditor.offsetX) / drawWPrev;
    const centerY = (size / 2 - avatarEditor.offsetY) / drawHPrev;
    avatarEditor.zoom = nextZoom;
    avatarEditor.offsetX = size / 2 - centerX * drawWNext;
    avatarEditor.offsetY = size / 2 - centerY * drawHNext;
    drawAvatarCrop();
  });

  saveAvatarCrop.addEventListener("click", confirmAvatarCrop);
  cancelAvatarCrop.addEventListener("click", closeAvatarEditor);
  closeAvatarDialogBtn.addEventListener("click", closeAvatarEditor);
  avatarDialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeAvatarEditor();
  });
  avatarDialog.addEventListener("click", (event) => {
    if (event.target === avatarDialog) closeAvatarEditor();
  });
  if (profileNameInput) {
    profileNameInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeProfileNameEditor();
    });
  }
  contactInput.addEventListener("input", () => {
    const start = contactInput.selectionStart;
    contactInput.value = contactInput.value.toUpperCase();
    contactInput.setSelectionRange(start, start);
    setFeedback("Ajoutez une personne avec son identifiant.", "");
  });
  if (homeContactId) {
    homeContactId.addEventListener("input", () => {
      const start = homeContactId.selectionStart;
      homeContactId.value = homeContactId.value.toUpperCase();
      homeContactId.setSelectionRange(start, start);
      setFeedback("", "", homeFriendFeedback);
    });
  }
  if (homeAddForm) {
    homeAddForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submit = homeAddForm.querySelector("button[type='submit']");
      submit.disabled = true;
      let sent = false;
      try {
        sent = await sendFriendRequest(homeContactId.value, homeFriendFeedback);
      } finally {
        submit.disabled = false;
      }
      if (sent) homeContactId.value = "";
    });
  }
  if (homePrimaryButton) {
    homePrimaryButton.addEventListener("click", () => {
      if (!ready || !connectionAvailable) return;
      const target = recentContacts(1)[0];
      if (target) selectContact(target.id).catch((error) => handleConversationFailure(target.id, error));
      else homeContactId.focus();
    });
  }
  if (homeAddShortcut) {
    homeAddShortcut.addEventListener("click", () => homeContactId.focus());
  }
  if (homeCopyCode) {
    homeCopyCode.addEventListener("click", () => {
      copyText(state.id, "La copie n'est pas disponible. Votre code est " + state.id);
    });
  }
  document.getElementById("backButton").addEventListener("click", () => {
    closeReactionPicker(false);
    editingMessageId = null;
    state.selectedId = null;
    persist();
    render();
    contactList.querySelector(".contact-item")?.focus();
  });
  composer.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;
    const contact = currentContact();
    if (!contact || !ready) {
      showToast("Aucune conversation sélectionnée.");
      return;
    }
    messageInput.value = "";
    messageInput.style.height = "33px";
    if (!isMobileViewport()) messageInput.focus();
    try {
      await addMessage("text", text, undefined, { replyTo: pendingReplyTo });
      clearReplyTo();
    } catch (error) {
      showToast(error.message || "Impossible d'envoyer ce message.");
      console.error("Échec envoi message:", error);
    }
  });
  messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      composer.requestSubmit();
    }
  });
  messageInput.addEventListener("input", () => {
    messageInput.style.height = "33px";
    messageInput.style.height = Math.min(messageInput.scrollHeight, 110) + "px";
  });
  attachButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = attachMenu.hidden;
    attachMenu.hidden = !open;
    attachButton.setAttribute("aria-expanded", String(!open));
    if (!open) {
      emojiPicker.hidden = true;
    }
  });

  attachPhoto.addEventListener("click", () => {
    attachMenu.hidden = true;
    attachButton.setAttribute("aria-expanded", "false");
    photoInput.click();
  });

  attachFile.addEventListener("click", () => {
    attachMenu.hidden = true;
    attachButton.setAttribute("aria-expanded", "false");
    fileInput.click();
  });

  attachLocation.addEventListener("click", async () => {
    attachMenu.hidden = true;
    attachButton.setAttribute("aria-expanded", "false");
    if (!navigator.geolocation) {
      showToast("Géolocalisation non supportée par ce navigateur.");
      return;
    }
    try {
      showToast("Récupération de votre position…");
      const pos = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
      });
      const { latitude, longitude, accuracy } = pos.coords;
      const contact = currentContact();
      if (!contact) return;
      const payload = {
        to: contact.id,
        type: "location",
        content: JSON.stringify({ latitude, longitude, accuracy, tracking: false }),
        clientId: "temp-" + Date.now()
      };
      const result = await api("/messages", { method: "POST", body: JSON.stringify(payload) });
      upsertSavedMessage(contact, result.message, { tempId: payload.clientId });
      contact.messages.sort((left, right) => left.createdAt.localeCompare(right.createdAt));
      persist();
      if (state.selectedId === contact.id) {
        appendOrUpdateSingleMessage(contact, result.message, true);
      }
      updateContactRow(contact);
      showToast("Position envoyée.");
    } catch (error) {
      showToast("Impossible d'envoyer votre position.");
      console.error(error);
    }
  });

  /* --- Carte et suivi de position --- */
  function initMiniMap(elementId, lat, lng) {
    const el = document.getElementById(elementId);
    if (!el || locationMap) return;
    try {
      locationMap = L.map(elementId, { zoomControl: false, attributionControl: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false }).setView([lat, lng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        detectRetina: true
      }).addTo(locationMap);
      L.marker([lat, lng]).addTo(locationMap);
      locationMap.invalidateSize();
    } catch (error) {
      console.warn("Mini carte impossible.", error);
    }
  }

  function openLocationTracking(message) {
    const dialog = document.getElementById("locationDialog");
    const statusEl = document.getElementById("locationStatus");
    const mapEl = document.getElementById("locationMap");
    const stopBtn = document.getElementById("locationStopTracking");
    const closeBtn = document.getElementById("locationCloseBtn");

    if (!dialog || !mapEl) return;

    locationTrackedUserId = message.from;
    statusEl.textContent = "Suivi de " + (message.from === state.id ? "votre position" : "la position du contact");
    dialog.showModal();

    if (locationMap) {
      locationMap.remove();
      locationMap = null;
    }
    locationMarker = null;
    locationCircle = null;
    locationTrackedMarker = null;
    locationTrackedCircle = null;

    try {
      locationMap = L.map("locationMap", { zoomControl: true, attributionControl: false }).setView([message.latitude, message.longitude], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        detectRetina: true
      }).addTo(locationMap);
      locationMarker = L.marker([message.latitude, message.longitude], { title: "Position" }).addTo(locationMap);
      if (message.locationAccuracy) {
        locationCircle = L.circle([message.latitude, message.longitude], { radius: message.locationAccuracy, color: "#3498db", fillColor: "#3498db", fillOpacity: 0.2 }).addTo(locationMap);
      }
      locationMap.invalidateSize();
    } catch (error) {
      console.warn("Carte de suivi impossible.", error);
      statusEl.textContent = "Carte indisponible.";
    }

    // Démarrer le suivi temps réel si c'est votre propre position
    if (message.from === state.id && !locationTrackingActive) {
      startLocationTracking();
      stopBtn.hidden = false;
    } else {
      stopBtn.hidden = true;
    }

    closeBtn.onclick = () => {
      stopLocationTracking();
      dialog.close();
    };
    document.getElementById("locationDialogClose").onclick = () => {
      stopLocationTracking();
      dialog.close();
    };
    dialog.onclick = (event) => {
      if (event.target === dialog) {
        stopLocationTracking();
        dialog.close();
      }
    };
  }

  function startLocationTracking() {
    if (locationTrackingActive) return;
    locationTrackingActive = true;
    locationWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (locationMap && locationMarker) {
          locationMarker.setLatLng([latitude, longitude]);
          locationMap.setView([latitude, longitude], 16, { animate: true, duration: 1 });
          if (locationCircle) {
            locationMap.removeLayer(locationCircle);
          }
          locationCircle = L.circle([latitude, longitude], { radius: accuracy, color: "#3498db", fillColor: "#3498db", fillOpacity: 0.2 }).addTo(locationMap);
        }
        // Envoyer la position mise à jour via WebSocket
        const contact = currentContact();
        if (contact) {
          api("/messages", {
            method: "POST",
            body: JSON.stringify({
              to: contact.id,
              type: "location",
              content: JSON.stringify({ latitude, longitude, accuracy, tracking: true }),
              clientId: "temp-track-" + Date.now()
            })
          }).catch(() => {});
        }
      },
      (error) => {
        console.warn("Suivi position impossible.", error);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
    locationTrackingInterval = setInterval(() => {
      // Heartbeat pour maintenir le suivi actif
    }, 30000);
  }

  function stopLocationTracking() {
    if (locationWatchId) {
      navigator.geolocation.clearWatch(locationWatchId);
      locationWatchId = null;
    }
    if (locationTrackingInterval) {
      clearInterval(locationTrackingInterval);
      locationTrackingInterval = null;
    }
    locationTrackingActive = false;
  }

  /* --- Réception de position en temps réel via WebSocket --- */
  function handleLocationUpdate(message) {
    if (!message || message.type !== "location" || !message.latitude || !message.longitude) return;
    if (message.from !== locationTrackedUserId && !locationTrackingActive) return;

    if (locationMap && locationTrackedMarker) {
      locationTrackedMarker.setLatLng([message.latitude, message.longitude]);
      locationMap.setView([message.latitude, message.longitude], 16, { animate: true, duration: 1 });
      if (locationTrackedCircle) {
        locationMap.removeLayer(locationTrackedCircle);
      }
      if (message.locationAccuracy) {
        locationTrackedCircle = L.circle([message.latitude, message.longitude], { radius: message.locationAccuracy, color: "#e74c3c", fillColor: "#e74c3c", fillOpacity: 0.2 }).addTo(locationMap);
      }
      locationMap.invalidateSize();
    }
  }


  document.addEventListener("click", (event) => {
    if (!attachButton.contains(event.target) && !attachMenu.contains(event.target)) {
      attachMenu.hidden = true;
      attachButton.setAttribute("aria-expanded", "false");
    }
  });

  photoInput.addEventListener("change", async () => {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    let image;
    try {
      image = await compressImage(file);
    } catch (error) {
      showToast(error.message || "Impossible de préparer cette photo.");
      photoInput.value = "";
      return;
    }
    try {
      await addMessage("image", image);
    } catch (error) {
      const contact = currentContact();
      if (contact) handleConversationFailure(contact.id, error);
      else handleServerFailure(error, "Impossible d'ajouter cette photo.");
    } finally {
      photoInput.value = "";
    }
  });
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (file.size > MAX_ATTACHMENT_BYTES) {
      showToast("Le fichier ne doit pas dépasser 7 Mo.");
      fileInput.value = "";
      return;
    }
    let dataUrl;
    try {
      dataUrl = await fileToDataUrl(file);
    } catch (error) {
      showToast("Impossible de préparer ce fichier.");
      fileInput.value = "";
      return;
    }
    const mimeType = file.type || "application/octet-stream";
    const subtype = mimeType.split("/")[1] || "bin";
    try {
      await addMessage("file", dataUrl, undefined, { fileName: file.name, mimeType });
    } catch (error) {
      const contact = currentContact();
      if (contact) handleConversationFailure(contact.id, error);
      else handleServerFailure(error, "Impossible d'envoyer ce fichier.");
    } finally {
      fileInput.value = "";
    }
  });
  function buildEmojiPicker() {
    emojiPicker.replaceChildren();
    emojiPicker.classList.add("emoji-picker-panel");

    const searchWrap = document.createElement("div");
    searchWrap.className = "emoji-search-wrap";
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "emoji-search";
    searchInput.placeholder = "Rechercher un emoji";
    searchInput.setAttribute("aria-label", "Rechercher un emoji");
    searchWrap.append(searchInput);

    const tabs = document.createElement("div");
    tabs.className = "emoji-tabs";
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Catégories d’emojis");

    const panelsWrap = document.createElement("div");
    panelsWrap.className = "emoji-panels";

    function insertEmoji(emoji) {
      const start = messageInput.selectionStart;
      const end = messageInput.selectionEnd;
      messageInput.setRangeText(emoji, start, end, "end");
      messageInput.focus();
      emojiPicker.hidden = true;
      messageInput.dispatchEvent(new Event("input"));
    }

    function makeGrid(items) {
      const grid = document.createElement("div");
      grid.className = "emoji-grid";
      for (const emoji of items) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "emoji-choice";
        button.dataset.emoji = emoji;
        button.textContent = emoji;
        button.setAttribute("aria-label", emoji);
        grid.append(button);
      }
      grid.addEventListener("click", (event) => {
        const button = event.target.closest(".emoji-choice");
        if (button && button.dataset.emoji) {
          insertEmoji(button.dataset.emoji);
        }
      });
      return grid;
    }

    const searchPanel = document.createElement("div");
    searchPanel.className = "emoji-panel emoji-search-results";
    searchPanel.hidden = true;
    panelsWrap.append(searchPanel);

    EMOJI_GROUPS.forEach((group, index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "emoji-tab" + (index === 0 ? " active" : "");
      tab.dataset.group = group.id;
      tab.textContent = group.icon;
      tab.title = group.name;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", index === 0 ? "true" : "false");
      tab.setAttribute("aria-label", group.name);
      tabs.append(tab);

      const panel = document.createElement("div");
      panel.className = "emoji-panel";
      panel.dataset.group = group.id;
      panel.hidden = index !== 0;
      panel.setAttribute("role", "tabpanel");
      panel.append(makeGrid(group.items));
      panelsWrap.append(panel);
    });

    function showGroup(groupId) {
      searchPanel.hidden = true;
      tabs.hidden = false;
      tabs.querySelectorAll(".emoji-tab").forEach((btn) => {
        const active = btn.dataset.group === groupId;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
      panelsWrap.querySelectorAll(".emoji-panel[data-group]").forEach((panel) => {
        panel.hidden = panel.dataset.group !== groupId;
      });
      const activePanel = panelsWrap.querySelector('.emoji-panel[data-group="' + groupId + '"]');
      if (activePanel) activePanel.scrollTop = 0;
    }

    tabs.addEventListener("click", (event) => {
      const tab = event.target.closest(".emoji-tab");
      if (!tab) return;
      searchInput.value = "";
      showGroup(tab.dataset.group);
    });

    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim();
      if (!query) {
        const activeTab = tabs.querySelector(".emoji-tab.active");
        showGroup(activeTab ? activeTab.dataset.group : EMOJI_GROUPS[0].id);
        return;
      }
      tabs.hidden = true;
      panelsWrap.querySelectorAll(".emoji-panel[data-group]").forEach((panel) => { panel.hidden = true; });
      searchPanel.hidden = false;
      searchPanel.replaceChildren();
      const results = searchEmojiChoices(query, 200);
      if (!results.length) {
        const empty = document.createElement("p");
        empty.className = "emoji-empty";
        empty.textContent = "Aucun emoji trouvé.";
        searchPanel.append(empty);
      } else {
        searchPanel.append(makeGrid(results));
      }
      searchPanel.scrollTop = 0;
    });

    emojiPicker.append(searchWrap, tabs, panelsWrap);

    // Reset search when reopening
    emojiPicker._resetEmojiSearch = () => {
      searchInput.value = "";
      const activeTab = tabs.querySelector(".emoji-tab.active");
      showGroup(activeTab ? activeTab.dataset.group : EMOJI_GROUPS[0].id);
    };
  }

  messageInput.addEventListener("input", () => {
    if (messageInput.value.trim()) scheduleTypingPing(); else stopTypingPing();
  });
  messageInput.addEventListener("blur", () => { stopTypingPing(); });

  let emojiPickerBuilt = false;
  function ensureEmojiPicker() {
    if (emojiPickerBuilt) return;
    emojiPickerBuilt = true;
    buildEmojiPicker();
  }

  const emojiButton = document.getElementById("emojiButton");
  emojiButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    ensureEmojiPicker();
    emojiPicker.hidden = !emojiPicker.hidden;
    if (!emojiPicker.hidden && typeof emojiPicker._resetEmojiSearch === "function") {
      emojiPicker._resetEmojiSearch();
    }
  });
  document.addEventListener("click", (event) => {
    if (!emojiPicker.hidden && !emojiPicker.contains(event.target) && !emojiButton.contains(event.target)) {
      emojiPicker.hidden = true;
    }
  });
  document.addEventListener("contextmenu", (event) => event.preventDefault());
  messageArea.addEventListener("selectstart", (event) => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;
    if (event.target.closest("input, textarea")) return;
    event.preventDefault();
  });
  voiceButton.addEventListener("click", () => {
    if (voiceState === "starting") {
      voiceCancelRequested = true;
      return;
    }
    if (voiceState === "recording") {
      stopRecording();
      return;
    }
    if (voiceState === "stopping") return;
    if (voiceState === "sending") return;
    startRecording();
  });
  voiceCancelButton.addEventListener("click", () => {
    discardVoiceRecording();
  });
  document.addEventListener("pointerdown", unlockMessageSound);
  document.addEventListener("keydown", unlockMessageSound);

  render();
  window.addEventListener("focus", resumeForegroundWork);
  window.addEventListener("online", resumeForegroundWork);
  window.addEventListener("offline", () => setConnection("offline", "Connexion perdue"));
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    updateInstallUi();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    updateInstallUi();
  });
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", handleServiceWorkerMessage);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadServiceWorkerController || serviceWorkerReloading) return;
      serviceWorkerReloading = true;
      window.location.reload();
    });
  }
  window.addEventListener("pagehide", () => {
    discardVoiceRecording();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (voiceState === "recording") stopRecording();
      else if (voiceState === "starting") voiceCancelRequested = true;
      suspendBackgroundWork();
    } else {
      resumeForegroundWork();
    }
  });

  async function bootstrap() {
    updateSplash(16, "Initialisation de Chathouz…");
    updateInstallUi();
    if ("serviceWorker" in navigator && window.isSecureContext) {
      registerServiceWorker().catch(() => {});
    }
    try {
      await initialize();
    } finally {
      await hideSplash();
    }
  }

  bootstrap();
})();
