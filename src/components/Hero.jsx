import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Code2,
  Heart,
  MessageSquareCode,
  Sparkles,
  Terminal,
  Users,
  X,
  Zap,
} from "lucide-react";
import Footer from "./Footer";

function Hero() {
  const user = useSelector((store) => store.user);

  const features = [
    {
      icon: Sparkles,
      title: "Curated Developer Feed",
      description:
        "Browse developers by background, bio, and interests in a distraction-free swipe interface.",
      accent: "from-indigo-500/20 to-indigo-500/5 text-indigo-400 border-indigo-500/20",
    },
    {
      icon: Users,
      title: "Mutual Connections",
      description:
        "Send connection requests, review incoming invites, and grow your trusted engineering circle.",
      accent: "from-violet-500/20 to-violet-500/5 text-violet-400 border-violet-500/20",
    },
    {
      icon: MessageSquareCode,
      title: "Real-Time Messaging",
      description:
        "Jump straight into instant 1-on-1 chat with your connections to plan hacks, startups, or pair sessions.",
      accent: "from-emerald-500/20 to-emerald-500/5 text-emerald-400 border-emerald-500/20",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-28 overflow-hidden">
        {/* Background Grid + Glow */}
        <div className="absolute inset-0 bg-grid-white/[0.03] pointer-events-none" />
        <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-indigo-500/15 blur-[130px] rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/25 text-indigo-300 text-xs sm:text-sm font-medium mb-6">
                <Terminal className="w-3.5 h-3.5" />
                <span>The network for builders, hackers &amp; engineers</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08]">
                Meet developers who{" "}
                <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  ship like you.
                </span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                SearchDev connects curious engineers, indie makers, and tech
                enthusiasts. Discover collaborators for your next weekend build,
                find a mentor, or spark conversations that turn into products.
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <Link
                  to={user ? "/feed" : "/signup"}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white font-semibold text-base shadow-xl shadow-indigo-500/25 transition-all hover:-translate-y-0.5"
                >
                  <span>{user ? "Open Discover Feed" : "Create Free Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {user ? (
                  <Link
                    to="/connections"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white font-semibold text-base transition-all"
                  >
                    <Users className="w-4 h-4 text-indigo-400" />
                    <span>View Connections</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white font-semibold text-base transition-all"
                  >
                    <span>Sign In</span>
                  </Link>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-400 font-mono">
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Instant socket chat
                </span>
                <span className="flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-indigo-400" />
                  Swipe &amp; match workflow
                </span>
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Custom dev profiles
                </span>
              </div>
            </div>

            {/* Right Visual Mock Deck */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-[340px] sm:max-w-[360px]">
                {/* Back Card */}
                <div className="absolute inset-0 translate-x-4 translate-y-4 rotate-3 rounded-3xl bg-slate-900/80 border border-white/10 shadow-2xl" />

                {/* Front Preview Card */}
                <div className="relative rounded-3xl overflow-hidden bg-[#0f172a] border border-white/15 shadow-2xl shadow-indigo-950/50 animate-float-slow">
                  <div className="relative h-72 overflow-hidden">
                    <img
                      src="https://res.cloudinary.com/sumit76/image/upload/v1736062131/pexels-esan-2085998_triuwd.jpg"
                      alt="Developer workspace"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent" />

                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-mono text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Open to collaborate
                    </div>
                  </div>

                  <div className="p-6 -mt-12 relative">
                    <div className="flex items-baseline justify-between">
                      <h3 className="text-2xl font-bold text-white">
                        Aarav Mehta
                      </h3>
                      <span className="text-sm font-mono text-indigo-300 bg-indigo-500/15 px-2.5 py-0.5 rounded-full border border-indigo-500/25">
                        24 yrs
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Full-stack TypeScript &amp; Rust builder. Looking for a
                      design-minded co-founder for AI dev tools.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[11px]">
                      <span className="px-2.5 py-1 rounded-md bg-white/[0.06] text-slate-200 border border-white/10">
                        React
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white/[0.06] text-slate-200 border border-white/10">
                        Node.js
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-white/[0.06] text-slate-200 border border-white/10">
                        WebSockets
                      </span>
                    </div>

                    <div className="mt-6 flex items-center justify-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                        <X className="w-5 h-5" />
                      </div>
                      <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Heart className="w-5 h-5 fill-current" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="py-20 border-t border-white/10 bg-black/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="font-mono text-xs uppercase tracking-widest text-indigo-400 mb-2">
              How it works
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              From discovery to shipping together
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all hover:-translate-y-1"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br border flex items-center justify-center mb-5 ${feature.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Hero;
