import { useEffect, useState } from "react";
import { BASE_URL } from "@/utils/constants";
import { removeUserFromFeed } from "@/utils/feedSlice";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import axios from "axios";
import {
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { Heart, Info, Sparkles, User, X } from "lucide-react";

const FeedCard = ({ user = {}, showActions = true, isTopCard = true }) => {
  const { _id, firstName, lastName, photoURL, age, gender, about, skills } = user;
  const dispatch = useDispatch();
  const [showInfo, setShowInfo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [35, 130], [0, 1]);
  const nopeOpacity = useTransform(x, [-130, -35], [1, 0]);

  useEffect(() => {
    setImgError(false);
    x.set(0);
  }, [_id, photoURL, x]);

  const handleSendRequest = async (status, targetId) => {
    if (!targetId || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await axios.post(
        `${BASE_URL}/request/send/${status}/${targetId}`,
        {},
        { withCredentials: true }
      );

      if (status === "interested") {
        toast.success(`Connection request sent to ${firstName || "developer"}!`);
      } else if (status === "ignored") {
        toast(`Skipped ${firstName || "profile"}`, { icon: "👋" });
      }
      dispatch(removeUserFromFeed(targetId));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Could not process action. Try again."
      );
      x.set(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!showActions || !isTopCard) return;

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }
      if (e.key === "Escape" && showInfo) {
        setShowInfo(false);
        return;
      }
      if (showInfo) return;

      if (e.key === "ArrowLeft") {
        handleSendRequest("ignored", _id);
      } else if (e.key === "ArrowRight") {
        handleSendRequest("interested", _id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showActions, isTopCard, showInfo, _id, isSubmitting]);

  const handleDragEnd = (_, info) => {
    if (!showActions || !isTopCard || isSubmitting) return;
    if (info.offset.x > 110) {
      handleSendRequest("interested", _id);
    } else if (info.offset.x < -110) {
      handleSendRequest("ignored", _id);
    }
  };

  const skillList = Array.isArray(skills) ? skills.filter(Boolean) : [];

  return (
    <div className="w-full flex flex-col items-center justify-center">
      {/* Main Card Container */}
      <motion.div
        style={showActions && isTopCard ? { x, rotate } : undefined}
        drag={showActions && isTopCard && !isSubmitting ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.75}
        onDragEnd={handleDragEnd}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className={`relative w-full max-w-[380px] h-[540px] sm:h-[580px] bg-[#0f172a] rounded-3xl border border-white/15 shadow-2xl shadow-black/70 overflow-hidden select-none ${
          showActions && isTopCard ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {/* Swipe Stamps */}
        {showActions && isTopCard && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-7 left-6 z-30 pointer-events-none px-4 py-1.5 rounded-xl border-2 border-emerald-400 bg-emerald-500/20 backdrop-blur-md -rotate-12"
            >
              <span className="text-emerald-300 font-extrabold tracking-widest text-lg uppercase">
                Connect
              </span>
            </motion.div>

            <motion.div
              style={{ opacity: nopeOpacity }}
              className="absolute top-7 right-6 z-30 pointer-events-none px-4 py-1.5 rounded-xl border-2 border-rose-400 bg-rose-500/20 backdrop-blur-md rotate-12"
            >
              <span className="text-rose-300 font-extrabold tracking-widest text-lg uppercase">
                Pass
              </span>
            </motion.div>
          </>
        )}

        {/* Full Height Photo */}
        <div className="absolute inset-0 w-full h-full">
          {photoURL && !imgError ? (
            <img
              src={photoURL}
              alt={`${firstName || "Developer"}'s Profile`}
              onError={() => setImgError(true)}
              draggable={false}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center mb-3">
                <User className="w-12 h-12 text-slate-500" />
              </div>
              <span className="text-slate-400 text-sm font-medium">
                No Profile Photo
              </span>
            </div>
          )}

          {/* Smooth Legibility Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/55 to-transparent" />
        </div>

        {/* Top Info Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowInfo(true);
          }}
          aria-label="View full profile"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all hover:scale-105"
        >
          <Info className="w-4 h-4" />
        </button>

        {/* Bottom Content Overlay */}
        <div
          className={`absolute bottom-0 left-0 right-0 z-10 p-6 ${
            showActions ? "pb-24" : "pb-6"
          }`}
        >
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight drop-shadow">
              {firstName || "Developer"} {lastName || ""}
            </h2>
            {age && (
              <span className="text-lg font-mono font-medium text-indigo-300">
                {age}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            {gender && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize bg-white/15 backdrop-blur-md text-slate-100 border border-white/15">
                {gender}
              </span>
            )}
            {skillList.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/20 text-indigo-200 border border-indigo-400/25"
              >
                {skill}
              </span>
            ))}
          </div>

          {about && (
            <p className="mt-3 text-sm text-slate-200/90 leading-relaxed line-clamp-3">
              {about}
            </p>
          )}
        </div>

        {/* Action Buttons Bar */}
        {showActions && (
          <div className="absolute bottom-5 inset-x-0 z-20 px-6">
            <div className="flex items-center justify-center gap-5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSendRequest("ignored", _id)}
                aria-label="Pass"
                className="group w-14 h-14 rounded-full bg-[#0b1120]/90 backdrop-blur-md border border-rose-500/40 hover:border-rose-400 hover:bg-rose-500 text-rose-400 hover:text-white flex items-center justify-center shadow-lg shadow-black/40 transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50"
              >
                <X className="w-6 h-6 transition-transform group-hover:rotate-90" />
              </button>

              <button
                type="button"
                onClick={() => setShowInfo(true)}
                aria-label="View profile details"
                className="w-11 h-11 rounded-full bg-[#0b1120]/90 backdrop-blur-md border border-white/20 hover:border-indigo-400 hover:bg-indigo-500/20 text-slate-200 hover:text-white flex items-center justify-center shadow-lg shadow-black/40 transition-all duration-200 hover:scale-105 active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-indigo-400" />
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSendRequest("interested", _id)}
                aria-label="Connect"
                className="group w-14 h-14 rounded-full bg-[#0b1120]/90 backdrop-blur-md border border-emerald-500/40 hover:border-emerald-400 hover:bg-emerald-500 text-emerald-400 hover:text-white flex items-center justify-center shadow-lg shadow-black/40 transition-all duration-200 hover:scale-110 active:scale-95 disabled:opacity-50"
              >
                <Heart className="w-6 h-6 fill-current/20 group-hover:fill-current transition-all" />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Keyboard Hints */}
      {showActions && isTopCard && (
        <div className="hidden sm:flex items-center gap-4 mt-4 text-xs text-slate-500 font-mono">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-slate-300">
              ←
            </kbd>{" "}
            Pass
          </span>
          <span>•</span>
          <span>Drag card or tap</span>
          <span>•</span>
          <span>
            Connect{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-slate-300">
              →
            </kbd>
          </span>
        </div>
      )}

      {/* Profile Detail Modal */}
      {showInfo && (
        <div
          onClick={() => setShowInfo(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg bg-[#0d1424] rounded-3xl shadow-2xl border border-white/15 overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center border border-white/15 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative h-72 sm:h-80">
              {photoURL && !imgError ? (
                <img
                  src={photoURL}
                  alt={firstName || "Developer"}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                  <User className="w-16 h-16 text-slate-500" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-[#0d1424]/25 to-transparent" />
            </div>

            <div className="p-6 sm:p-8 -mt-16 relative">
              <div className="flex items-baseline gap-3 mb-3">
                <h2 className="text-3xl font-bold text-white">
                  {firstName} {lastName}
                </h2>
                {age && (
                  <span className="text-xl font-mono text-indigo-300">
                    {age}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {gender && (
                  <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-white/[0.06] border border-white/10 text-slate-200">
                    {gender}
                  </span>
                )}
                {skillList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/15 border border-indigo-500/25 text-indigo-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  About
                </h3>
                <p className="text-slate-200 leading-relaxed text-sm sm:text-base whitespace-pre-line">
                  {about || "This developer hasn't added a bio yet."}
                </p>
              </div>

              {showActions && (
                <div className="flex gap-3 mt-8 pt-6 border-t border-white/10">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      handleSendRequest("ignored", _id);
                      setShowInfo(false);
                    }}
                    className="flex-1 py-3 rounded-xl border border-rose-500/40 text-rose-400 font-semibold hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <X className="w-4 h-4" />
                    <span>Pass</span>
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      handleSendRequest("interested", _id);
                      setShowInfo(false);
                    }}
                    className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                    <span>Connect</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedCard;
