import { Link } from "react-router-dom";
import { useAppSelector } from "../app/hook";
import { selectCurrentUser } from "../features/auth/authslice";
import { useGetUserLimitsQuery } from "../app/services/urlapi";

const LinkLimitsDisplay = () => {
  const user = useAppSelector(selectCurrentUser);
  const { data: limits, isLoading } = useGetUserLimitsQuery(undefined, {
    skip: !user?.user?.username || user.user.username === "Guest",
  });

  if (isLoading || !limits) return null;

  const { current, limit, remaining } = limits.limits.links;
  const percentage = limit > 0 ? Math.min(100, Math.round((current / limit) * 100)) : 0;
  const isNearLimit = percentage >= 85;

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-foreground">Usage</span>
        <span className="text-xs text-muted-foreground">{limits.plan.name} plan</span>
      </div>

      <div className="mt-2.5 flex items-baseline justify-between gap-2 text-xs">
        <span className="font-mono font-medium tabular-nums text-foreground">
          {current} / {limit}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {remaining} left
        </span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isNearLimit ? "bg-destructive" : "bg-primary"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isNearLimit && (
        <Link
          to="/setting/subscription"
          className="mt-3 inline-block text-xs font-medium text-primary hover:underline"
        >
          Upgrade plan
        </Link>
      )}
    </div>
  );
};

export default LinkLimitsDisplay;
