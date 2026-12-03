import {
  useTrackRefContext,
  ParticipantTile,
} from "@livekit/components-react";

import "./pinParticipantTile.css";

export default function PinParticipantTile({ layoutContext, focusTrack }) {
  const trackRef = useTrackRefContext();

  const isPinned =
    focusTrack?.participant.identity === trackRef.participant.identity &&
    focusTrack?.source === trackRef.source;

  const handlePin = (e) => {
    e.stopPropagation();

    if (isPinned) {
      layoutContext.pin.dispatch?.({
        msg: "clear_pin",
      });
    } else {
      layoutContext.pin.dispatch?.({
        msg: "set_pin",
        trackReference: trackRef,
      });
    }
  };

  return (
    <div className="pin-tile-wrapper">
      <ParticipantTile trackRef={trackRef} />

      <button
        className={`pin-user-btn ${isPinned ? "pinned" : ""}`}
        onClick={handlePin}
        title={isPinned ? "Unpin user" : "Pin user"}
      >
        {isPinned ? "📌 Unpin" : "📌 Pin"}
      </button>
    </div>
  );
}
