import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, ArrowUp, ArrowDown, User, LogOut, Menu, X, Wallet } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { sidebarStyles, cn } from "../assets/dummyStyles";

const MENU_ITEMS = [
  { text: "Dashboard", path: "/", icon: <Home size={20} /> },
  { text: "Income", path: "/income", icon: <ArrowUp size={20} /> },
  { text: "Expenses", path: "/expense", icon: <ArrowDown size={20} /> },
  { text: "Profile", path: "/profile", icon: <User size={20} /> },
];

const Sidebar = ({ collapsed, setCollapsed, onLogout }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHover, setActiveHover] = useState(null);
  const { pathname } = useLocation();
  const sidebarRef = useRef(null);

  const isCollapsed = collapsed;

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileOpen && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileOpen]);

  const renderMenuItem = ({ text, path, icon }) => {
    const isActive = pathname === path;
    return (
      <motion.li key={text} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="list-none">
        <Link
          to={path}
          className={cn(
            sidebarStyles.menuItem.base,
            isActive ? sidebarStyles.menuItem.active : sidebarStyles.menuItem.inactive,
            isCollapsed ? sidebarStyles.menuItem.collapsed : sidebarStyles.menuItem.expanded
          )}
          onMouseEnter={() => setActiveHover(text)}
          onMouseLeave={() => setActiveHover(null)}
        >
          <span className={cn(
            "flex-shrink-0",
            isActive ? sidebarStyles.menuIcon.active : sidebarStyles.menuIcon.inactive
          )}>
            {icon}
          </span>
          {!isCollapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {text}
            </motion.span>
          )}
          {activeHover === text && !isActive && !isCollapsed && (
            <span className={sidebarStyles.activeIndicator}></span>
          )}
        </Link>
      </motion.li>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div
        className={cn(
          sidebarStyles.sidebarContainer.base,
          // Override top-16 to top-0 for full height sidebar integration
          "top-0",
          isCollapsed ? "w-20" : "w-64",
          "transition-all duration-300"
        )}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setCollapsed(!isCollapsed)}
          className={sidebarStyles.toggleButton.base}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn("transition-transform duration-300", isCollapsed ? "" : "rotate-180")}
          >
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>

        <div className={sidebarStyles.sidebarInner.base}>
          {/* Header/Logo */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-teal-500 rounded-lg text-white flex-shrink-0">
                <Wallet size={24} />
              </div>
              {!isCollapsed && (
                <span className="font-bold text-xl text-gray-800">ExpenseTracker</span>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-2 py-6">
            <ul className={sidebarStyles.menuList.base}>
              {MENU_ITEMS.map((item) => renderMenuItem(item))}
            </ul>
          </nav>

          {/* Footer section (Log Out) */}
          <div className={cn(
            sidebarStyles.footerContainer.base,
            isCollapsed ? sidebarStyles.footerContainer.collapsed : sidebarStyles.footerContainer.expanded
          )}>
            <button
              onClick={onLogout}
              className={cn(
                sidebarStyles.logoutButton.base,
                isCollapsed ? sidebarStyles.logoutButton.collapsed : ""
              )}
            >
              <LogOut size={20} />
              {!isCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Toggle Button */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 bg-white rounded-xl shadow-md border border-gray-100 text-gray-700"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <div className={sidebarStyles.mobileOverlay}>
            <motion.div
              className={sidebarStyles.mobileBackdrop}
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.div
              ref={sidebarRef}
              className={sidebarStyles.mobileSidebar.base}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
            >
              <div className={sidebarStyles.mobileHeader}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-500 rounded-lg text-white">
                    <Wallet size={24} />
                  </div>
                  <span className="font-bold text-xl text-gray-800">ExpenseTracker</span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className={sidebarStyles.mobileCloseButton}
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="flex-1 px-4 py-6">
                <ul className={sidebarStyles.mobileMenuList}>
                  {MENU_ITEMS.map(({ text, path, icon }) => (
                    <motion.li key={text} whileTap={{ scale: 0.98 }} className="list-none">
                      <Link
                        to={path}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          sidebarStyles.mobileMenuItem.base,
                          pathname === path
                            ? sidebarStyles.mobileMenuItem.active
                            : sidebarStyles.mobileMenuItem.inactive
                        )}
                      >
                        <span className={pathname === path ? sidebarStyles.menuIcon.active : sidebarStyles.menuIcon.inactive}>
                          {icon}
                        </span>
                        <span>{text}</span>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    onLogout();
                  }}
                  className={cn(
                    sidebarStyles.mobileMenuItem.base,
                    "text-red-600 hover:bg-red-50 w-full"
                  )}
                >
                  <LogOut size={20} />
                  <span>Log Out</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
