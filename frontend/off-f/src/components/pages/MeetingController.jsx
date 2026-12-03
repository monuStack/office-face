import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import PinParticipantTile from "./PinParticipantTile";
import {
  LayoutContextProvider,
  ControlBar,
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  useTracks,
  useRoomContext,
  FocusLayout,
  FocusLayoutContainer,
  CarouselLayout,
  Chat,
  useCreateLayoutContext,
  usePinnedTracks,
  useTrackRefContext,
} from "@livekit/components-react";

import { Track } from "livekit-client";
import { useEffect } from "react";
import "./meetingController.css";

export default function MeetingController({ isHost, roomId }) {
  const navigate = useNavigate();
  const room = useRoomContext();
  const [loading, setLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const layoutContext = useCreateLayoutContext();
  const pinnedTracks = usePinnedTracks(layoutContext);
  const [widgetState, setWidgetState] = useState({
    showChat: false,
    unreadMessages: 0,
    showSettings: false,
  });

  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const screenShareTracks = tracks.filter(
    (track) => track.source === Track.Source.ScreenShare && track.publication,
  );
  const isScreenSharing = screenShareTracks.length > 0;
  const focusTrack = pinnedTracks?.[0] || screenShareTracks[0] || null;

  //   const participantTracks = tracks.filter(
  //     (track) => track.source !== Track.Source.ScreenShare,
  //   );

  const carouselTracks = tracks.filter(
    (track) =>
      !(
        focusTrack &&
        track.participant.identity === focusTrack.participant.identity &&
        track.source === focusTrack.source
      ),
  );

  useEffect(() => {
    // Manual pin ko priority do
    if (pinnedTracks?.length > 0) {
      return;
    }

    // Screen share available hai toh automatically focus karo
    if (screenShareTracks.length > 0) {
      const screenTrack = screenShareTracks[0];

      if (
        focusTrack?.publication?.trackSid !== screenTrack?.publication?.trackSid
      ) {
        layoutContext.pin.dispatch?.({
          msg: "set_pin",
          trackReference: screenTrack,
        });
      }
    }

    // Screen share band ho gaya toh old screen-share pin clear karo
    else if (focusTrack?.source === Track.Source.ScreenShare) {
      layoutContext.pin.dispatch?.({
        msg: "clear_pin",
      });
    }
  }, [tracks, focusTrack, pinnedTracks, layoutContext]);

  // Host: End entire meeting
  const handleEndMeeting = async () => {
    try {
      setLoading(true);

      await axios.post(
        `/user/api/meetings/${roomId}/end`,
        {},
        { withCredentials: true },
      );

      await room.disconnect();
      navigate("/desboard");
    } catch (error) {
      console.error("End meeting error:", error);
      alert(error.response?.data?.message || "Unable to end meeting");
    } finally {
      setLoading(false);
    }
  };

  // Participant: Leave meeting
  const handleLeaveMeeting = async () => {
    try {
      setLoading(true);

      await axios.post(
        `/user/api/meetings/${roomId}/leave`,
        {},
        { withCredentials: true },
      );

      await room.disconnect();
      navigate("/desboard");
    } catch (error) {
      console.error("Leave meeting error:", error);
      alert(error.response?.data?.message || "Unable to leave meeting");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="meeting-page">
      <LayoutContextProvider
        value={layoutContext}
        onWidgetChange={setWidgetState}
      >
        <div className="meeting-container">
          <div className="meeting-video-grid">
            {focusTrack ? (
              <FocusLayoutContainer>
                <CarouselLayout tracks={carouselTracks} orientation="vertical">
                  <PinParticipantTile
                    layoutContext={layoutContext}
                    focusTrack={focusTrack}
                  />
                </CarouselLayout>

                <FocusLayout trackRef={focusTrack} />
              </FocusLayoutContainer>
            ) : (
              <GridLayout tracks={tracks}>
                <PinParticipantTile
                  layoutContext={layoutContext}
                  focusTrack={focusTrack}
                />
              </GridLayout>
            )}

            {/* Chat panel */}
            {widgetState.showChat && (
              <div className="meeting-chat-wrapper">
                <Chat />
              </div>
            )}
          </div>

          <div className="meeting-controls">
            <ControlBar
              controls={{
                microphone: true,
                camera: true,
                screenShare: true,
                chat: true,
                leave: false,
                settings: true,
              }}
            />

            {isHost && (
              <button
                className="end-meeting-btn"
                onClick={handleEndMeeting}
                disabled={loading}
              >
                {loading ? "Ending..." : "End Meeting"}
              </button>
            )}

            {!isHost && (
              <button
                className="leave-meeting-btn"
                onClick={handleLeaveMeeting}
                disabled={loading}
              >
                {loading ? "Leaving..." : "Leave Meeting"}
              </button>
            )}
          </div>

          <RoomAudioRenderer />
        </div>
      </LayoutContextProvider>
    </div>
  );
}
