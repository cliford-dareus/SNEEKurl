import { NavLink, Outlet } from "react-router-dom";
import classNames from "classnames";
import { LuCreditCard, LuUser } from "react-icons/lu";

const settingsTabs = [
  { label: "Profile", to: "/setting", end: true, icon: LuUser },
  {
    label: "Subscription",
    to: "/setting/subscription",
    end: false,
    icon: LuCreditCard,
  },
];

const Setting = () => {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your account profile, security, and subscription plan.
          </p>
        </div>

        <nav
          aria-label="Settings sections"
          className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
        >
          {settingsTabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                classNames(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              <tab.icon size={13} className="shrink-0" />
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet />
    </div>
  );
};

export default Setting;