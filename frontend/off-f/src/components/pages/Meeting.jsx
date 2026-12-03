import "./meeting.css";

import { useState } from "react";
import { useParams } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import MeetingController from './MeetingController';
import { LiveKitRoom, VideoConference, PreJoin, } from "@livekit/components-react";
import "@livekit/components-styles";
import axios from "axios";

export default function Meeting() {
  const { roomId } = useParams();
  const { user } = useContext(AuthContext);

  // Meeting Host
  const [isHost, setIsHost] = useState(false);

  // LiveKit connection details
  const [token, setToken] = useState(null);
  const [serverUrl, setServerUrl] = useState(null);

  // Selected camera and microphone settings
  const [mediaSettings, setMediaSettings] = useState({
    audioEnabled: true,
    videoEnabled: true,
  });

  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Copy meeting link function
  const handleCopyLink = async () => {
    const meetingLink = `${window.location.origin}/meeting/${roomId}`;
    await navigator.clipboard.writeText(meetingLink);
  };

  // Join meeting API
  const connectToMeeting = async (values) => {
    try {
      setLoading(true);
      setError("");

      // Save user's selected media settings
      setMediaSettings({
        audioEnabled: values.audioEnabled,
        videoEnabled: values.videoEnabled,
      });

      const response = await axios.post(
        `/user/api/meetings/${roomId}/join`,
        {},
        { withCredentials: true },
      );

      console.log("frontend response", response);
      console.log("frontend token", (await response).data.token);

      // Save LiveKit credentials
      setToken(response.data.token);
      setServerUrl(response.data.serverUrl);
      setIsHost(response.data.isHost);
    } catch (err) {
      console.log("frontend error", err);

      setError(
        err.response?.data?.message ||
          "Unable to join meeting. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Show error
  if (error) {
    return (
      <div>
        <h2>Unable to join meeting</h2>
        <p>{error}</p>

        <button onClick={() => setError("")}>Go Back</button>
      </div>
    );
  }

  // Meeting preview screen
  if (!token || !serverUrl) {
    return (
      <div style={{ padding: "30px" }}>
        <h2>Office-Face</h2>

        <p>Meeting ID: {roomId}</p>
        <button onClick={handleCopyLink}>Copy Meeting Link</button>
        {loading ? (
          <p>Connecting to meeting...</p>
        ) : (
          <PreJoin
            data-lk-theme="default"
            onSubmit={connectToMeeting}
            defaults={{
              username: user?.username,
            }}
          />
        )}
      </div>
    );
  }

  // Live meeting screen
  return (
  <LiveKitRoom
    token={token}
    serverUrl={serverUrl}
    connect={true}
    video={mediaSettings.videoEnabled}
    audio={mediaSettings.audioEnabled}
    data-lk-theme="default"
    style={{ width: "100%", height: "100vh" }}
  >
    <div className="meeting-layout">

      <div className="meeting-header">
        <div>
          <h3>Office-Face</h3>
          <p>Meeting ID: {roomId}</p>
        </div>

        <button onClick={handleCopyLink}>
          Copy Meeting Link
        </button>
      </div>

      <MeetingController
        isHost={isHost}
        roomId={roomId}
      />

    </div>
  </LiveKitRoom>
);
}
