import { Navigate, Outlet } from "react-router-dom";
// import homeLogo from "../assets/images/bgremovedlogo.png";
// import userProfileImg from "../assets/images/profile.png";
import { useEffect, useState } from "react";
import UserProfile from "../components/Home/UserProfile";
import axios from "axios";
import axiosInstance from "../assets/api/axiosInstance";
import Profile from "../components/Profile";
import Threedots from "../utils/Threedots";

const HomePageLayout = () => {
  const [openProfile, setOpenProfile] = useState<boolean>(false);
  const [user, setUser] = useState<string>("");
  const [authStatus, setAuthStatus] = useState<
    "checking" | "authenticated" | "unauthenticated" | "error"
  >("checking");

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await axiosInstance.get<{ user: { name: string } }>(
          "/me",
        );
        setUser(response.data.user.name);
        setAuthStatus("authenticated");
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          setAuthStatus("unauthenticated");
          return;
        }

        console.error("Could not verify the current session", err);
        setAuthStatus("error");
      }
    };

    void checkSession();
  }, []);

  if (authStatus === "checking") {
    return <Threedots />;
  }

  if (authStatus === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (authStatus === "error") {
    return (
      <p role="alert" className="p-4 text-center">
        Unable to verify your session. Please reload and try again.
      </p>
    );
  }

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
