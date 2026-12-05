import { useState } from "react";
import { BASE_URL } from "@/utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { removeUser } from "@/utils/userSlice";
import axios from "axios";
import logo from "../assets/logo2.png";
import {
  Compass,
  Users,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await axios.post(
        BASE_URL + "/logout",
        {},
        {
          withCredentials: true,
        }
      );
      dispatch(removeUser());
      setMobileMenuOpen(false);
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  const navLinks = [
    { to: "/feed", label: "Discover", icon: Compass },
    { to: "/connections", label: "Connections", icon: Users },
    { to: "/requests", label: "Requests", icon: Bell },
  ];

  const getAvatarFallback = (name) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      name || "Dev"
    )}&background=6366f1&color=fff`;

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-[#070b14]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link
          to={user ? "/feed" : "/"}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-white/10 group-hover:border-indigo-400/50 transition-colors overflow-hidden">
            <img
              src={logo}
              alt="SearchDev Logo"
              className="w-7 h-7 object-contain"
            />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            Search<span className="text-indigo-400">Dev</span>
          </span>
          <span className="hidden sm:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
            &lt;/&gt;
          </span>
        </Link>

        {/* Center Navigation Links (Logged In Desktop) */}
        {user && (
          <nav className="hidden md:flex items-center gap-1 bg-white/[0.04] p-1 rounded-full border border-white/10">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-500 text-white shadow-sm shadow-indigo-500/30"
                      : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        )}

        {/* Right Side Controls */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Desktop User Dropdown */}
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-indigo-500/40">
                    <img
                      alt={user.firstName || "User"}
                      src={user.photoURL || getAvatarFallback(user.firstName)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="hidden sm:block text-sm font-medium text-slate-200 max-w-[110px] truncate">
                    {user.firstName}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </div>

                <ul
                  tabIndex={0}
                  className="menu dropdown-content mt-3 w-56 rounded-2xl bg-[#0f1629] border border-white/10 p-2 shadow-2xl shadow-black/60 z-50"
                >
                  <li className="px-3 py-2 mb-1 border-b border-white/10 pointer-events-none">
                    <div className="flex flex-col items-start gap-0.5 p-0">
                      <span className="text-sm font-semibold text-white">
                        {user.firstName} {user.lastName}
                      </span>
                      {user.emailId && (
                        <span className="text-xs text-slate-400 truncate w-full">
                          {user.emailId}
                        </span>
                      )}
                    </div>
                  </li>
                  <li>
                    <Link
                      to="/profile"
                      className="flex items-center gap-2.5 text-slate-200 hover:text-white hover:bg-white/[0.06] rounded-xl py-2.5"
                    >
                      <UserIcon className="w-4 h-4 text-indigo-400" />
                      <span>Edit Profile</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/connections"
                      className="flex items-center gap-2.5 text-slate-200 hover:text-white hover:bg-white/[0.06] rounded-xl py-2.5"
                    >
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>Connections</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/requests"
                      className="flex items-center gap-2.5 text-slate-200 hover:text-white hover:bg-white/[0.06] rounded-xl py-2.5"
                    >
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span>Requests</span>
                    </Link>
                  </li>
                  <li className="mt-1 pt-1 border-t border-white/10">
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl py-2.5 w-full text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </li>
                </ul>
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden p-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-200 hover:bg-white/[0.08]"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 text-sm font-semibold rounded-full bg-indigo-500 hover:bg-indigo-400 text-white shadow-lg shadow-indigo-500/25 transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {user && mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0a101f]/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.05]"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default Navbar;
