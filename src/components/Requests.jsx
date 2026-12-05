import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "@/utils/constants";
import { addRequest, removeRequest } from "@/utils/requestSlice";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { Bell, Check, Compass, User, X } from "lucide-react";

const Requests = () => {
  const dispatch = useDispatch();
  const request = useSelector((store) => store.request);
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const reviewRequest = async (status, _id) => {
    if (processingId) return;
    setProcessingId(_id);
    try {
      await axios.post(
        `${BASE_URL}/request/review/${status}/${_id}`,
        {},
        { withCredentials: true }
      );

      if (status === "accepted") {
        toast.success("Connection request accepted!");
      } else if (status === "rejected") {
        toast("Request declined", { icon: "👋" });
      }
      dispatch(removeRequest(_id));
    } catch (error) {
      console.error("Error reviewing request:", error);
      toast.error(`Failed to ${status} request`);
    } finally {
      setProcessingId(null);
    }
  };

  const getRequest = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/user/requests/received`, {
        withCredentials: true,
      });
      dispatch(addRequest(response.data.data || []));
    } catch (error) {
      console.error("Error fetching requests:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getRequest();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="h-9 w-64 bg-white/10 rounded-xl animate-pulse mb-3" />
        <div className="h-4 w-72 bg-white/10 rounded-lg animate-pulse mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white/[0.03] border border-white/10 overflow-hidden animate-pulse"
            >
              <div className="h-56 bg-white/10" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-32 bg-white/10 rounded" />
                <div className="h-4 w-full bg-white/10 rounded" />
                <div className="flex gap-2.5 pt-2">
                  <div className="h-10 flex-1 bg-white/10 rounded-xl" />
                  <div className="h-10 flex-1 bg-white/10 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!request || request.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 pt-24 pb-12">
        <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-400 flex items-center justify-center mx-auto mb-5">
            <Bell className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            No Pending Requests
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-7">
            You&apos;re all caught up! When developers want to connect with you,
            their requests will show up here.
          </p>
          <Link
            to="/feed"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Explore Feed</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14">
      <div className="mb-9">
        <p className="font-mono text-xs uppercase tracking-widest text-indigo-400 mb-1">
          Incoming Invites
        </p>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Connection Requests
          </h1>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-amber-500/15 text-amber-300 border border-amber-500/25">
            {request.length}
          </span>
        </div>
        <p className="text-slate-400 text-sm mt-1">
          Review developers who expressed interest in connecting with you.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {request.map((req) => {
          const user = req.fromUserId || {};
          const isBusy = processingId === req._id;

          return (
            <div
              key={req._id}
              className="group flex flex-col rounded-3xl bg-[#0d1424]/90 border border-white/10 hover:border-indigo-500/40 overflow-hidden shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-1"
            >
              {/* Photo */}
              <div className="relative h-56 overflow-hidden bg-slate-800">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={`${user.firstName || "Developer"}'s Photo`}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                    <User className="w-12 h-12 text-slate-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-transparent to-transparent" />
              </div>

              {/* Info */}
              <div className="flex-1 flex flex-col p-5 pt-2">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white truncate">
                    {user.firstName || "Developer"} {user.lastName || ""}
                  </h3>
                  {user.age && (
                    <span className="text-xs font-mono text-slate-300 bg-white/[0.06] px-2 py-0.5 rounded-full border border-white/10 shrink-0">
                      {user.age}y
                    </span>
                  )}
                </div>

                {user.gender && (
                  <p className="text-xs text-indigo-300/90 capitalize mb-2.5">
                    {user.gender}
                  </p>
                )}

                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-5 flex-1">
                  {user.about || "No bio available."}
                </p>

                {/* Action Buttons */}
                <div className="flex gap-2.5 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => reviewRequest("rejected", req._id)}
                    className="flex-1 h-10 rounded-xl border border-rose-500/35 text-rose-400 text-sm font-semibold hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    <span>Decline</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => reviewRequest("accepted", req._id)}
                    className="flex-1 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>Accept</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Requests;
