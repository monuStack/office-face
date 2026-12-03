# Office-Face – Real-Time Video Conferencing Platform

A full-stack video conferencing application inspired by Zoom, built using the MERN stack and LiveKit. It enables users to create meetings, invite participants, and communicate through real-time audio and video.

##  Live Demo



##  Demo Credentials

Use the following credentials to explore the application:

- **Email:** `your-demo-email`
- **Password:** `your-demo-password`

## Screenshots

### Dashboard
[Dashboard]

### Meeting Room
[Meeting Room]

### Screen Sharing
[Screen Sharing]


##  Key Features

- **User Authentication:** Secure user registration and login.
- **Meeting Creation:** Create meetings with unique meeting IDs.
- **Join Meeting:** Participants can join using a meeting ID.
- **Real-Time Communication:** Audio and video communication powered by LiveKit.
- **Screen Sharing:** Share your screen during meetings.
- **Participant Management:** Manage participant video layouts.
- **Pin Participant:** Pin a participant for focused viewing.
- **Custom Meeting Controls:** Control meeting interactions.
- **Automatic Meeting Termination:** Automatically end meetings when the room remains empty for 30 seconds.
- **Webhook Integration:** Handle LiveKit room events and synchronize meeting status with MongoDB.

##  Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | Passport.js, Express Session |
| Real-Time Communication | LiveKit |
| API Communication | Axios, REST APIs |
| Event Handling | LiveKit Webhooks |


##  Meeting Lifecycle

1. User logs into the application.
2. Host creates a meeting.
3. A unique meeting ID is generated.
4. Participants join the LiveKit room.
5. Participants communicate through audio and video.
6. When the last participant leaves, LiveKit starts the 30-second departure timeout.
7. If nobody reconnects, LiveKit finishes the room.
8. A `room_finished` webhook updates the meeting status in MongoDB.

##  Run Locally

### Prerequisites

- Node.js and npm
- MongoDB
- Git
- LiveKit account and project credentials

### 1. Clone the Repository

```bash
git clone https://github.com/monuStack/office-face.git
cd office-face
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=8000
MONGO_URI=mongodb://127.0.0.1:27017/meeting

LIVEKIT_URL=your_livekit_url
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret

SESSION_SECRET=your_session_secret
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Access the Application

Open the local development URL provided by Vite, usually:

```text
http://localhost:5173
```

### 5. LiveKit Configuration

1. Create a LiveKit project.
2. Obtain your LiveKit URL, API Key, and API Secret.
3. Add the credentials to the backend `.env` file.
4. Configure the LiveKit webhook endpoint:

```text
https://your-domain.com/webhook/livekit
```

5. Enable the required room and participant events in the LiveKit dashboard.

## Environment Variables & Security

- Never commit `.env` files.
- Never expose LiveKit API secrets in frontend code.
- Use a separate demo account for public access.
- Configure production environment variables securely.



##  Author

**Monu Rajput**

- GitHub: [monuStack](https://github.com/monuStack)
- LinkedIn: [monu rajpoot]([https://www.linkedin.com/](https://www.linkedin.com/in/monu-rajpoot/))
- 
