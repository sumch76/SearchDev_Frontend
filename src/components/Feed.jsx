import { useCallback, useEffect, useMemo, useState } from "react";
import { BASE_URL } from "@/utils/constants";
import { addFeed } from "@/utils/feedSlice";
import axios from "axios";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Compass,
  Layers,
  LayoutGrid,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import FeedCard from "./FeedCard";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const currentUser = useSelector((store) => store.user);
  const dispatch = useDispatch();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("ALL");
  const [onlyMatchedSkills, setOnlyMatchedSkills] = useState(false);
  const [viewMode, setViewMode] = useState("deck");
  const [exitDirection, setExitDirection] = useState(1);
  const [sessionStats, setSessionStats] = useState({
    connected: 0,
    passed: 0,
  });

  const currentUserSkills = useMemo(() => {
    if (!Array.isArray(currentUser?.skills)) return [];
    return currentUser.skills.map((s) => String(s).trim()).filter(Boolean);
  }, [currentUser?.skills]);

  const currentUserSkillSet = useMemo(
    () => new Set(currentUserSkills.map((s) => s.toLowerCase())),
    [currentUserSkills]
  );

  const getFeed = useCallback(
    async (force = false) => {
      if (feed && !force) return;
      setIsRefreshing(true);
      setFetchError("");
      try {
        const response = await axios.get(BASE_URL + "/feed", {
          withCredentials: true,
        });
        const list = Array.isArray(response?.data?.data)
          ? response.data.data
          : [];
        dispatch(addFeed(list));
      } catch (error) {
        const message =
          error.response?.data?.message ||
          "Could not load developer feed. Check your connection and try again.";
        if (!feed) {
          setFetchError(message);
        } else {
          toast.error(message);
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [dispatch, feed]
  );

  useEffect(() => {
    getFeed();
  }, [getFeed]);

  // Top skills available in the current feed, prioritizing skills shared with the user.
  const availableSkills = useMemo(() => {
    if (!Array.isArray(feed) || feed.length === 0) return [];
    const counts = new Map();
    const displayNames = new Map();

    for (const dev of feed) {
      if (!Array.isArray(dev.skills)) continue;
      for (const raw of dev.skills) {
        const clean = String(raw).trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        counts.set(key, (counts.get(key) || 0) + 1);
        if (!displayNames.has(key)) displayNames.set(key, clean);
      }
    }

    return Array.from(counts.entries())
      .sort(([keyA, countA], [keyB, countB]) => {
        const matchA = currentUserSkillSet.has(keyA) ? 1 : 0;
        const matchB = currentUserSkillSet.has(keyB) ? 1 : 0;
        if (matchA !== matchB) return matchB - matchA;
        return countB - countA;
      })
      .slice(0, 8)
      .map(([key]) => displayNames.get(key));
  }, [feed, currentUserSkillSet]);

  const hasAnySharedMatch = useMemo(() => {
    if (!Array.isArray(feed) || currentUserSkillSet.size === 0) return false;
    return feed.some(
      (dev) =>
        Array.isArray(dev.skills) &&
        dev.skills.some((s) =>
          currentUserSkillSet.has(String(s).trim().toLowerCase())
        )
    );
  }, [feed, currentUserSkillSet]);

  const filteredFeed = useMemo(() => {
    if (!Array.isArray(feed)) return [];
    const q = searchQuery.trim().toLowerCase();

    return feed.filter((dev) => {
      const devSkills = Array.isArray(dev.skills)
        ? dev.skills.map((s) => String(s).trim()).filter(Boolean)
        : [];

      if (onlyMatchedSkills) {
        const sharesSkill = devSkills.some((s) =>
          currentUserSkillSet.has(s.toLowerCase())
        );
        if (!sharesSkill) return false;
      }

      if (
        selectedSkill !== "ALL" &&
        !devSkills.some((s) => s.toLowerCase() === selectedSkill.toLowerCase())
      ) {
        return false;
      }

      if (q) {
        const fullName = `${dev.firstName || ""} ${dev.lastName || ""}`.toLowerCase();
        const about = (dev.about || "").toLowerCase();
        const skillMatch = devSkills.some((s) => s.toLowerCase().includes(q));
        if (!fullName.includes(q) && !about.includes(q) && !skillMatch) {
          return false;
        }
      }

      return true;
    });
  }, [feed, searchQuery, selectedSkill, onlyMatchedSkills, currentUserSkillSet]);

  const hasActiveFilters =
    searchQuery.trim() !== "" || selectedSkill !== "ALL" || onlyMatchedSkills;

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedSkill("ALL");
    setOnlyMatchedSkills(false);
  };

  const handleActionStart = useCallback((status) => {
    setExitDirection(status === "interested" ? 1 : -1);
  }, []);

  const handleActionComplete = useCallback((status) => {
    setSessionStats((prev) => ({
      connected: prev.connected + (status === "interested" ? 1 : 0),
      passed: prev.passed + (status === "ignored" ? 1 : 0),
    }));
  }, []);

  if (!feed && fetchError) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 pt-24 pb-12">
        <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white/[0.03] border border-rose-500/25 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto mb-5">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Unable to Load Feed
          </h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-7">
            {fetchError}
          </p>
          <button
            type="button"
            onClick={() => getFeed(true)}
            disabled={isRefreshing}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-all disabled:opacity-60"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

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
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            No new developer profiles in your queue right now. Check back soon
            or message your existing connections.
          </p>

          {(sessionStats.connected > 0 || sessionStats.passed > 0) && (
            <div className="flex items-center justify-center gap-4 mb-6 text-xs font-mono text-slate-300 bg-white/[0.03] border border-white/10 rounded-2xl py-2.5 px-4">
              <span className="text-emerald-300">
                {sessionStats.connected} connected
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">
                {sessionStats.passed} skipped
              </span>
            </div>
          )}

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
    <div className="flex-1 flex flex-col items-center px-4 sm:px-6 pt-24 pb-12">
      {/* Discovery Header & Controls */}
      <div
        className={`w-full ${
          viewMode === "grid" ? "max-w-6xl" : "max-w-[440px]"
        } space-y-3 mb-6 transition-all`}
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-slate-300">
              Discover Queue
            </span>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-slate-300">
              {hasActiveFilters
                ? `${filteredFeed.length} of ${feed.length}`
                : `${feed.length} ${feed.length === 1 ? "profile" : "profiles"}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {(sessionStats.connected > 0 || sessionStats.passed > 0) && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                +{sessionStats.connected} sent
              </span>
            )}

            <button
              type="button"
              onClick={() => getFeed(true)}
              disabled={isRefreshing}
              aria-label="Refresh feed"
              title="Refresh feed"
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-all disabled:opacity-50"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>

            <div className="inline-flex rounded-xl bg-white/[0.04] border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("deck")}
                aria-label="Deck view"
                title="Swipe deck view"
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "deck"
                    ? "bg-indigo-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                title="Grid browse view"
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-indigo-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search developers by name, skill, or bio..."
            className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 focus:border-indigo-400/60 focus:outline-none text-sm text-white placeholder:text-slate-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Skill Filter Pills */}
        {(availableSkills.length > 0 || hasAnySharedMatch) && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedSkill("ALL");
                setOnlyMatchedSkills(false);
              }}
              className={`shrink-0 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                selectedSkill === "ALL" && !onlyMatchedSkills
                  ? "bg-indigo-500 text-white border-indigo-400"
                  : "bg-white/[0.04] text-slate-300 border-white/10 hover:border-white/25"
              }`}
            >
              All
            </button>

            {hasAnySharedMatch && (
              <button
                type="button"
                onClick={() => setOnlyMatchedSkills((prev) => !prev)}
                className={`shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                  onlyMatchedSkills
                    ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/50"
                    : "bg-white/[0.04] text-emerald-300/90 border-white/10 hover:border-emerald-400/35"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Shared Skills</span>
              </button>
            )}

            {availableSkills.map((skill) => {
              const active =
                selectedSkill.toLowerCase() === skill.toLowerCase();
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() =>
                    setSelectedSkill(active ? "ALL" : skill)
                  }
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-mono border transition-all ${
                    active
                      ? "bg-indigo-500/25 text-indigo-200 border-indigo-400/50"
                      : "bg-white/[0.04] text-slate-300 border-white/10 hover:border-white/25"
                  }`}
                >
                  {skill}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Empty Filter State */}
      {filteredFeed.length === 0 ? (
        <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl mt-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Search className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">
            No matching developers
          </h2>
          <p className="text-slate-400 text-sm mb-6">
            Try clearing your search or choosing a different skill filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-all"
          >
            <X className="w-4 h-4" />
            <span>Clear Filters</span>
          </button>
        </div>
      ) : viewMode === "deck" ? (
        /* Stacked Card Deck */
        <div className="relative w-full max-w-[380px]">
          {filteredFeed.length > 2 && (
            <div
              aria-hidden="true"
              className="absolute inset-x-5 top-5 h-[540px] sm:h-[580px] rounded-3xl bg-[#0b1220] border border-white/10 opacity-35 scale-[0.91] pointer-events-none"
            />
          )}

          {filteredFeed.length > 1 && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 pointer-events-none scale-[0.95] translate-y-3 opacity-55"
            >
              <FeedCard
                key={`preview-${filteredFeed[1]._id}`}
                user={filteredFeed[1]}
                showActions={false}
                isTopCard={false}
              />
            </div>
          )}

          <div className="relative z-10">
            <AnimatePresence mode="wait" custom={exitDirection}>
              <FeedCard
                key={filteredFeed[0]._id}
                user={filteredFeed[0]}
                isTopCard={true}
                sharedSkills={currentUserSkills}
                exitDirection={exitDirection}
                onActionStart={handleActionStart}
                onActionComplete={handleActionComplete}
              />
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* Grid Browse View */
        <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFeed.map((dev) => (
            <FeedCard
              key={dev._id}
              user={dev}
              compact={true}
              sharedSkills={currentUserSkills}
              onActionComplete={handleActionComplete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Feed;
