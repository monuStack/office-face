const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true
  },

  host: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],

  status: {
    type: String,
    enum: ["scheduled", "active", "ended"],
    default: "scheduled"
  },

  maxParticipants: {
    type: Number,
    default: 10
  },

  startedAt: Date,
  endedAt: Date
});

const Meetings = mongoose.model("Meetings",meetingSchema);
module.exports = Meetings;