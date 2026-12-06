const axios = require("axios");
const fs = require("fs-extra");
module.exports = {
  config: {
    name: "info",
    aliases: ["owner", "botadmin", "creator", "dev"],
    version: "2.0",
    author: "MYOUN SORKAR",
    countDown: 3,
    role: 0,
    shortDescription: "Show bot owner information",
    longDescription: "Displays detailed information about the bot's creator",
    category: "info",
    guide: { en: "{pn} or {pn} owner" }
  },
  onStart: async function ({ api, event, args }) {
    const { threadID, messageID } = event;
    try {
      const message = `━━━[ OWNER DETAILS ]━━━
👤 Name : MYOUN SORKAR
👤 Gender : Male
❤️ Relation : Single
🔥 Age : 19+
🕌 Religion : Islam
🎓 Education : 3rd Semester Civil Department
💼 Job : TANKI MARA
👑 Role : Bot Owner
🏠 Address : Tangail, Bangladesh
🔗 Facebook : https://www.facebook.com/profile.php?id=61596566650537`;

      const imgURL = "https://graph.facebook.com/61596566650537/picture?width=720&height=720&access_token=6628568379%7Cc1e620fa708a1d5696fb991c1bde5662";
      const path = __dirname + "/cache/owner_info.jpg";
      const cacheDir = __dirname + "/cache";
      if (!fs.existsSync(cacheDir)) {
        fs.mkdirSync(cacheDir, { recursive: true });
      }
      try {
        const response = await axios({
          method: "GET",
          url: imgURL,
          responseType: "arraybuffer",
          timeout: 15000,
          headers: { 'User-Agent': 'Mozilla/5.0' }
        });
        fs.writeFileSync(path, Buffer.from(response.data, "binary"));
        await api.sendMessage({ body: message, attachment: fs.createReadStream(path) }, threadID, messageID);
        api.setMessageReaction("✅", messageID, () => {}, true);
        setTimeout(() => {
          try { if (fs.existsSync(path)) fs.unlinkSync(path); } catch (e) { console.error("Cleanup error:", e); }
        }, 5000);
      } catch (imgError) {
        console.error("Image download error:", imgError);
        await api.sendMessage({ body: message + "\n\n⚠️ Could not load profile picture" }, threadID, messageID);
        api.setMessageReaction("⚠️", messageID, () => {}, true);
      }
    } catch (error) {
      console.error("Info command error:", error);
      const errorMessage = `╔═════❰ 𝐇𝐞𝐈𝐢•𝗟𝗨𝗠𝗢 ❱═════╗\n ❌ 𝐄𝐑𝐑𝐎𝐑\n\nFailed to load owner information.\n\n🔄 Please try again\n👑 Developer: MYOUN SORKAR\n╚═══════════════════╝`;
      await api.sendMessage(errorMessage, threadID, messageID);
    }
  }
};
  
