import { Link } from "react-router-dom";
import { FiGithub, FiTwitter, FiLinkedin } from "react-icons/fi";
import logo from "../assets/logo2.png";

const Footer = () => {
  return (
    <footer className="border-t border-white/10 bg-[#050810]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src={logo} alt="SearchDev" className="w-7 h-7 object-contain" />
            <span className="font-semibold text-white">SearchDev</span>
            <span className="text-slate-500 text-sm">
              © {new Date().getFullYear()} All rights reserved.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
            <Link to="/feed" className="hover:text-white transition-colors">
              Discover
            </Link>
            <Link to="/connections" className="hover:text-white transition-colors">
              Connections
            </Link>
            <Link to="/requests" className="hover:text-white transition-colors">
              Requests
            </Link>
            <Link to="/profile" className="hover:text-white transition-colors">
              Profile
            </Link>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="p-2 rounded-lg hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <FiGithub className="w-4 h-4" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
              className="p-2 rounded-lg hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <FiTwitter className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="p-2 rounded-lg hover:bg-white/[0.06] hover:text-white transition-colors"
            >
              <FiLinkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
