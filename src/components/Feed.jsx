import { useEffect, useState } from "react";
import { BASE_URL } from "@/utils/constants";
import { addFeed } from "@/utils/feedSlice";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Compass, RefreshCw, Users } from "lucide-react";
import FeedCard from "./FeedCard";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const getFeed = async (force = false) => {
    if (feed && !force) return;
    setIsRefreshing(true);
    try {
      const response = await axios.get(BASE_URL + "/feed", {
        withCredentials: true,
      });
      dispatch(addFeed(response?.data?.data || []));
    } catch (error) {
      console.error("Error fetching feed:", error.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    getFeed();
  }, []);

  if (!feed) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4 pt-24 pb-12">
        <div className="w-full max-w-[380px] h-[540px] rounded-3xl bg-white/[0.03] border border-white/10 p-6 flex flex-col justify-end animate-pulse">
          <div className="h-7 w-48 bg-white/10 rounded-lg mb-3" />
          <div className="h-4 w-24 bg-white/10 rounded-full mb-4" />
          <div className="h-4 w-full bg-white/10 rounded mb-2" />
          <div className="h-4 w-3/4 bg-white/10 rounded mb-8" />
          <div className="flex justify-center gap-5">
            <div className="w-14 h-14 rounded-full bg-white/10" />
            <div className="w-11 h-11 rounded-full bg-white/10" />
            <div className="w-14 h-14 rounded-full bg-white/10" />
          </div>
        </div>
      </div>
    );
  }

  if (feed.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 pt-24 pb-12">
        <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mx-auto mb-5">
            <Compass className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            You&apos;re all caught up
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-7">
            No new developer profiles in your queue right now. Check back soon
            or message your existing connections.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => getFeed(true)}
              disabled={isRefreshing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-all disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh Feed</span>
            </button>
            <Link
              to="/connections"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-200 text-sm font-semibold transition-all"
            >
              <Users className="w-4 h-4" />
              <span>Connections</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 pt-24 pb-10">
      {/* Top Status Bar */}
      <div className="w-full max-w-[380px] flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400">
            Discover Queue
          </span>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-white/[0.05] border border-white/10 text-slate-300">
          {feed.length} {feed.length === 1 ? "profile" : "profiles"} left
        </span>
      </div>

      {/* Stacked Card Deck */}
      <div className="relative w-full max-w-[380px]">
        {feed.length > 1 && (
          <div
            aria-hidden="true"
            className="absolute inset-x-3 top-3 h-[540px] sm:h-[580px] rounded-3xl bg-[#0d1424] border border-white/10 opacity-50 scale-[0.96] pointer-events-none"
          />
        )}

        <AnimatePresence mode="wait">
          <FeedCard key={feed[0]._id} user={feed[0]} isTopCard={true} />
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Feed;
