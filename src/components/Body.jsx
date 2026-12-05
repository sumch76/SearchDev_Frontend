import { useEffect } from "react";
import Navbar from "./Navbar";
import { BASE_URL } from "@/utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "@/utils/userSlice";
import axios from "axios";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

const PUBLIC_ROUTES = ["/", "/login", "/signup"];

const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const userData = useSelector((store) => store.user);

  const fetchUser = async () => {
    if (userData) return;
    try {
      const response = await axios.get(BASE_URL + "/profile/view", {
        withCredentials: true,
      });
      dispatch(addUser(response.data));
    } catch (error) {
      const status = error.response?.status || error.status;
      if (status === 401 && !PUBLIC_ROUTES.includes(location.pathname)) {
        navigate("/login");
      }
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <div className="min-h-screen app-bg flex flex-col text-slate-100">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
};

export default Body;
