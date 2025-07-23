import { useClickAway } from "react-use";
import { useRef, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
//import { Squash as Hamburger } from "hamburger-react";
import { routes } from "../../routes";
import { RiArrowDropDownLine } from "react-icons/ri";
import { useNavigate, useLocation } from "react-router-dom";
import { FiMenu } from "react-icons/fi"; // drawer-style icon
import axios from "axios";
export const NavContent = ({ bgColor, textColor, isOpen, setOpen }) => {
  // const [isOpen, setOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState(null);
  const [navAccess, setNavAccess] = useState({});
  const ref = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useClickAway(ref, () => {
    setOpen(false);
    setOpenSubMenu(null);
  });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${apiURL}/userDetails`, {
          headers: {
            Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
          },
        });

        const { navContent } = response.data;

        setNavAccess(navContent || {}); // store navContent access flags
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };

    fetchUserData();
  }, []);

  const handleSubMenuToggle = (idx) => {
    setOpenSubMenu((prev) => (prev === idx ? null : idx));
  };

  const handleNavigation = (href) => {
    if (href !== "#") {
      navigate(href);
      // setOpen(false);
    }
  };

  return (
    <div ref={ref}>
      <FiMenu
        size={24}
        color={textColor}
        className="cursor-pointer"
        onClick={() => setOpen(!isOpen)}
      />
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.2 }}
            className="fixed side-bar shadow-4xl p-5 z-50 overflow-y-auto "
            style={{ backgroundColor: bgColor }}
          >
            <ul className="grid gap-1">
              {routes
              .filter((route) => navAccess[route.title] !== false)
              .map((route, idx) => {
                const { Icon, subRoutes } = route;
                const isActive = location.pathname === route.href;

                return (
                  <div key={route.title}>
                    <motion.li
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 20,
                        delay: 0.1 + idx / 10,
                      }}
                      className={`w-full p-[0.08rem] rounded-xl hover:bg-[#19223F] ${isActive ? "bg-[#19223F]" : ""
                        }`}
                    >
                      <button
                        onClick={() => {
                          if (subRoutes) {
                            handleSubMenuToggle(idx);
                          } else {
                            handleNavigation(route.href);
                          }
                        }}
                        className=" flex items-center justify-between w-full rounded-xl p-3 bg-transparent border-none cursor-pointer"
                      >
                        <div className="flex items-center gap-3 justify-start">
                          <Icon
                            className={`nav-icon ${isActive ? "text-[#E6FC5F]" : ""
                              }`}
                            style={{ color: !isActive ? textColor : "" }}
                          />
                          <span
                            className={`flex gap-1 nav-label ${isActive ? "text-[#E6FC5F]" : ""
                              } select-none`}
                            style={{ color: !isActive ? textColor : "" }}
                          >
                            {route.title}
                          </span>
                        </div>
                        <div>
                          {subRoutes && (
                            <RiArrowDropDownLine
                              className="dropdown-arrow"
                              style={{ color: textColor }}
                            />
                          )}
                        </div>
                      </button>
                    </motion.li>
                    {subRoutes && openSubMenu === idx && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        transition={{ duration: 0.2 }}
                        className="pl-4"
                      >
                        {subRoutes.map((subRoute) => {
                          const isSubActive =
                            location.pathname === subRoute.href;

                          return (
                            <motion.li
                              key={subRoute.title}
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{
                                type: "spring",
                                stiffness: 260,
                                damping: 20,
                                delay: 0.1 + idx / 20,
                              }}
                              className={`w-full p-[0.08rem] rounded-xl hover:bg-[#19223F] ${isSubActive ? "bg-[#19223F]" : ""
                                }`}
                            >
                              <button
                                onClick={() => handleNavigation(subRoute.href)}
                                className="flex items-center justify-start w-full p-3 gap-3 rounded-xl bg-transparent border-none cursor-pointer"
                              >
                                <subRoute.Icon
                                  className={`nav-icon ${isSubActive ? "text-[#E6FC5F]" : ""
                                    } select-none`}
                                />
                                <span
                                  className={`flex gap-1 nav-label ${isSubActive ? "text-[#E6FC5F]" : ""
                                    } select-none`}
                                  style={{ color: !isSubActive ? textColor : "" }}
                                >
                                  {subRoute.title}
                                </span>
                              </button>
                            </motion.li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </div>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
