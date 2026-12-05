import { addConnection } from "@/utils/connectionSlice";
import { BASE_URL } from "@/utils/constants";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  Compass,
  Eye,
  MessageSquare,
  Search,
  User,
  Users,
  X,
} from "lucide-react";

const Connections = () => {
  const dispatch = useDispatch();
  const connection = useSelector((store) => store.connection);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchConnections = async () => {
    try {
      const response = await axios.get(BASE_URL + "/user/connections", {
        withCredentials: true,
      });
      dispatch(addConnection(response?.data?.data || []));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="h-9 w-56 bg-white/10 rounded-xl animate-pulse mb-3" />
        <div className="h-4 w-72 bg-white/10 rounded-lg animate-pulse mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white/[0.03] border border-white/10 overflow-hidden animate-pulse"
            >
              <div className="h-56 bg-white/10" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-36 bg-white/10 rounded" />
                <div className="h-4 w-full bg-white/10 rounded" />
                <div className="h-10 w-full bg-white/10 rounded-xl mt-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!connection || connection.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 pt-24 pb-12">
        <div className="max-w-md w-full text-center p-8 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 flex items-center justify-center mx-auto mb-5">
            <Users className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">
            No Connections Yet
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-7">
            Start swiping in the Discover feed to match with developers and
            start collaborating.
          </p>
          <Link
            to="/feed"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>Discover Developers</span>
          </Link>
        </div>
      </div>
    );
  }

  const filteredConnections = connection.filter((conn) => {
    const fullName = `${conn.firstName || ""} ${conn.lastName || ""}`.toLowerCase();
    const about = (conn.about || "").toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    return !q || fullName.includes(q) || about.includes(q);
  });

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-14">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-400 mb-1">
            Your Network
          </p>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Connections
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
              {connection.length}
            </span>
          </div>
          <p className="text-slate-400 text-sm mt-1">
            Developers you&apos;ve matched with. Start a conversation anytime.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or bio..."
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 transition-all"
          />
        </div>
      </div>

      {/* Connections Grid */}
      {filteredConnections.length === 0 ? (
        <div className="text-center py-16 rounded-3xl bg-white/[0.02] border border-white/10">
          <p className="text-slate-300 font-medium">
            No connections match &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-3 text-sm text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredConnections.map((conn, index) => (
            <div
              key={conn._id || index}
              style={{ animationDelay: `${index * 60}ms` }}
              className="group flex flex-col rounded-3xl bg-[#0d1424]/90 border border-white/10 hover:border-indigo-500/40 overflow-hidden shadow-xl shadow-black/40 transition-all duration-300 hover:-translate-y-1 animate-fade-in-up"
            >
              {/* Photo */}
              <div className="relative h-56 overflow-hidden bg-slate-800">
                {conn.photoURL ? (
                  <img
                    src={conn.photoURL}
                    alt={`${conn.firstName}'s Photo`}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
                    <User className="w-12 h-12 text-slate-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-transparent to-transparent" />

                <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Connected
                </span>
              </div>

              {/* Info */}
              <div className="flex-1 flex flex-col p-5 pt-2">
                <div className="flex items-baseline justify-between gap-2 mb-1">
                  <h3 className="text-lg font-bold text-white truncate">
                    {conn.firstName || "Unknown"} {conn.lastName || ""}
                  </h3>
                  {conn.age && (
                    <span className="text-xs font-mono text-slate-300 bg-white/[0.06] px-2 py-0.5 rounded-full border border-white/10 shrink-0">
                      {conn.age}y
                    </span>
                  )}
                </div>

                {conn.gender && (
                  <p className="text-xs text-indigo-300/90 capitalize mb-2.5">
                    {conn.gender}
                  </p>
                )}

                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2 mb-5 flex-1">
                  {conn.about || "No bio added yet."}
                </p>

                {/* Actions */}
                <div className="flex gap-2.5 pt-2 border-t border-white/10">
                  <Link
                    to={"/chat/" + conn._id}
                    className="flex-1 h-10 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Message</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSelectedUser(conn)}
                    aria-label={`View ${conn.firstName}'s profile`}
                    className="w-10 h-10 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile Detail Modal */}
      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-[#0d1424] rounded-3xl border border-white/15 shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSelectedUser(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center border border-white/15"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative h-64 bg-slate-800">
              {selectedUser.photoURL ? (
                <img
                  src={selectedUser.photoURL}
                  alt={selectedUser.firstName}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <User className="w-14 h-14 text-slate-500" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1424] via-transparent to-transparent" />
            </div>

            <div className="p-6 -mt-12 relative">
              <div className="flex items-baseline gap-2.5 mb-2">
                <h2 className="text-2xl font-bold text-white">
                  {selectedUser.firstName} {selectedUser.lastName}
                </h2>
                {selectedUser.age && (
                  <span className="text-lg font-mono text-indigo-300">
                    {selectedUser.age}
                  </span>
                )}
              </div>

              {selectedUser.gender && (
                <span className="inline-block px-3 py-1 rounded-full text-xs capitalize bg-white/[0.06] border border-white/10 text-slate-200 mb-4">
                  {selectedUser.gender}
                </span>
              )}

              <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line mb-6">
                {selectedUser.about || "No bio available."}
              </p>

              <Link
                to={"/chat/" + selectedUser._id}
                className="w-full h-11 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send a Message</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Connections;
