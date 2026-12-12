import { Outlet } from "react-router-dom";
// import homeLogo from "../assets/images/bgremovedlogo.png";
// import userProfileImg from "../assets/images/profile.png";
import { useEffect, useState } from "react";
import UserProfile from "../components/Home/UserProfile";
import axios from "axios";
import axiosInstance from "../assets/api/axiosInstance";
import { setCsrfToken } from "../assets/api/csrfStore";
import Profile from "../components/Profile";

const HomePageLayout = () => {
  const [openProfile, setOpenProfile] = useState<boolean>(false);
  const [user, setUser] = useState<string>("");

  const fetchProfile = async () => {
    try {
      const response = await axiosInstance({
        method: "get",
        url: `/user`,
      });

      if (response?.status == 200) {
        const { message, user } = response?.data;
        console.log(message);
        setUser(user.name);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        console.error(err.response?.data);
      } else {
        console.error("common error", err);
      }
    }
  };

  // needed on hard refresh since the in-memory CSRF token is lost on page reload
  const initCsrfToken = async () => {
    try {
      const { data } = await axiosInstance.get("/csrf-cookie");
      setCsrfToken(data.csrf_token);
    } catch (err) {
      console.error("Failed to init csrf token", err);
    }
  };

  useEffect(() => {
    initCsrfToken();
    fetchProfile();
  }, []);

  return (
    <>
      <div className="bg-gray-100" onClick={() => setOpenProfile(false)}>
        <div className="bg-gradient-to-r from-olive-500 via-olive-500 to-olive-700 flex justify-between items-center px-2 py-2 w-full 2xl:px-7 fixed z-20">
          <div className="w-24 md:w-32 ">
            {/* <img src={homeLogo} alt="tasker-logo" className="rounded-xl" /> */}
            <span className="font-bold text-white text-2xl md:text-4xl">Tasker</span>
          </div>
          <div
            className="flex items-center relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* <img
              src={userProfileImg}
              alt="profile"
              className="w-12 rounded"
              onClick={() => setOpenProfile(true)}
            /> */}
            <div onClick={() => setOpenProfile(true)}>
              <Profile />
              {openProfile && (
              <UserProfile setOpenProfile={setOpenProfile} user={user} />
            )}
            </div>
            
          </div>
        </div>
        <div className="pt-16 z-10 ">
          <Outlet />
        </div>
      </div>
    </>
  );
};

export default HomePageLayout;
