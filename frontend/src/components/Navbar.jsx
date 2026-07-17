import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, User, LogOut } from "lucide-react";
import { navbarStyles } from "../assets/dummyStyles";

const Navbar = ({ user, onLogout, pageTitle }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout();
    navigate("/login");
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className={navbarStyles.header}>
      <div className={navbarStyles.container}>
        {/* Left Side: Page Title */}
        <div className="flex items-center">
          <h2 className="text-xl font-bold text-gray-800 lg:ml-2">{pageTitle}</h2>
        </div>

        {/* Right Side: User Menu */}
        <div className={navbarStyles.userContainer} ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={navbarStyles.userButton}
          >
            <div className="relative">
              <div className={navbarStyles.userAvatar}>
                {userInitial}
              </div>
              <span className={navbarStyles.statusIndicator}></span>
            </div>
            <div className={navbarStyles.userTextContainer}>
              <p className={navbarStyles.userName}>{user?.name || "User"}</p>
              <p className={navbarStyles.userEmail}>{user?.email || ""}</p>
            </div>
            <ChevronDown className={navbarStyles.chevronIcon(menuOpen)} />
          </button>

          {/* Dropdown Menu */}
          {menuOpen && (
            <div className={navbarStyles.dropdownMenu}>
              <div className={navbarStyles.dropdownHeader}>
                <div className="flex items-center gap-3">
                  <div className={navbarStyles.dropdownAvatar}>
                    {userInitial}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800">{user?.name || "User"}</h4>
                    <p className="text-xs text-gray-500 truncate max-w-[150px]">{user?.email || ""}</p>
                  </div>
                </div>
              </div>

              <div className={navbarStyles.menuItemContainer}>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className={navbarStyles.menuItem}
                >
                  <User size={16} />
                  <span>My Profile</span>
                </Link>
              </div>

              <div className={navbarStyles.menuItemBorder}>
                <button
                  onClick={handleLogout}
                  className={navbarStyles.logoutButton}
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;