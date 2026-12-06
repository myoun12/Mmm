const axios = require("axios");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ALLOWED_UIDS = ["61596566650537"];
const BOT_OWNER_NAME = "MYOUN SORKAR";

module.exports.config = {
  name: "install",
  version: "2.0.0",
  hasPermission: 2,
  credits: BOT_OWNER_NAME,
  usePrefix: true,
  description: "Install/Overwrite JS file + Auto Reload + Permission Lock",
  commandCategory: "utility",
  usages: "[file name] [link/code]",
  cooldowns: 5
};

module.exports.run = async function ({ api, event, args }) {
  const { threadID, messageID, senderID } = event;

  try {
    const adminBotList =
      global.config && Array.isArray(global.config.ADMINBOT)
        ? global.config.ADMINBOT.map(String)
        : [];

    const isAllowedUser = ALLOWED_UIDS.includes(String(senderID));
    const isBotAdmin = adminBotList.includes(String(senderID));

    if (!isAllowedUser && !isBotAdmin) {
      return api.sendMessage(
        "╔══════════════════════╗\n❌ শুধুমাত্র বট অ্যাডমিন ও অনুমোদিত ইউজার install করতে পারবে!\n╚══════════════════════╝",
        threadID,
        messageID
      );
    }

    const fileName = args[0];
    const codeOrLink = args.slice(1).join(" ").trim();

    if (!fileName || !codeOrLink) {
      return api.sendMessage(
        "╔══════════════════════╗\n⚠️ ফাইল নাম + কোড/লিংক দিন!\n╚══════════════════════╝",
        threadID,
        messageID
      );
    }

    if (fileName.includes("..") || path.isAbsolute(fileName)) {
      return api.sendMessage(
        "╔══════════════════════╗\n❌ অবৈধ ফাইল নাম!\n╚══════════════════════╝",
        threadID,
        messageID
      );
    }

    if (!fileName.endsWith(".js")) {
      return api.sendMessage(
        "╔══════════════════════╗\n⚠️ শুধুমাত্র .js ফাইল!\n╚══════════════════════╝",
        threadID,
        messageID
      );
    }

    let scriptCode;
    const isUrl = /^(http|https):\/\/[^ "]+$/.test(codeOrLink);

    if (isUrl) {
      try {
        const res = await axios.get(codeOrLink);
        scriptCode = typeof res.data === "string" ? res.data : JSON.stringify(res.data);
      } catch (err) {
        return api.sendMessage(
          "╔══════════════════════╗\n❌ লিংক থেকে কোড আনতে সমস্যা!\n╚══════════════════════╝",
          threadID,
          messageID
        );
      }
    } else {
      scriptCode = codeOrLink;
    }

    try {
      new vm.Script(scriptCode);
    } catch (syntaxErr) {
      return api.sendMessage(
        `╔══════════════════════╗\n❌ Syntax Error: ${syntaxErr.message}\n╚══════════════════════╝`,
        threadID,
        messageID
      );
    }

    const targetPath = path.join(__dirname, fileName);
    let statusText = "✅ নতুন ফাইল তৈরি হয়েছে!";
    if (fs.existsSync(targetPath)) {
      statusText = "♻️ ফাইল আপডেট হয়েছে!";
    }

    fs.writeFileSync(targetPath, scriptCode, "utf-8");

    let cmdAuthor = "Unknown";
    try {
      const cmdName = fileName.replace(/\.js$/i, "");
      const resolvedPath = require.resolve(targetPath);
      delete require.cache[resolvedPath];

      const loadedCmd = require(targetPath);

      if (global.client && global.client.commands) {
        global.client.commands.delete(cmdName);
        global.client.commands.set(cmdName, loadedCmd);
      }

      if (global.client && global.client.command) {
        global.client.command.delete(cmdName);
        global.client.command.set(cmdName, loadedCmd);
      }

      if (loadedCmd && loadedCmd.config) {
        cmdAuthor = loadedCmd.config.credits || loadedCmd.config.author || "Unknown";
      }
    } catch (reloadErr) {
      return api.sendMessage(
        `╔══════════════════════╗\n⚠️ ফাইল সেভ হয়েছে কিন্তু reload fail! ${reloadErr.message}\n╚══════════════════════╝`,
        threadID,
        messageID
      );
    }

    let senderName = "অজানা";
    try {
      const info = await api.getUserInfo(senderID);
      senderName = (info && info[senderID] && info[senderID].name) || "অজানা";
    } catch (e) {}

    const version =
      (module.exports.config && module.exports.config.version) || "2.0.0";

    const replyMsg =
      `╔══════════════════════╗\n` +
      `${statusText}\n` +
      `📂 ${fileName}\n` +
      `👤 ইনস্টল করেছেন: ${senderName}\n` +
      `👑 ${cmdAuthor}\n` +
      `⚙️ v${version}\n` +
      `╔══════════════════════╗\n\n` +
      `\t\t${BOT_OWNER_NAME}\n` +
      `╚══════════════════════╝`;

    return api.sendMessage(replyMsg, threadID, messageID);
  } catch (err) {
    console.error("Install command error:", err);
    return api.sendMessage(
      "╔══════════════════════╗\n❌ Unexpected Error!\n╚══════════════════════╝",
      threadID,
      messageID
    );
  }
};
  
