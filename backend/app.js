const express = require("express");
const app = express();
const port = 8000;
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const Session = require("express-session");
const passport = require("passport");
const User = require("./model/user");
const Meeting = require("./model/meeting");
const LocalStrategy = require("passport-local");
const crypto = require("crypto"); // node.js  built in module
require("dotenv").config();
const Meetings = require("./model/meeting");
const { createLiveKitToken, api } = require("./config/livekit");
const { WebhookReceiver } = require("livekit-server-sdk");

// session middleware
app.use(cookieParser());
const sessionOtions = {
  secret: "mysecetcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    name: "session",
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
  },
};
app.use(Session(sessionOtions));

//initilize passport for every request
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

//user data store in session is  serialize and  after complete user work delete data from session is deserialize
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// data reading middleware
app.use(express.urlencoded({ extended: true }));

// webhook
const webhookReceiver = new WebhookReceiver(
  process.env.LIVEKIT_API_KEY,
  process.env.LIVEKIT_API_SECRET,
);

// LiveKit Webhook

const webhookReceiver = new WebhookReceiver(
  process.env.LIVEKIT_API_KEY,
  process.env.LIVEKIT_API_SECRET
);

// LiveKit Webhook
app.post(
  "/webhook/livekit",
  express.raw({ type: "application/webhook+json" }),
  async (req, res) => {
    let event;

    // Step 1: Verify LiveKit webhook
    try {
      event = await webhookReceiver.receive(
        req.body,
        req.get("Authorization")
      );
    } catch (error) {
      console.error("Webhook verification failed:", error);
      return res.sendStatus(400);
    }

    try {
      const roomId = event.room?.name;

      console.log("LiveKit Event:", event.event);
      console.log("Room ID:", roomId);

      // Step 2: Participant joined
      if (event.event === "participant_joined") {
        console.log(
          "Participant joined:",
          event.participant?.identity
        );
      }

      // Step 3: Participant left
      if (event.event === "participant_left") {
        console.log(
          "Participant left:",
          event.participant?.identity
        );
      }

      // Step 4: Room finished
      if (event.event === "room_finished" && roomId) {
        const meeting = await Meeting.findOneAndUpdate(
          {
            roomId: roomId,
            status: { $ne: "ended" }
          },
          {
            $set: {
              status: "ended",
              endedAt: new Date()
            }
          },
          { new: true }
        );

        if (meeting) {
          console.log("Meeting automatically ended:", roomId);
        } else {
          console.log("Meeting not found or already ended:", roomId);
        }
      }

      return res.sendStatus(200);

    } catch (error) {
      console.error("Webhook processing error:", error);
      return res.sendStatus(500);
    }
  }
);


app.use(express.json());

main()
  .then(() => console.log("mongodb connected"))
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/meeting");

  // use `await mongoose.connect('mongodb://user:password@127.0.0.1:27017/test');` if your database has auth enabled
}

app.get("/", (req, res) => {
  res.send("i m get req");
});

// Sign up
app.post("/user/api/auth/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    console.log("registeruser ", username, email, password);
    const user = new User({
      username,
      email,
    });

    const registeredUser = await User.register(user, password);
    console.log("register", registeredUser);
    req.login(registeredUser, (err) => {
      if (err) {
        return res.status(500).json({
          message: "Signup successful but login failed",
        });
      }

      res.status(201).json({
        success: true,
        message: "Signup successful",
        user: req.user,
      });
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

//login user
app.post("/user/api/auth/login", passport.authenticate("local"), (req, res) => {
  res.json({
    success: true,
    message: "Login successful",
    user: req.user,
  });
});

//logout user
app.post("/user/api/auth/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Logout failed",
      });
    }

    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Session destroy failed",
        });
      }

      res.clearCookie("connect.sid");

      return res.status(200).json({
        success: true,
        message: "Logout successful",
      });
    });
  });
});

//user details send after browser refresh
app.get("/user/api/auth/me", (req, res) => {
  res.status(200).json({
    success: true,
    message: "user send successful",
    user: req.user,
  });
});

// Meetings Section

// create meeting
app.post("/user/api/meetings", async (req, res) => {
  console.log("Creating meeting");

  let roomCreated = false;
  let roomId;

  try {
    roomId = crypto.randomUUID();
    const userId = req.user._id;

    // Step 1: Create LiveKit room with 30-second grace period
    await api.room.createRoom({
      name: roomId,
      departureTimeout: 30,
    });

    roomCreated = true;

    // Step 2: Save meeting in MongoDB
    const meeting = await Meeting.create({
      roomId,
      host: userId,
    });

    console.log("Meeting created:", roomId);

    res.status(201).json({
      roomId: meeting.roomId,
    });

  } catch (error) {
    console.error("Meeting creation failed:", error);

    // Rollback LiveKit room if MongoDB creation fails
    if (roomCreated) {
      try {
        await api.room.deleteRoom(roomId);
      } catch (deleteError) {
        console.error("Room cleanup failed:", deleteError);
      }
    }

    res.status(500).json({
      message: "Failed to create meeting",
    });
  }
});


// join and getToken
app.post("/user/api/meetings/:id/join", async (req, res) => {
  console.log("join request recive");

  try {
    const { id: roomId } = req.params;
    const userId = req.user._id;

    // Find meeting
    const meeting = await Meetings.findOne({ roomId });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Meeting not found",
      });
    }

    // Check meeting status
    if (meeting.status === "ended") {
      return res.status(400).json({
        message: "Meeting has ended",
      });
    }

    // Check participant limit
    const alreadyJoined = meeting.participants.some((id) => id.equals(userId));

    if (
      !alreadyJoined &&
      meeting.participants.length >= meeting.maxParticipants
    ) {
      return res.status(400).json({
        message: "Meeting is full",
      });
    }

    // Add participant
    if (!alreadyJoined) {
      meeting.participants.push(userId);
    }

    // Update meeting status
    meeting.status = "active";

    if (!meeting.startedAt) {
      meeting.startedAt = new Date();
    }

    await meeting.save();
    console.log("Room ID:", roomId);
    console.log("User ID:", userId.toString());

    // Generate LiveKit token
    const token = await createLiveKitToken(
      roomId,
      userId.toString(),
      req.user.username,
    );

    // check join particient is Admin or  not
    const isHost = meeting.host.equals(req.user._id);

    res.status(200).json({
      success: true,
      token,
      serverUrl: process.env.LIVEKIT_URL,
      roomId,
      name: req.user.username,
      isHost,
    });
  } catch (error) {
    console.log(error);
    console.error("ERROR MESSAGE:", error.message);
    console.error("ERROR STACK:", error.stack);

    res.status(500).json({
      message: "Unable to join meeting",
    });
  }
});

// End meeting
app.post("/user/api/meetings/:id/end", async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await Meetings.findOne({ roomId: id });

    if (!meeting) {
      return res.status(404).json({
        message: "Meeting not found",
      });
    }

    // Host authorization
    if (!meeting.host.equals(req.user._id)) {
      return res.status(403).json({
        message: "Only host can end the meeting",
      });
    }

    if (meeting.status === "ended") {
      return res.status(400).json({
        message: "Meeting already ended",
      });
    }

    // Delete LiveKit room
    await api.room.deleteRoom(id);

    // Update MongoDB
    meeting.status = "ended";
    meeting.endedAt = new Date();

    await meeting.save();

    res.status(200).json({
      success: true,
      message: "Meeting ended successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Unable to end meeting",
    });
  }
});

// meetings Details
app.get("/user/api/meetings/:id", (req, res) => {
  const isHost = meeting.host.equals(req.user._id);

  res.status(200).json({
    success: true,
    isHost,
  });
});

// Leave meeting
app.post("/user/api/meetings/:id/leave", async (req, res) => {
  try {
    const { id } = req.params;

    const meeting = await Meetings.findOne({ roomId: id });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: "Meeting not found",
      });
    }

    if (meeting.status === "ended") {
      return res.status(400).json({
        success: false,
        message: "Meeting has already ended",
      });
    }

    return res.status(200).json({
      success: true,
      message: "You left the meeting successfully",
    });
  } catch (error) {
    console.error("Leave meeting error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

//get participants
app.get("/user/api/meetings/:id/participants", (req, res) => {});

app.listen(port, () => {
  console.log("Server is running on http://localhost:8000");
});
