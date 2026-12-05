import { useState } from "react";
import FeedCard from "./FeedCard";
import { useDispatch } from "react-redux";
import { addUser } from "@/utils/userSlice";
import { BASE_URL } from "@/utils/constants";
import axios from "axios";
import toast from "react-hot-toast";
import { Check, Image as ImageIcon, Pencil, User } from "lucide-react";

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [age, setAge] = useState(user.age || "");
  const [about, setAbout] = useState(user.about || "");
  const [photoURL, setPhotoURL] = useState(user.photoURL || "");
  const [gender, setGender] = useState(user.gender || "");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const saveProfile = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const payload = {
        firstName,
        lastName,
        photoURL,
        gender,
        about,
        ...(age !== "" ? { age: Number(age) } : {}),
      };

      const response = await axios.patch(BASE_URL + "/profile/edit", payload, {
        withCredentials: true,
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.data) {
        dispatch(addUser(response.data.data));
        toast.success("Profile updated successfully!");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Something went wrong. Please try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-400 mb-1">
            Developer Profile
          </p>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Edit Profile
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Customize how other developers see you in the Discover feed.
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Form Card */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0d1424]/90 border border-white/10 p-6 sm:p-8 shadow-2xl shadow-black/50">
          <div className="flex items-center gap-2.5 pb-5 mb-6 border-b border-white/10">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center">
              <Pencil className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Profile Details
              </h2>
              <p className="text-xs text-slate-400">
                Changes reflect immediately in the live preview
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <form className="space-y-5" onSubmit={saveProfile}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  First Name
                </label>
                <input
                  placeholder="Enter first name"
                  className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Last Name
                </label>
                <input
                  placeholder="Enter last name"
                  className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                Profile Photo URL
              </label>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5 text-slate-500" />
                  )}
                </div>
                <div className="relative flex-1">
                  <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
                    type="url"
                    value={photoURL}
                    onChange={(e) => setPhotoURL(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Age
                </label>
                <input
                  placeholder="24"
                  className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
                  type="number"
                  min="18"
                  max="100"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Gender
                </label>
                <select
                  className="w-full h-11 px-3.5 rounded-xl bg-[#11192c] border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="others">Others</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Bio &amp; Stack
                </label>
                <span className="text-xs font-mono text-slate-500">
                  {about.length} chars
                </span>
              </div>
              <textarea
                placeholder="Tell fellow developers what you build, your favorite stack, or what you're looking to collaborate on..."
                className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all resize-none leading-relaxed"
                rows="4"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Saving changes...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Live Card Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Live Card Preview
            </span>
            <span className="text-xs text-slate-500">Read-only</span>
          </div>
          <FeedCard
            user={{
              firstName,
              lastName,
              age,
              gender,
              photoURL,
              about,
              skills: user.skills,
            }}
            showActions={false}
          />
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
