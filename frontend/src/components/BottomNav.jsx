
import { Link, useLocation } from "react-router-dom";
import { FaHome, FaUser, FaUsers } from "react-icons/fa";
import { MdOutlineHandshake } from "react-icons/md";

export default function BottomNav() {
  const location = useLocation();

  const linkClass = (path) =>
    `flex flex-col items-center justify-center gap-1 min-w-0 flex-1 py-2 transition-colors ${
      location.pathname === path
        ? "text-blue-600"
        : "text-gray-500 hover:text-blue-500"
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-[68px] bg-white border-t border-gray-200 shadow-lg flex items-center justify-around px-2 z-40">

      <Link to="/home" className={linkClass("/home")}>
        <FaHome className="text-xl" />
        <span className="text-xs font-medium">Home</span>
      </Link>

      <Link to="/matches" className={linkClass("/matches")}>
        <MdOutlineHandshake className="text-xl" />
        <span className="text-xs font-medium">Matches</span>
      </Link>

      <Link to="/my-connections" className={linkClass("/my-connections")}>
        <FaUsers className="text-xl" />
        <span className="text-xs font-medium">Connections</span>
      </Link>

      <Link to="/profile" className={linkClass("/profile")}>
        <FaUser className="text-xl" />
        <span className="text-xs font-medium">Profile</span>
      </Link>

    </nav>
  );
}
