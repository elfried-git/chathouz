(function () {
  "use strict";

  const STORAGE_KEY = "chathouz-state-v1";
  const COLORS = ["#8062dc", "#de7c89", "#4ea8a0", "#d6964e", "#6189d6", "#b96fb4", "#64a77c"];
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
  const shell = document.querySelector(".app-shell");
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
  const logoutQuickButton = document.getElementById("logoutQuickButton");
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
  const logoutAccountButton = document.getElementById("logoutAccountButton");
  const welcome = document.getElementById("welcomeScreen");
  const conversation = document.getElementById("conversation");
  const chatAvatar = document.getElementById("chatAvatar");
  const chatName = document.getElementById("chatName");
  const chatId = document.getElementById("chatId");
  const chatPresence = document.getElementById("chatPresence");
  const messageArea = document.getElementById("messageArea");
  const composer = document.getElementById("composer");
  const messageInput = document.getElementById("messageInput");
  const photoInput = document.getElementById("photoInput");
  const emojiPicker = document.getElementById("emojiPicker");
  const voiceButton = document.getElementById("voiceButton");
  const recordingHint = document.getElementById("recordingHint");
  const connectionStatus = document.getElementById("connectionStatus");
  const toast = document.getElementById("toast");
  let toastTimer;
  let voiceRecording = null;
  let recordingTimeout = null;
  let recordingUiTimer = null;
  const recordingStatus = document.getElementById("recordingStatus");
  const recordingTime = document.getElementById("recordingTime");
  const recordingMeterFill = document.getElementById("recordingMeterFill");
  let messageAudioContext = null;

  function formatRecordingTime(ms) {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return minutes + ":" + seconds;
  }

  function updateRecordingUi() {
    if (!voiceRecording || !recordingStatus || !recordingTime || !recordingMeterFill) return;
    const elapsed = Math.min(20000, Date.now() - voiceRecording.startedAt);
    recordingTime.textContent = formatRecordingTime(elapsed) + " / 0:20";
    const level = Math.min(100, Math.max(6, Math.round((voiceRecording.level || 0) * 220)));
    recordingMeterFill.style.width = level + "%";
  }

  function showRecordingUi() {
    if (!recordingStatus || !recordingTime || !recordingMeterFill) return;
    recordingStatus.hidden = false;
    recordingMeterFill.style.width = "6%";
    updateRecordingUi();
    clearInterval(recordingUiTimer);
    recordingUiTimer = setInterval(updateRecordingUi, 120);
  }

  function hideRecordingUi() {
    clearInterval(recordingUiTimer);
    recordingUiTimer = null;
    if (recordingStatus) recordingStatus.hidden = true;
    if (recordingMeterFill) recordingMeterFill.style.width = "0%";
    if (recordingTime) recordingTime.textContent = "0:00 / 0:20";
  }
  let messageExpiryTimer = null;
  let editingMessageId = null;
  let onboardingResolve = null;
  let ready = false;
  let connectionAvailable = false;
  let pollingStarted = false;
  let handlingSessionExpiration = false;
  let replyToMessageId = null;
  let typingTimer = null;
  let typingPingInFlight = false;
  const QUICK_REACTIONS = ["??","??","??","??","??","??"];

  function createEmptyState() {
    return {
      id: null,
      token: null,
      name: "Mon espace",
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
      selectedId: null
    };
  }

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.id === "string" && typeof saved.token === "string" && Array.isArray(saved.contacts)) {
        return {
          id: saved.id,
          token: saved.token,
          name: typeof saved.name === "string" ? saved.name : "Mon espace",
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
          selectedId: typeof saved.selectedId === "string" ? saved.selectedId : null
        };
      }
    } catch (error) {
      console.warn("Impossible de lire les conversations enregistrées.", error);
    }
    return createEmptyState();
  }

  let state = loadState();

  function persist() {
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
    const requestOptions = options || {};
    const headers = new Headers(requestOptions.headers || {});
    if (state.id && state.token) {
      headers.set("X-User-Id", state.id);
      headers.set("Authorization", "Bearer " + state.token);
    }
    if (requestOptions.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const response = await fetch("/api" + endpoint, { ...requestOptions, headers });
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
  }

  function unlockMessageSound() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    if (!messageAudioContext) messageAudioContext = new AudioContextConstructor();
    if (messageAudioContext.state === "suspended") {
      messageAudioContext.resume().catch((error) => {
        console.warn("Impossible d’activer le son des messages.", error);
      });
    }
  }

  function playMessageSound() {
    if (!messageAudioContext || messageAudioContext.state !== "running") return;
    const oscillator = messageAudioContext.createOscillator();
    const gain = messageAudioContext.createGain();
    const startTime = messageAudioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(880, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.9, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);
    oscillator.connect(gain);
    gain.connect(messageAudioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.18);
  }

  function setConnection(status, message) {
    connectionAvailable = status === "online";
    connectionStatus.textContent = message;
    const indicator = document.querySelector(".status-dot");
    indicator.classList.toggle("offline", status === "offline");
    indicator.classList.toggle("connecting", status === "connecting");
    contactInput.disabled = !ready || !connectionAvailable;
    form.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    editProfileName.disabled = !ready || !connectionAvailable;
    profileNameInput.disabled = !ready || !connectionAvailable;
    profileNameForm.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    myAvatar.disabled = !ready || !connectionAvailable;
    profilePhotoInput.disabled = !ready || !connectionAvailable;
    openAccountModal.disabled = !ready || !connectionAvailable;
    logoutQuickButton.disabled = !ready || !connectionAvailable;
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

  function formatTime(timestamp) {
    return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(timestamp));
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
    return new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  function messagePreviewText(message) {
    if (!message) return "";
    if (message.deletedAt || message.type === "deleted") return "Message supprim?";
    if (message.type === "image") return "Photo";
    if (message.type === "audio") return "Note vocale";
    return String(message.content || "").replace(/\s+/g, " ").trim().slice(0, 80);
  }

  function setReplyTo(messageId) {
    replyToMessageId = messageId;
    const contact = currentContact();
    const message = contact && contact.messages.find((entry) => entry.id === messageId);
    const preview = document.getElementById("replyPreview");
    const nameEl = document.getElementById("replyPreviewName");
    const textEl = document.getElementById("replyPreviewText");
    if (!message || !contact) {
      replyToMessageId = null;
      preview.hidden = true;
      return;
    }
    nameEl.textContent = message.from === state.id ? "vous" : contact.name;
    textEl.textContent = messagePreviewText(message);
    preview.hidden = false;
  }

  function clearReplyTo() {
    replyToMessageId = null;
    const preview = document.getElementById("replyPreview");
    if (preview) preview.hidden = true;
  }

  async function toggleReaction(messageId, emoji) {
    const contact = currentContact();
    if (!contact) return;
    try {
      const result = await api("/messages/" + encodeURIComponent(messageId) + "/reactions", {
        method: "POST",
        body: JSON.stringify({ emoji })
      });
      const index = contact.messages.findIndex((message) => message.id === messageId);
      if (index >= 0) contact.messages[index] = result.message;
      persist();
      renderMessages(contact);
      renderContacts();
    } catch (error) {
      handleServerFailure(error, "Impossible d'ajouter la r?action.");
    }
  }

  function sendTypingState(isTyping) {
    const contact = currentContact();
    if (!contact || !ready) return Promise.resolve();
    return api("/typing", {
      method: "POST",
      body: JSON.stringify({ to: contact.id, typing: Boolean(isTyping) })
    }).catch((error) => {
      if (error.status !== 401 && error.status !== 403 && error.status !== 404) {
        console.warn("Impossible d'envoyer l'?tat de saisie.", error);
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
      const result = await api("/typing?with=" + encodeURIComponent(contact.id));
      if (state.selectedId !== contact.id) return;
      contact.isTyping = result.typing === true;
      if (contact.isTyping) {
        chatPresence.textContent = "En train d'?crire...";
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

  function canManageMessage(message) {
    const createdAt = Date.parse(message.createdAt);
    const age = Date.now() - createdAt;
    return message.from === state.id &&
      Number.isFinite(createdAt) &&
      age >= 0 &&
      age <= MESSAGE_ACTION_WINDOW_MS;
  }

  function getEmojiOnlyInfo(content) {
    if (typeof content !== "string") return null;
    const trimmed = content.trim();
    if (!trimmed) return null;
    let segments;
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      segments = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(trimmed), function (s) { return s.segment; });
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
    const message = contact.messages[contact.messages.length - 1];
    if (!message) return "Conversation privée";
    if (message.type === "image") return "📷 Photo";
    if (message.type === "audio") return "🎙️ Note vocale";
    return "Message privé";
  }

  function createFriendRequest(id) {
    return api("/friend-requests", {
      method: "POST",
      body: JSON.stringify({ to: id })
    });
  }

  function renderContacts() {
    contactList.replaceChildren();
    contactCount.textContent = String(state.contacts.length);
    if (!state.contacts.length) {
      const empty = document.createElement("li");
      empty.className = "empty-contacts";
      empty.textContent = "Aucun ami pour l’instant.";
      contactList.append(empty);
      return;
    }

    for (const contact of state.contacts) {
      const item = document.createElement("li");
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
      const avatar = document.createElement("span");
      avatar.className = "list-avatar";
      renderAvatar(avatar, contact.name, contact.avatar);
      avatar.style.background = colorFor(contact.id);
      const text = document.createElement("span");
      text.className = "contact-text";
      const nameRow = document.createElement("span");
      nameRow.className = "contact-name-row";
      const name = document.createElement("strong");
      name.textContent = contact.name;
      nameRow.append(name);
      if (contact.unreadCount > 0) {
        const unread = document.createElement("span");
        unread.className = "unread-count";
        unread.textContent = contact.unreadCount > 99 ? "99+" : String(contact.unreadCount);
        unread.setAttribute("aria-label", unreadText);
        unread.title = unreadText;
        nameRow.append(unread);
      }
      const presence = document.createElement("span");
      presence.className = "contact-presence" + (contact.isOnline ? " online" : "");
      presence.textContent = presenceText;
      const preview = document.createElement("span");
      preview.textContent = lastMessage(contact);
      text.append(nameRow, presence, preview);
      button.append(avatar, text);
      if (contact.messages.length) {
        const time = document.createElement("span");
        time.className = "contact-time";
        time.textContent = formatTime(contact.messages[contact.messages.length - 1].createdAt);
        button.append(time);
      }
      button.addEventListener("click", () => {
        selectContact(contact.id).catch((error) => {
          handleConversationFailure(contact.id, error);
        });
      });
      item.append(button);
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
      item.append(avatar, copy);
      outgoingRequestList.append(item);
    }
  }

  function renderFriendSuggestions() {
    state.suggestions = [];
    suggestionCount.textContent = "0";
    suggestionEmpty.hidden = true;
    suggestionList.replaceChildren();
    const panel = document.getElementById("suggestionsPanel");
    if (panel) panel.hidden = true;
  }

  function renderMessage(message) {
    const row = document.createElement("div");
    const outgoing = message.from === state.id;
    const contact = currentContact();
    row.className = "message-row" + (outgoing ? " outgoing" : " incoming");
    row.dataset.messageId = message.id;
    const avatar = document.createElement("span");
    avatar.className = "message-avatar";
    avatar.textContent = initials(outgoing ? "Moi" : contact.name);
    if (!outgoing) avatar.style.background = colorFor(contact.id);
    const content = document.createElement("div");
    content.className = "message-content";
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    if (message.replyTo) {
      const quote = document.createElement("button");
      quote.type = "button";
      quote.className = "message-quote";
      const quoteName = document.createElement("span");
      quoteName.className = "message-quote-name";
      quoteName.textContent = message.replyTo.from === state.id ? "Vous" : (contact ? contact.name : "Contact");
      const quoteText = document.createElement("span");
      quoteText.className = "message-quote-text";
      quoteText.textContent = message.replyTo.preview || "Message";
      quote.append(quoteName, quoteText);
      quote.addEventListener("click", () => {
        const target = messageArea.querySelector('[data-message-id="' + CSS.escape(message.replyTo.id) + '"]');
        if (target) {
          target.scrollIntoView({ block: "center", behavior: "smooth" });
          target.classList.add("message-highlight");
          setTimeout(() => target.classList.remove("message-highlight"), 1200);
        }
      });
      bubble.append(quote);
    }

    if (message.type === "image") {
      bubble.classList.add("image-bubble");
      const image = document.createElement("img");
      image.className = "message-image";
      image.src = message.content;
      image.alt = outgoing ? "Photo envoy?e" : "Photo re?ue";
      bubble.append(image);
    } else if (message.type === "audio") {
      const label = document.createElement("span");
      label.className = "voice-label";
      label.textContent = "Note vocale";
      const audio = document.createElement("audio");
      audio.className = "audio-player";
      audio.controls = true;
      audio.preload = "metadata";
      audio.src = message.content;
      audio.addEventListener("error", () => {
        console.error("Impossible de lire la note vocale.", {
          messageId: message.id,
          mediaErrorCode: audio.error ? audio.error.code : null
        });
        showToast("Cette note vocale ne peut pas ?tre lue par ce navigateur.");
      });
      bubble.append(label, audio);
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
        bubble.append(document.createTextNode(message.content));
      }
    }

    const meta = document.createElement("div");
    meta.className = "message-meta";
    const time = document.createElement("time");
    time.className = "message-time";
    time.dateTime = new Date(message.createdAt).toISOString();
    const parts = [formatTime(message.createdAt)];
    if (message.updatedAt) parts.push("modifi?");
    time.textContent = parts.join(" ? ");
    meta.append(time);
    if (outgoing) {
      const receipt = document.createElement("span");
      receipt.className = "message-receipt" + (message.readAt ? " read" : "");
      receipt.textContent = message.readAt ? "Vu" : "Envoy?";
      meta.append(receipt);
    }
    bubble.append(meta);
    content.append(bubble);

    const reactions = message.reactions && typeof message.reactions === "object" ? message.reactions : null;
    if (reactions && Object.keys(reactions).length) {
      const reactionsRow = document.createElement("div");
      reactionsRow.className = "message-reactions";
      for (const [emoji, users] of Object.entries(reactions)) {
        if (!Array.isArray(users) || !users.length) continue;
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "reaction-chip" + (users.includes(state.id) ? " mine" : "");
        chip.textContent = emoji + " " + users.length;
        chip.title = users.includes(state.id) ? "Retirer ma r?action" : "R?agir";
        chip.addEventListener("click", () => toggleReaction(message.id, emoji));
        reactionsRow.append(chip);
      }
      content.append(reactionsRow);
    }

    const actions = document.createElement("div");
    actions.className = "message-actions";

    const replyBtn = document.createElement("button");
    replyBtn.type = "button";
    replyBtn.className = "message-action";
    replyBtn.textContent = "R?pondre";
    replyBtn.addEventListener("click", () => {
      setReplyTo(message.id);
      if (!isMobileViewport()) messageInput.focus();
    });
    actions.append(replyBtn);

    const reactBtn = document.createElement("button");
    reactBtn.type = "button";
    reactBtn.className = "message-action";
    reactBtn.textContent = "??";
    reactBtn.setAttribute("aria-label", "R?agir");
    actions.append(reactBtn);

    const reactionBar = document.createElement("div");
    reactionBar.className = "reaction-bar";
    reactionBar.hidden = true;
    for (const emoji of QUICK_REACTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reaction-bar-btn";
      btn.textContent = emoji;
      btn.addEventListener("click", () => {
        reactionBar.hidden = true;
        toggleReaction(message.id, emoji);
      });
      reactionBar.append(btn);
    }
    reactBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      reactionBar.hidden = !reactionBar.hidden;
    });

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

    content.append(reactionBar, actions);

    // Long-press to react (mobile)
    let pressTimer = null;
    bubble.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button,a,audio,input,textarea")) return;
      pressTimer = setTimeout(() => { reactionBar.hidden = false; }, 420);
    });
    bubble.addEventListener("pointerup", () => { clearTimeout(pressTimer); });
    bubble.addEventListener("pointerleave", () => { clearTimeout(pressTimer); });
    bubble.addEventListener("pointercancel", () => { clearTimeout(pressTimer); });

    row.append(avatar, content);
    messageArea.append(row);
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
    messageArea.replaceChildren();
    if (!contact.messages.length) {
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
        day.textContent = formatDay(message.createdAt);
        messageArea.append(day);
        previousDay = dayKey;
      }
      renderMessage(message);
    }
    messageArea.scrollTop = messageArea.scrollHeight;
    scheduleMessageActionExpiry(contact);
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
        renderMessages(contact);
        renderContacts();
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
        renderMessages(contact);
        renderContacts();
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
    profileName.textContent = state.name || "Mon espace";
    renderAvatar(myAvatar, state.name, state.avatar);
    openAccountModal.textContent = !state.id || state.hasPassword ? "Sécurité" : "⚠ Ajouter mot de passe";
    openAccountModal.classList.toggle("warning", Boolean(state.id) && !state.hasPassword);
    openAccountModal.disabled = !ready || !connectionAvailable;
    logoutQuickButton.disabled = !ready || !connectionAvailable;
    contactInput.disabled = !ready || !connectionAvailable;
    form.querySelector("button[type='submit']").disabled = !ready || !connectionAvailable;
    contactList.querySelectorAll(".contact-item").forEach((button) => {
      button.disabled = !ready || !connectionAvailable;
    });
    renderContacts();
    renderFriendRequests();
    renderFriendSuggestions();
    const contact = currentContact();
    const selectedExists = Boolean(contact);
    welcome.hidden = selectedExists;
    conversation.hidden = !selectedExists;
    if (!selectedExists) {
      shell.classList.remove("mobile-chat");
      return;
    }
    shell.classList.add("mobile-chat");
    chatName.textContent = contact.name;
    chatId.textContent = contact.id;
    renderAvatar(chatAvatar, contact.name, contact.avatar);
    chatAvatar.style.background = colorFor(contact.id);
    chatPresence.textContent = contact.isOnline ? "En ligne" : "Hors ligne";
    chatPresence.classList.toggle("online", contact.isOnline);
    renderMessages(contact);
  }

  async function selectContact(id) {
    editingMessageId = null;
    state.selectedId = id;
    const contact = state.contacts.find((entry) => entry.id === id);
    if (contact) contact.unreadCount = 0;
    persist();
    render();
    if (!isMobileViewport()) {
      messageInput.focus();
    } else {
      messageArea.scrollTop = messageArea.scrollHeight;
    }
    await syncConversation(id);
  }

  async function syncConversation(id, notify) {
    const contact = state.contacts.find((entry) => entry.id === id);
    if (!contact) return;
    const params = new URLSearchParams({ with: id });
    const initialSync = !Number.isSafeInteger(contact.syncCursor);
    if (!initialSync) params.set("afterRevision", String(contact.syncCursor));
    const response = await api("/messages?" + params.toString());
    if (!Number.isSafeInteger(response.cursor)) {
      throw new Error("Le serveur a renvoyé un curseur de synchronisation invalide.");
    }
    let updated = false;
    let receivedMessage = false;
    if (initialSync) {
      const messages = response.messages.filter((message) => !message.deleted);
      updated = JSON.stringify(contact.messages) !== JSON.stringify(messages);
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
          contact.messages.push(message);
          updated = true;
          if (notify && message.from !== state.id) receivedMessage = true;
        } else if (JSON.stringify(contact.messages[index]) !== JSON.stringify(message)) {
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
      renderContacts();
      if (state.selectedId === id) renderMessages(contact);
    }
    if (receivedMessage) playMessageSound();
    setConnection("online", "Connecté au serveur");
  }

  async function addMessage(type, content) {
    const contact = currentContact();
    if (!contact || !ready) throw new Error("La conversation n'est pas pr?te.");
    const payload = { to: contact.id, type, content };
    if (replyToMessageId) payload.replyTo = replyToMessageId;
    const result = await api("/messages", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    contact.messages.push(result.message);
    clearReplyTo();
    stopTypingPing();
    persist();
    render();
    if (!isMobileViewport()) messageInput.focus();
  }

  async function sendFriendRequest(value) {
    const id = escapeCode(value);
    if (!/^CH-[A-Z0-9]{6}$/.test(id)) {
      setFeedback("Format attendu : CH-XXXXXX.", "error");
      return;
    }
    if (id === state.id) {
      setFeedback("C'est votre propre identifiant.", "error");
      return;
    }
    if (state.contacts.some((contact) => contact.id === id)) {
      setFeedback("Vous êtes déjà amis avec ce compte.", "error");
      return;
    }
    setFeedback("Recherche du contact…", "");
    let response;
    try {
      response = await createFriendRequest(id);
    } catch (error) {
      if (error.status === 404) {
        setFeedback("Aucun compte ne correspond à cet identifiant.", "error");
        return;
      }
      if (error.status === 403 || error.status === 409) {
        setFeedback(error.message, "error");
        if (error.status === 409) {
          try {
            await sendPresenceHeartbeat();
            await syncFriendRequests(false);
          } catch (syncError) {
            console.error("Impossible de synchroniser les demandes.", syncError);
          }
        }
        return;
      }
      handleServerFailure(error, "Impossible d’envoyer la demande.");
      return;
    }

    contactInput.value = "";
    setFeedback("Demande envoyée à " + response.request.name + ".", "success");
    try {
      await syncFriendRequests(false);
    } catch (error) {
      console.error("Impossible de synchroniser les demandes.", error);
      setConnection("offline", "Serveur indisponible");
      showToast(error.message || "La demande est envoyée, mais la liste n’a pas pu être actualisée.");
    }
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
      showToast("Demande envoyée à " + suggestion.name + ".");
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

  async function syncFriendRequests(notify) {
    const response = await api("/friend-requests");
    if (!Array.isArray(response.suggestions)) {
      throw new Error("Le serveur a renvoyé une liste de suggestions invalide.");
    }
    const previousIncomingIds = new Set(state.incomingRequests.map((request) => request.id));
    const previousOutgoingStatuses = new Map(
      state.outgoingRequests.map((request) => [request.id, request.status])
    );
    const oldContacts = new Map(state.contacts.map((contact) => [contact.id, contact]));
    const hasNewUnreadMessages = notify && response.friends.some((friend) => {
      if (friend.id === state.selectedId) return false;
      const previous = oldContacts.get(friend.id);
      return previous && friend.unreadCount > (previous.unreadCount || 0);
    });
    const removedContacts = state.contacts.filter((contact) =>
      !response.friends.some((friend) => friend.id === contact.id)
    ).length;
    const nextContacts = response.friends.map((friend) => {
      const oldContact = oldContacts.get(friend.id);
      return {
        id: friend.id,
        name: friend.name,
        messages: oldContact ? oldContact.messages : [],
        syncCursor: oldContact ? oldContact.syncCursor : undefined,
        unreadCount: friend.id === state.selectedId ? 0 : (friend.unreadCount || 0),
        isOnline: friend.isOnline === true,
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

    for (const contact of state.contacts) {
      if (contact.avatarVersion && !contact.avatarLoaded && !contact.avatarLoading) {
        syncContactAvatar(contact);
      }
    }

    if (changed) {
      persist();
      render();
    }

    if (removedContacts) {
      showToast(removedContacts === 1
        ? "Un ancien contact a été retiré : il faut une demande acceptée pour être amis."
        : "Des anciens contacts ont été retirés : une demande acceptée est nécessaire pour être amis.");
    }

    if (notify) {
      if (hasNewUnreadMessages) playMessageSound();
      const newRequests = response.incoming.filter((request) => !previousIncomingIds.has(request.id));
      if (newRequests.length === 1) {
        showToast(newRequests[0].name + " veut vous ajouter comme ami(e).");
      } else if (newRequests.length > 1) {
        showToast(newRequests.length + " nouvelles demandes d’amitié.");
      }
      const newlyRejected = response.outgoing.filter((request) =>
        request.status === "rejected" && previousOutgoingStatuses.get(request.id) === "pending"
      );
      if (newlyRejected.length === 1) {
        showToast(newlyRejected[0].name + " a refusé votre demande d’amitié.");
      }
    }
    setConnection("online", "Connecté au serveur");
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
    if (!voiceRecording) return;
    voiceRecording.active = false;
    clearTimeout(recordingTimeout);
    hideRecordingUi();
    voiceRecording.processor.disconnect();
    voiceRecording.source.disconnect();
    voiceRecording.silentOutput.disconnect();
    voiceRecording.stream.getTracks().forEach((track) => track.stop());
    voiceRecording.audioContext.close().catch(() => {});
    voiceRecording = null;
    voiceButton.classList.remove("recording");
    voiceButton.setAttribute("aria-label", "Enregistrer une note vocale");
    recordingHint.textContent = "Entr?e pour envoyer";
  }

  async function handleExpiredSession(noticeMessage) {
    if (handlingSessionExpiration) return;
    handlingSessionExpiration = true;
    try {
      ready = false;
      editingMessageId = null;
      discardVoiceRecording();
      if (accountDialog.open) accountDialog.close();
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
    profileNameForm.hidden = true;
    profileNameRow.hidden = false;
  }

  async function saveProfileName(event) {
    event.preventDefault();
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
      profileName.textContent = state.name;
      renderAvatar(myAvatar, state.name, state.avatar);
      closeProfileNameEditor();
      showToast("Votre nom a été modifié.");
    } catch (error) {
      console.error("Impossible de modifier le nom du profil.", error);
      if (error.status === 400) showToast(error.message);
      else handleServerFailure(error, "Impossible de modifier votre nom.");
    }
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
    ctx.fillStyle = "#11141b";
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
    ctx.strokeStyle = "rgba(201,244,119,0.95)";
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
    myAvatar.disabled = !ready || !connectionAvailable;
    profilePhotoInput.disabled = !ready || !connectionAvailable;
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
    myAvatar.disabled = true;
    profilePhotoInput.disabled = true;
    try {
      await openAvatarEditor(file);
    } catch (error) {
      console.error("Impossible d'ouvrir la photo de profil.", error);
      showToast(error.message || "Impossible d'ouvrir cette photo.");
      profilePhotoInput.value = "";
      myAvatar.disabled = !ready || !connectionAvailable;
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
      closeAvatarEditor();
      await syncFriendRequests(false);
      showToast("Photo de profil mise ? jour.");
    } catch (error) {
      console.error("Impossible de modifier la photo de profil.", error);
      if (error.status === 400 || error.status === 413) showToast(error.message);
      else handleServerFailure(error, "Impossible de modifier votre photo de profil.");
    } finally {
      saveAvatarCrop.disabled = false;
    }
  }

  async function copyText(text, successMessage, fallbackMessage) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch (error) {
      console.error("Impossible de copier dans le presse-papiers.", error);
      showToast(fallbackMessage);
    }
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

  function openAuthDialog(mode, options) {
    onboardingForm.reset();
    loginForm.reset();
    recoverForm.reset();
    onboardingSubmit.disabled = false;
    loginSubmit.disabled = false;
    recoverSubmit.disabled = false;
    if (options && options.defaultName) {
      onboardingNameInput.value = options.defaultName;
    }
    setAuthView(mode, options);
    if (options && options.notice && mode === "login") {
      loginFeedback.textContent = options.notice;
      loginFeedback.hidden = false;
    }
    if (!onboardingDialog.open) onboardingDialog.showModal();
    if (mode === "register") onboardingNameInput.focus();
    else if (mode === "login") loginIdInput.focus();
    else if (mode === "recover") recoverIdInput.focus();
    return new Promise((resolve) => {
      onboardingResolve = resolve;
    });
  }

  function resolveAuthDialog() {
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
          hasPassword: account.hasPassword === true,
          hasRecoveryKey: account.hasRecoveryKey === true,
          activeDevice: account.activeDevice || null
        };
        persist();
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
        avatar: account.avatar || null,
        hasPassword: account.hasPassword === true,
        hasRecoveryKey: account.hasRecoveryKey === true,
        activeDevice: account.activeDevice || null,
        sessionCreatedAt: account.sessionCreatedAt || null
      };
      persist();
      if (account.replacedInactiveSession) {
        showToast("Connexion réussie. L’ancienne session inactive a été fermée.");
      }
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

  function openAccountDialogModal() {
    accountPasswordForm.reset();
    regenerateRecoveryForm.reset();
    accountPasswordFeedback.hidden = true;
    regenerateRecoveryFeedback.hidden = true;
    accountNewRecoveryResult.hidden = true;
    refreshAccountDialogUi();
    accountDialog.showModal();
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
      showToast("Mot de passe enregistré.");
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
      showToast("Nouvelle clé de secours générée.");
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

    ready = false;
    editingMessageId = null;
    if (accountDialog.open) accountDialog.close();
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
        showToast("Vous êtes maintenant ami(e) avec " + request.name + ".");
      } else {
        showToast("Demande refusée. Vous pourrez toujours l’approuver plus tard.");
      }
    } catch (error) {
      console.error("Impossible de traiter la demande d’amitié.", error);
      handleServerFailure(error, "Impossible de traiter cette demande.");
    } finally {
      button.disabled = false;
    }
  }

  function setFeedback(message, kind) {
    feedback.textContent = message;
    feedback.className = "form-feedback" + (kind ? " " + kind : "");
  }

  function startBackgroundSync() {
    if (pollingStarted) return;
    pollingStarted = true;
    setInterval(() => {
      if (!ready) return;
      syncFriendRequests(true).catch((error) => {
        console.error("Impossible de synchroniser les demandes d’amitié.", error);
        handleServerFailure(error, "Impossible de synchroniser les demandes.");
      });
      if (state.selectedId) {
        syncConversation(state.selectedId, true).catch((error) => {
          handleConversationFailure(state.selectedId, error);
        });
      }
    }, 2500);
    setInterval(() => {
      renewPresence();
    }, PRESENCE_HEARTBEAT_MS);
  }

  async function completeSessionSetup() {
    await syncFriendRequests(false);
    ready = true;
    persist();
    setConnection("online", "Connecté au serveur");
    render();
    renewPresence();
    if (currentContact()) {
      syncConversation(state.selectedId).catch((error) => {
        handleConversationFailure(state.selectedId, error);
      });
    }
    startBackgroundSync();
  }

  async function initialize() {
    setConnection("connecting", "Connexion au serveur…");
    let needsOnboarding = false;
    try {
      if (state.id && state.token) {
        try {
          const account = await api("/me");
          if (account.id !== state.id) throw new Error("Le compte ne correspond pas à cette session.");
          state.name = account.name;
          state.avatar = account.avatar || null;
          state.hasPassword = account.hasPassword === true;
          state.hasRecoveryKey = account.hasRecoveryKey === true;
          state.activeDevice = account.activeDevice || null;
          state.sessionCreatedAt = account.sessionCreatedAt || null;
          state.lastBlockedAttempt = account.lastBlockedAttempt || null;
          needsOnboarding = account.needsOnboarding === true;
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
        await openAuthDialog("register");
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

      await completeSessionSetup();
    } catch (error) {
      console.error("Impossible de démarrer la session Chathouz.", error);
      setConnection("offline", "Serveur indisponible");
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

  function encodeVoiceNote(chunks, sourceSampleRate) {
    const inputLength = chunks.reduce((length, chunk) => length + chunk.length, 0);
    if (!inputLength) return null;
    const input = new Float32Array(inputLength);
    let inputOffset = 0;
    for (const chunk of chunks) {
      input.set(chunk, inputOffset);
      inputOffset += chunk.length;
    }

    const sampleRate = 24000;
    const ratio = sourceSampleRate / sampleRate;
    const output = new Int16Array(Math.floor(input.length / ratio));
    for (let index = 0; index < output.length; index++) {
      const start = Math.floor(index * ratio);
      const end = Math.min(input.length, Math.max(start + 1, Math.floor((index + 1) * ratio)));
      let total = 0;
      for (let sampleIndex = start; sampleIndex < end; sampleIndex++) total += input[sampleIndex];
      const sample = Math.max(-1, Math.min(1, total / (end - start)));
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

  async function startRecording() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !AudioContextConstructor) {
      showToast("L'enregistrement vocal n'est pas disponible dans ce navigateur.");
      return;
    }
    let stream;
    let audioContext;
    try {
      audioContext = new AudioContextConstructor();
      if (audioContext.state === "suspended") await audioContext.resume();
      const constraints = { audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (constraintError) {
        if (constraintError && (constraintError.name === "OverconstrainedError" || constraintError.name === "ConstraintNotSatisfiedError")) {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw constraintError;
        }
      }
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      const silentOutput = audioContext.createGain();
      silentOutput.gain.value = 0;
      const session = { audioContext, stream, source, processor, silentOutput, chunks: [], active: true, startedAt: Date.now(), level: 0 };
      processor.addEventListener("audioprocess", (event) => {
        if (!session.active) return;
        const input = event.inputBuffer.getChannelData(0);
        session.chunks.push(new Float32Array(input));
        let sum = 0;
        for (let i = 0; i < input.length; i += 16) sum += Math.abs(input[i]);
        const instant = sum / Math.ceil(input.length / 16);
        session.level = session.level * 0.75 + instant * 0.25;
      });
      source.connect(processor);
      processor.connect(silentOutput);
      silentOutput.connect(audioContext.destination);
      voiceRecording = session;
      voiceButton.classList.add("recording");
      voiceButton.setAttribute("aria-label", "Arr?ter l'enregistrement");
      recordingHint.textContent = "Touchez le micro pour arr?ter";
      try { showRecordingUi(); } catch (uiError) { console.warn("UI enregistrement indisponible.", uiError); }
      recordingTimeout = setTimeout(stopRecording, 20000);
    } catch (error) {
      clearTimeout(recordingTimeout);
      try { hideRecordingUi(); } catch (uiError) { /* ignore */ }
      voiceButton.classList.remove("recording");
      voiceButton.setAttribute("aria-label", "Enregistrer une note vocale");
      recordingHint.textContent = "Entr?e pour envoyer";
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (audioContext && audioContext.state !== "closed") {
        audioContext.close().catch((closeError) => console.warn("Impossible de fermer l'enregistreur vocal.", closeError));
      }
      voiceRecording = null;
      console.error("Impossible d'acc?der au microphone.", error);
      const name = error && error.name ? error.name : "";
      let message = "Impossible de d?marrer l'enregistrement vocal.";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        message = "Autorisez l'acc?s au microphone pour enregistrer une note vocale.";
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        message = "Aucun micro d?tect? sur cet appareil.";
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        message = "Le micro est d?j? utilis? par une autre application.";
      } else if (name === "SecurityError") {
        message = "L'acc?s au micro est bloqu? par le navigateur (HTTPS requis).";
      } else if (error && error.message) {
        message = "Impossible de d?marrer l'enregistrement vocal (" + error.message + ").";
      }
      showToast(message);
    }
  }

  function stopRecording() {
    const session = voiceRecording;
    if (!session) return;
    voiceRecording = null;
    session.active = false;
    clearTimeout(recordingTimeout);
    session.processor.disconnect();
    session.source.disconnect();
    session.silentOutput.disconnect();
    session.stream.getTracks().forEach((track) => track.stop());
    voiceButton.classList.remove("recording");
    voiceButton.setAttribute("aria-label", "Enregistrer une note vocale");
    hideRecordingUi();
    recordingHint.textContent = "Entr?e pour envoyer";
    const blob = encodeVoiceNote(session.chunks, session.audioContext.sampleRate);
    session.chunks = [];
    session.audioContext.close().catch((error) => console.warn("Impossible de fermer l'enregistreur vocal.", error));
    if (!blob || blob.size <= 44) {
      showToast("Aucun son n'a ?t? enregistr?. R?essayez.");
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", async () => {
      try {
        if (typeof reader.result !== "string") throw new Error("Impossible de pr?parer la note vocale.");
        await addMessage("audio", reader.result);
      } catch (error) {
        const contact = currentContact();
        if (contact) handleConversationFailure(contact.id, error);
        else handleServerFailure(error, "Impossible d'envoyer cette note vocale.");
      }
    });
    reader.addEventListener("error", () => showToast("Impossible de pr?parer la note vocale."));
    reader.readAsDataURL(blob);
  }

  document.getElementById("copyId").addEventListener("click", () => {
    copyText(state.id, "Identifiant copié !", "La copie n'est pas disponible. Votre code est " + state.id);
  });
  copyCreatedId.addEventListener("click", () => {
    copyText(createdAccountId.textContent, "Identifiant copié !", "Votre code est " + createdAccountId.textContent);
  });
  copyCreatedRecoveryKey.addEventListener("click", () => {
    copyText(createdRecoveryKey.textContent, "Clé de secours copiée !", "Clé : " + createdRecoveryKey.textContent);
  });
  copyAccountModalId.addEventListener("click", () => {
    copyText(accountModalId.textContent, "Identifiant copié !", "Votre code est " + accountModalId.textContent);
  });
  copyAccountNewRecoveryKey.addEventListener("click", () => {
    copyText(accountNewRecoveryKey.textContent, "Clé de secours copiée !", "Clé : " + accountNewRecoveryKey.textContent);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendFriendRequest(contactInput.value);
  });
  editProfileName.addEventListener("click", () => {
    profileNameInput.value = state.name || "";
    profileNameRow.hidden = true;
    profileNameForm.hidden = false;
    profileNameInput.focus();
    profileNameInput.select();
  });
  profileNameForm.addEventListener("submit", saveProfileName);
  cancelProfileName.addEventListener("click", closeProfileNameEditor);
  tabRegister.addEventListener("click", () => {
    setAuthView("register");
    onboardingNameInput.focus();
  });
  tabLogin.addEventListener("click", () => {
    setAuthView("login");
    loginIdInput.focus();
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
  loginForm.addEventListener("submit", submitLoginForm);
  recoverForm.addEventListener("submit", submitRecoverForm);
  onboardingDialog.addEventListener("cancel", (event) => event.preventDefault());
  openAccountModal.addEventListener("click", openAccountDialogModal);
  closeAccountDialog.addEventListener("click", () => accountDialog.close());
  accountDialog.addEventListener("click", (event) => {
    if (event.target === accountDialog) accountDialog.close();
  });
  accountPasswordForm.addEventListener("submit", saveAccountPassword);
  regenerateRecoveryForm.addEventListener("submit", submitRegenerateRecovery);
  logoutQuickButton.addEventListener("click", performLogout);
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
  myAvatar.addEventListener("click", () => profilePhotoInput.click());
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
  profileNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeProfileNameEditor();
  });
  contactInput.addEventListener("input", () => {
    const start = contactInput.selectionStart;
    contactInput.value = contactInput.value.toUpperCase();
    contactInput.setSelectionRange(start, start);
    setFeedback("Ajoutez une personne avec son identifiant.", "");
  });
  document.getElementById("welcomeAddButton").addEventListener("click", () => contactInput.focus());
  document.getElementById("backButton").addEventListener("click", () => {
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
    const sendButton = composer.querySelector(".send-button");
    sendButton.disabled = true;
    try {
      await addMessage("text", text);
      messageInput.value = "";
      messageInput.style.height = "33px";
    } catch (error) {
      const contact = currentContact();
      if (contact) handleConversationFailure(contact.id, error);
      else handleServerFailure(error, "Impossible d'envoyer ce message.");
    } finally {
      sendButton.disabled = false;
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
  document.getElementById("photoButton").addEventListener("click", () => photoInput.click());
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
        button.textContent = emoji;
        button.setAttribute("aria-label", emoji);
        button.addEventListener("click", () => insertEmoji(emoji));
        grid.append(button);
      }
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

    const allEmojis = Array.from(new Set(EMOJI_GROUPS.flatMap((group) => group.items)));
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      if (!query) {
        const activeTab = tabs.querySelector(".emoji-tab.active");
        showGroup(activeTab ? activeTab.dataset.group : EMOJI_GROUPS[0].id);
        return;
      }
      tabs.hidden = true;
      panelsWrap.querySelectorAll(".emoji-panel[data-group]").forEach((panel) => { panel.hidden = true; });
      searchPanel.hidden = false;
      searchPanel.replaceChildren();
      // Simple name-less filter: match by the emoji itself is not useful; show all when query is generic.
      // We keep a small keyword map for common searches, otherwise show a helpful message.
      const KEYWORDS = {
        coeur:"❤️",heart:"❤️",love:"❤️",amour:"❤️",bisou:"😘",kiss:"😘",triste:"😢",sad:"😢",pleure:"😭",cry:"😭",rire:"😂",lol:"😂",mdr:"😂",laugh:"😂",colere:"😡",angry:"😡",fete:"🎉",party:"🎉",feu:"🔥",fire:"🔥",ok:"👌",top:"👍",bravo:"👏",merci:"🙏",priere:"🙏",chat:"🐱",cat:"🐱",chien:"🐶",dog:"🐶",pizza:"🍕",cafe:"☕",biere:"🍺",voiture:"🚗",car:"🚗",avion:"✈️",musique:"🎵",music:"🎵",sport:"⚽",football:"⚽",drapeau:"🏁",flag:"🏁"
      };
      const matched = [];
      for (const [key, emoji] of Object.entries(KEYWORDS)) {
        if (key.includes(query) && allEmojis.includes(emoji) && !matched.includes(emoji)) matched.push(emoji);
      }
      // Also include direct emoji match (user pastes emoji)
      for (const emoji of allEmojis) {
        if (emoji.includes(query) && !matched.includes(emoji)) matched.push(emoji);
      }
      const result = matched.length ? matched : allEmojis;
      searchPanel.append(makeGrid(result.slice(0, 200)));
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

  document.getElementById("cancelReply").addEventListener("click", clearReplyTo);
  messageInput.addEventListener("input", () => {
    if (messageInput.value.trim()) scheduleTypingPing(); else stopTypingPing();
  });
  messageInput.addEventListener("blur", () => { stopTypingPing(); });

  const emojiButton = document.getElementById("emojiButton");
  emojiButton.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    emojiPicker.hidden = !emojiPicker.hidden;
    if (!emojiPicker.hidden && typeof emojiPicker._resetEmojiSearch === "function") {
      emojiPicker._resetEmojiSearch();
    }
  });
  buildEmojiPicker();
  document.addEventListener("click", (event) => {
    if (!emojiPicker.hidden && !emojiPicker.contains(event.target) && !emojiButton.contains(event.target)) {
      emojiPicker.hidden = true;
    }
  });
  document.addEventListener("contextmenu", (event) => event.preventDefault());
  voiceButton.addEventListener("click", () => {
    if (voiceRecording) stopRecording();
    else startRecording();
  });
  document.addEventListener("pointerdown", unlockMessageSound, { once: true });
  document.addEventListener("keydown", unlockMessageSound, { once: true });

  render();
  window.addEventListener("focus", renewPresence);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) renewPresence();
  });

  initialize();
})();
