import { useState, useEffect, useRef } from "react";
import { FaHome, FaFileAlt, FaCog, FaBars, FaEye } from "react-icons/fa";
import { NavLink } from "react-router-dom";

const sideBarItems = [
  { text: "Dashboard", icon: <FaHome />, path: "/" },
  { text: "Resumes", icon: <FaFileAlt />, path: "/resume" },
  { text: "Watch Page", icon: <FaEye />, path: "/WatchPage" },
  { text: "Settings", icon: <FaCog />, path: "/setting" },
];

function Sidebar() {
  const [open, setOpen] = useState(false);
  const sidebarRef = useRef();

  // ✅ Click outside → close sidebar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        open &&
        sidebarRef.current &&
        !sidebarRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  return (
    <div
      ref={sidebarRef}
      className={`fixed top-0 left-0 z-20 h-screen
  flex flex-col justify-between
  ${open ? "w-[220px]" : "w-[72px]"}
  px-3 py-5
  bg-white/95 backdrop-blur-md
  border-r border-gray-200
  shadow-sm
  transition-all duration-300`}
    >
      {/* TOP */}
      <div>
        {/* Toggle */}
        <button
          onClick={() => setOpen(!open)}
          className="mb-6 p-2 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-800 transition"
        >
          <FaBars className="text-lg" />
        </button>

        {/* LOGO */}
        <div className="flex items-center gap-3 px-2 mb-8">
          {/* Logo Box */}
          <div
            className="bg-blue-600 text-white
        min-w-[36px] h-9
        flex items-center justify-center
        rounded-xl font-bold shadow-sm"
          >
            AI
          </div>

          {/* Text */}
          <div
            className={`overflow-hidden transition-all duration-300 ${
              open ? "opacity-100 w-auto" : "opacity-0 w-0"
            }`}
          >
            <h1 className="font-semibold text-gray-800 leading-none">
              Recruiter
            </h1>

            <p className="text-xs text-gray-400 mt-0.5">Resume Organizer</p>
          </div>
        </div>

        {/* MENU */}
        <div className="flex flex-col gap-1">
          {sideBarItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) =>
                `group relative flex items-center
            gap-3 px-3 py-2.5 rounded-xl
            transition-all duration-200
            ${
              isActive
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-800"
            }`
              }
            >
              {/* Icon */}
              <span className="text-lg shrink-0">{item.icon}</span>

              {/* Text */}
              <span
                className={`text-sm whitespace-nowrap transition-all duration-300 ${
                  open ? "opacity-100" : "opacity-0 hidden"
                }`}
              >
                {item.text}
              </span>

              {/* Tooltip */}
              {!open && (
                <div
                  className="absolute left-14
              bg-gray-900 text-white text-xs
              px-2 py-1 rounded-md
              opacity-0 group-hover:opacity-100
              pointer-events-none
              transition"
                >
                  {item.text}
                </div>
              )}
            </NavLink>
          ))}
        </div>
      </div>

      {/* BOTTOM */}
      <div
        className={`px-2 transition-all duration-300 ${
          open ? "opacity-100" : "opacity-0 hidden"
        }`}
      >
        <div className="border-t border-gray-100 pt-4">
          <p className="text-xs text-gray-400">© 2026 AI Recruiter</p>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
