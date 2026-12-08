module.exports.config = {
  name: "tag",
  version: "1.0.0",
  hasPermssion: 2,
  credits: "Shahadat Islam",
  description: "Group এ সবাইকে নাম ধরে মেনশন পাঠানো",
  commandCategory: "group",
  usages: "/tag [count]",
  cooldowns: 2
};

module.exports.run = async ({ api, event, args }) => {
  const threadID = event.threadID;
  const botID = api.getCurrentUserID();

  try {
    const threadInfo = await api.getThreadInfo(threadID);
    const memberIDs = (threadInfo.participantIDs || []).filter(
      (id) => String(id) !== String(botID)
    );

    if (!memberIDs.length) {
      return api.sendMessage("গ্রুপে মেনশন করার মতো আর কোনো সদস্য নেই।", threadID, event.messageID);
    }

    const repeatCount = Math.min(Math.max(parseInt(args[0], 10) || 1, 1), 10);

    const userInfo = await api.getUserInfo(memberIDs);

    let body = "সবাই চিপা থেকে বের হও 🐸\n\n";
    const mentions = [];

    for (const id of memberIDs) {
      const name = (userInfo[id] && userInfo[id].name) || "Member";
      const tagText = `@${name}`;
      const startIndex = body.length;

      body += `${tagText}\n`;
      mentions.push({
        tag: tagText,
        id: String(id),
        fromIndex: startIndex
      });
    }

    for (let i = 0; i < repeatCount; i++) {
      await api.sendMessage({ body: body.trim(), mentions }, threadID);
      if (i < repeatCount - 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  } catch (err) {
    console.error("tag command error:", err);
    return api.sendMessage("মেনশন পাঠাতে সমস্যা হয়েছে।", threadID, event.messageID);
  }
};
