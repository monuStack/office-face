const { AccessToken, LiveKitAPI } = require("livekit-server-sdk");

// LiveKit API initialize
const api = new LiveKitAPI({
  host: process.env.LIVEKIT_URL,
  apiKey: process.env.LIVEKIT_API_KEY,
  secret: process.env.LIVEKIT_API_SECRET,
});

// AccessToken generate
const createLiveKitToken = async (meetingId, userId, username) => {
  const token = new AccessToken(
    process.env.LIVEKIT_API_KEY,
    process.env.LIVEKIT_API_SECRET,
    {
      identity: userId.toString(),
      name: username,
    },
  );

  token.addGrant({
    room: meetingId,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
  });

  return await token.toJwt();
};

module.exports = { createLiveKitToken, api };
