import styles from "./navbar.module.css";
import Button from "../buttons/Button";
import VideoCallIcon from "@mui/icons-material/VideoCall";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext.jsx";
import { useContext, useState } from "react";
import { createMeeting } from "../../services/meetingService.js";
import userAuth from "../../hooks/userAuth";

export default function Navbar() {
  const navigate = useNavigate();
  const [meetingId, setMeetingId] = useState("");
  const { user, logout, loading, error } = userAuth();

  // Handle new meeting create
  const handleCreateMeeting = async () => {
    try {
      const data = await createMeeting();
      navigate(`/meeting/${data.roomId}`);
    } catch (error) {
      console.log(error.response?.data?.message || error.message);
    }
  };

  // Handle participant  join meeting
  const handleJoinMeeting = () => {
    if (!meetingId.trim()) {
      return;
    }
    navigate(`/meeting/${meetingId.trim()}`);
  };

  // Handle logout user
  const handleLogoutUser = async () => {
    try {
      await logout();

      navigate("/");
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <>
      <nav className={styles.navContainer}>
        <div className={styles.logoContainer}>
          <Link to="/">
            <img src="/images/logo.png" alt="" />
          </Link>
        </div>
        <div className={styles.searchBarContainer}>
          {/* search container */}
          {user ? (
            <>
              <div className={styles.inputBox}>
                {/* meeting id input fields */}

                <input
                  type="text"
                  placeholder="Enter meeting ID"
                  onChange={(e) => setMeetingId(e.target.value)}
                />
                <Button
                  innerText={"Join"}
                  type={"Join"}
                  onClick={handleJoinMeeting}
                />
              </div>
              <Button
                innerText={"new"}
                icon={<VideoCallIcon />}
                type={"newMeeting"}
                onClick={handleCreateMeeting}
              />
            </>
          ) : (
            ""
          )}
        </div>
        {!user ? (
          <div className={styles.buttonContiner}>
            <Button
              innerText={"Log in"}
              type={"logIn"}
              onClick={() => navigate("/login")}
            />
            <Button
              innerText={"Sign Up Free"}
              type={"signUp"}
              onClick={() => navigate("/signup")}
            />
          </div>
        ) : (
          <Button
            innerText={"logout"}
            type={"signUp"}
            onClick={handleLogoutUser}
          />
        )}
      </nav>
    </>
  );
}
