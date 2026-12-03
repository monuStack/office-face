import axios from "axios";

export const createMeeting = async () => {
  const response = await axios.post(
    "/user/api/meetings",
    {},
    {
      withCredentials: true
    }
  );

  return response.data;
};