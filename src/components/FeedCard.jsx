import { useCallback, useEffect, useMemo, useState } from "react";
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
import {
  CheckCircle2,
  Heart,
  Info,
  Loader2,
  Sparkles,
  User,
  X,
} from "lucide-react";

const cardVariants = {
  initial: { scale: 0.96, opacity: 0, y: 12 },
  animate: {
    scale: 1,
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 24 },
  },
  exit: (dir = 1) => ({
    x: dir * 420,
    rotate: dir * 16,
    opacity: 0,
    transition: { duration: 0.24, ease: "easeIn" },
  }),
};

const FeedCard = ({
  user = {},
  showActions = true,
  isTopCard = true,
  sharedSkills = [],
  onActionStart,
  onActionComplete,
  compact = false,
  exitDirection = 1,
}) => {
  const { _id, firstName, lastName, photoURL, age, gender, about, skills } = user;
  const dispatch = useDispatch();
  const [showInfo, setShowInfo] = useState(false);
  const [submittingStatus, setSubmittingStatus] = useState(null);
  const [imgError, setImgError] = useState(false);

  const isSubmitting = Boolean(submittingStatus);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-14, 14]);
  const likeOpacity = useTransform(x, [35, 130], [0, 1]);
  const nopeOpacity = useTransform(x, [-130, -35], [1, 0]);

  useEffect(() => {
    setImgError(false);
    setShowInfo(false);
    x.set(0);
  }, [_id, photoURL, x]);

  const sharedSet = useMemo(
    () => new Set(sharedSkills.map((s) => s.toLowerCase())),
    [sharedSkills]
  );

  const skillList = useMemo(() => {
    if (!Array.isArray(skills)) return [];
    const cleaned = skills.map((s) => String(s).trim()).filter(Boolean);
    // Show shared skills first on the card so matches are immediately visible.
    return [...cleaned].sort((a, b) => {
      const aMatch = sharedSet.has(a.toLowerCase()) ? 0 : 1;
      const bMatch = sharedSet.has(b.toLowerCase()) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [skills, sharedSet]);

  const sharedCount = useMemo(
    () => skillList.filter((s) => sharedSet.has(s.toLowerCase())).length,
    [skillList, sharedSet]
  );

  const handleSendRequest = useCallback(
    async (status, targetId) => {
      if (!targetId || isSubmitting) return;
      onActionStart?.(status);
      setSubmittingStatus(status);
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
        onActionComplete?.(status, targetId);
        dispatch(removeUserFromFeed(targetId));
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Could not process action. Try again."
        );
        x.set(0);
      } finally {
        setSubmittingStatus(null);
      }
    },
    [dispatch, firstName, isSubmitting, onActionComplete, onActionStart, x]
  );

  useEffect(() => {
    if (!showActions || !isTopCard || compact) return;

    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }
      if (e.key === "Escape" && showInfo) {
        setShowInfo(false);
        return;
      }
      if ((e.key === "ArrowUp" || e.key.toLowerCase() === "i") && !showInfo) {
        e.preventDefault();
        setShowInfo(true);
        return;
      }
      if (showInfo) return;

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleSendRequest("ignored", _id);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleSendRequest("interested", _id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showActions, isTopCard, compact, showInfo, _id, handleSendRequest]);

  const handleDragEnd = (_, info) => {
    if (!showActions || !isTopCard || isSubmitting) return;
    if (info.offset.x > 110 || info.velocity.x > 550) {
      handleSendRequest("interested", _id);
    } else if (info.offset.x < -110 || info.velocity.x < -550) {
      handleSendRequest("ignored", _id);
    }
  };

  const renderSkillChips = (limit) => {
    const visible = limit ? skillList.slice(0, limit) : skillList;
    const extraCount = limit ? Math.max(0, skillList.length - limit) : 0;

    return (
      <>
        {visible.map((skill, idx) => {
          const isShared = sharedSet.has(skill.toLowerCase());
          return (
            <span
              key={`${skill}-${idx}`}
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono border ${
                isShared
                  ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                  : "bg-indigo-500/20 text-indigo-200 border-indigo-400/25"
              }`}
            >
              {isShared && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
              {skill}
            </span>
          );
        })}
        {extraCount > 0 && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-mono bg-white/10 text-slate-300 border border-white/15">
            +{extraCount}
          </span>
        )}
      </>
    );
  };

  const detailModal = showInfo && (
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
          <div className="flex items-baseline justify-between gap-3 flex-wrap mb-3">
            <div className="flex items-baseline gap-3">
              <h2 className="text-3xl font-bold text-white">
                {firstName} {lastName}
              </h2>
              {age && (
                <span className="text-xl font-mono text-indigo-300">
                  {age}
                </span>
              )}
            </div>
            {showActions && sharedCount > 0 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                <Sparkles className="w-3.5 h-3.5" />
                {sharedCount} shared {sharedCount === 1 ? "skill" : "skills"}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {gender && (
              <span className="px-3 py-1 rounded-full text-xs font-medium capitalize bg-white/[0.06] border border-white/10 text-slate-200">
                {gender}
              </span>
            )}
            {skillList.length > 0 ? (
              renderSkillChips()
            ) : (
              <span className="text-xs text-slate-500 font-mono">
                No skills listed
              </span>
            )}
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
                className="flex-1 py-3 rounded-xl border border-rose-500/40 text-rose-400 font-semibold hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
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
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-semibold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
              >
                <Heart className="w-4 h-4 fill-current" />
                <span>Connect</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (compact) {
    return (
      <>
        <div className="group rounded-3xl bg-[#0f172a]/90 border border-white/10 hover:border-indigo-400/35 overflow-hidden flex flex-col shadow-xl shadow-black/40 transition-all duration-200">
          <div className="relative h-56 overflow-hidden bg-slate-900">
            {photoURL && !imgError ? (
              <img
                src={photoURL}
                alt={`${firstName || "Developer"}'s Profile`}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center mb-2">
                  <User className="w-8 h-8 text-slate-500" />
                </div>
                <span className="text-slate-400 text-xs">No Photo</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-black/25" />

            {sharedCount > 0 && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-emerald-200">
                <Sparkles className="w-3 h-3" />
                {sharedCount} match{sharedCount > 1 ? "es" : ""}
              </span>
            )}

            <button
              type="button"
              onClick={() => setShowInfo(true)}
              aria-label="View full profile"
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 flex-1 flex flex-col">
            <div className="flex items-baseline justify-between gap-2 mb-2">
              <h3 className="text-lg font-bold text-white truncate">
                {firstName || "Developer"} {lastName || ""}
              </h3>
              {age && (
                <span className="text-sm font-mono text-indigo-300 shrink-0">
                  {age}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {gender && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] capitalize bg-white/10 text-slate-200 border border-white/10">
                  {gender}
                </span>
              )}
              {renderSkillChips(3)}
            </div>

            <p className="text-xs sm:text-sm text-slate-400 line-clamp-2 mb-5 flex-1">
              {about || "No bio added yet."}
            </p>

            {showActions && (
              <div className="flex items-center gap-2.5 pt-3 border-t border-white/10">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSendRequest("ignored", _id)}
                  className="flex-1 py-2.5 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 border border-white/10 hover:border-rose-400/40 text-slate-300 hover:text-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  {submittingStatus === "ignored" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  <span>Pass</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSendRequest("interested", _id)}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-500/35 hover:border-emerald-400 text-emerald-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                >
                  {submittingStatus === "interested" ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Heart className="w-4 h-4" />
                  )}
                  <span>Connect</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {detailModal}
      </>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center">
      {/* Main Card Container */}
      <motion.div
        custom={exitDirection}
        style={showActions && isTopCard ? { x, rotate } : undefined}
        drag={showActions && isTopCard && !isSubmitting ? "x" : false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.75}
        onDragEnd={handleDragEnd}
        variants={cardVariants}
        initial={isTopCard ? "initial" : false}
        animate="animate"
        exit="exit"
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

        {/* Shared Skills Match Pill */}
        {showActions && isTopCard && sharedCount > 0 && (
          <div className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/35 text-emerald-200 text-xs font-mono">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>
              {sharedCount} shared {sharedCount === 1 ? "skill" : "skills"}
            </span>
          </div>
        )}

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
            {renderSkillChips(3)}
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
                {submittingStatus === "ignored" ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <X className="w-6 h-6 transition-transform group-hover:rotate-90" />
                )}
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
                {submittingStatus === "interested" ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Heart className="w-6 h-6 fill-current/20 group-hover:fill-current transition-all" />
                )}
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Keyboard Hints */}
      {showActions && isTopCard && (
        <div className="hidden sm:flex items-center gap-3 mt-4 text-xs text-slate-500 font-mono">
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-slate-300">
              ←
            </kbd>{" "}
            Pass
          </span>
          <span>•</span>
          <span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-slate-300">
              ↑
            </kbd>{" "}
            Details
          </span>
          <span>•</span>
          <span>
            Connect{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-slate-300">
              →
            </kbd>
          </span>
        </div>
      )}

      {detailModal}
    </div>
  );
};

export default FeedCard;
