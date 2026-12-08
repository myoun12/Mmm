const fs = require("fs-extra");
const moment = require("moment-timezone");

module.exports.config = {
  name: "admin",
  version: "2.3.1",
  hasPermssion: 0,
  credits: "MYOUN SORKAR",
  description: "Show Owner Info as Text",
  commandCategory: "info",
  usages: "admin | owner",
  cooldowns: 5
};

const COOLDOWN_TIME = 60 * 60 * 1000; // ১ ঘণ্টা
const DELETE_AFTER = 60 * 1000; // ১ মিনিট
const CACHE_DIR = __dirname + "/cache";
const COOLDOWN_FILE = CACHE_DIR + "/admin_cooldown.json";

function bold(text) {
  return Array.from(String(text)).map(ch => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90) return String.fromCodePoint(0x1D400 + c - 65);
    if (c >= 97 && c <= 122) return String.fromCodePoint(0x1D41A + c - 97);
    if (c >= 48 && c <= 57) return String.fromCodePoint(0x1D7CE + c - 48);
    return ch;
  }).join("");
}

function sendAndDelete(api, event, body) {
  return api.sendMessage(
    body,
    event.threadID,
    (err, info) => {
      if (err || !info) return;
      setTimeout(() => api.unsendMessage(info.messageID), DELETE_AFTER);
    },
    event.messageID
  );
}

function getThreadInfo(api, threadID) {
  return new Promise(resolve => {
    api.getThreadInfo(threadID, (err, info) => {
      resolve(err ? null : info);
    });
  });
}

async function isAdmin(api, event, userID) {
  const config = global.config || {};
  const botAdmins = (config.ADMINBOT || []).map(String);

  // বট অ্যাডমিনদের কুলডাউন হবে না
  if (botAdmins.includes(userID)) return true;

  // গ্রুপ অ্যাডমিনদের কুলডাউন হবে না
  const threadInfo = await getThreadInfo(api, event.threadID);
  const groupAdmins = threadInfo && Array.isArray(threadInfo.adminIDs)
    ? threadInfo.adminIDs.map(admin => String(admin.id || admin))
    : [];

  return groupAdmins.includes(userID);
}

module.exports.run = async function ({ api, event }) {
  const userID = String(event.senderID);
  fs.ensureDirSync(CACHE_DIR);

  let adminBypass = false;

  try {
    adminBypass = await isAdmin(api, event, userID);
  } catch (e) {
    console.log("admin command admin-check error:", e);
  }

  // অ্যাডমিন নয়—শুধু সাধারণ ইউজারদের কুলডাউন পরীক্ষা হবে
  if (!adminBypass) {
    let cooldownData = {};

    try {
      cooldownData = fs.readJsonSync(COOLDOWN_FILE);
    } catch (e) {}

    const now = Date.now();
    const remaining = (cooldownData[userID] || 0) + COOLDOWN_TIME - now;

    if (remaining > 0) {
      const totalSec = Math.ceil(remaining / 1000);
      const min = Math.floor(totalSec / 60);
      const sec = totalSec % 60;

      return sendAndDelete(
        api,
        event,
        `⏳ ${min} মিনিট ${sec} সেকেন্ড পরে আবার চেষ্টা করো।`
      );
    }

    cooldownData[userID] = now;
    fs.writeJsonSync(COOLDOWN_FILE, cooldownData);
  }

  const time = moment()
    .tz("Asia/Dhaka")
    .format("hh:mm:ss A • DD/MM/YYYY");

  const design = `👑 ${bold("MYOUN SORKAR")} 👑
━━━━━━━━━━━━━━
👤 ${bold("OWNER")}
🧑 Name ➺ ${bold("MYOUN SORKAR")}
━━━━━━━━━━━━━━
🕒 ${bold(time)}
👑 ${bold("POWERED BY MYOUN SORKAR")} 👑`;

  return sendAndDelete(api, event, design);
};
