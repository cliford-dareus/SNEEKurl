import {
  NavLink,
  Outlet,
  useLocation,
  useOutletContext,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { AuthState, selectCurrentUser } from "../../features/auth/authslice";
import { useAppSelector } from "../../app/hook";
import { SIDEBAR_LINKS } from "../../Utils/common";
import Header from "../Header";
import DashboardTopInterface from "../dashboard-top-interface";
import LinkLimitsDisplay from "../link-limits-display";
import { useRetrieveSubscriptionQuery } from "../../app/services/stripe";
import classNames from "classnames";

type ContextType = {
  plan: string | null;
};

const AdminLayout = () => {
  const { pathname } = useLocation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [sub_active, setSub_Active] = useState(0);
  const user = useAppSelector(selectCurrentUser) as AuthState;
  const { data } = useRetrieveSubscriptionQuery(
    { username: user.user.username },
    {
      skip: !user.user.username,
    }
  );
  const plan = data?.subscription?.data[0]?.plan.metadata.name ?? "free";

  useEffect(() => {
    SIDEBAR_LINKS.forEach((link, index) => {
      if (link.slug === pathname) {
        setActiveIndex(index);
      }
    });
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header isActive={true} plan={plan} />

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8">
        {/* Mobile Workspace Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="mb-5 flex items-center gap-1 overflow-x-auto border-b border-border pb-3 md:hidden no-scrollbar"
        >
          {SIDEBAR_LINKS.map((link, index) => (
            <NavLink
              key={link.id}
              to={link.slug}
              onClick={() => setActiveIndex(index)}
              className={({ isActive }) =>
                classNames(
                  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors",
                  isActive
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <link.icon size={15} className="shrink-0" />
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex flex-col gap-8 md:flex-row lg:gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden w-52 shrink-0 md:sticky md:top-20 md:flex md:flex-col md:justify-between md:self-start md:gap-6">
            <nav aria-label="Sidebar navigation">
              <ul className="flex flex-col gap-1">
                {SIDEBAR_LINKS.map((link, index) => (
                  <li key={link.id}>
                    <NavLink
                      onClick={() => setActiveIndex(index)}
                      to={link.slug}
                      className={({ isActive }) =>
                        classNames(
                          "flex w-full items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                          isActive
                            ? "bg-muted font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                        )
                      }
                    >
                      <link.icon size={16} className="shrink-0" />
                      <span>{link.name}</span>
                    </NavLink>

                    {activeIndex === index && pathname.includes("setting") && (
                      <ul className="ml-4 mt-1 space-y-0.5 border-l border-border pl-3">
                        {link.children?.map((sub_link, i) => (
                          <li key={i}>
                            <NavLink
                              end={sub_link.slug === "/setting"}
                              className={({ isActive }) =>
                                classNames(
                                  "flex items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-colors",
                                  isActive
                                    ? "font-medium text-primary"
                                    : "text-muted-foreground hover:text-foreground"
                                )
                              }
                              onClick={() => setSub_Active(i)}
                              to={sub_link.slug}
                            >
                              <sub_link.icon size={14} className="shrink-0" />
                              <span>{sub_link.name}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </nav>

            <LinkLimitsDisplay />
          </aside>

          {/* Main Workspace Viewport */}
          <main className="min-w-0 flex-1">
            {(pathname === "/overview" ||
              pathname === "/links" ||
              pathname === "/pages") && (
              <div className="mb-6">
                <DashboardTopInterface pathname={pathname} />
              </div>
            )}
            <Outlet context={{ plan, sub_active } as ContextType} />
          </main>
        </div>
      </div>
    </div>
  );
};

export function useUserPlan() {
  return useOutletContext<ContextType>();
}

export default AdminLayout;
