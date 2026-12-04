import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import classNames from "classnames";
import { LuCheck } from "react-icons/lu";
import { toast } from "react-toastify";
import { pricingPlans } from "../Utils/common";
import {
  useCreateSubscriptionMutation,
  useRetrieveSubscriptionQuery,
  useUpdateSubscriptionMutation,
} from "../app/services/stripe";
import { useGetUserLimitsQuery } from "../app/services/urlapi";
import { useAppSelector } from "../app/hook";
import { Button } from "./ui/button";
import { useUserPlan } from "./layout/admin-layout";

const Subscription = () => {
  const navigate = useNavigate();
  const { plan: layoutPlan } = useUserPlan();
  const user = useAppSelector((state) => state.auth.user);

  const [activePlanPrice, setActivePlanPrice] = useState<number>(0);
  const [pendingPrice, setPendingPrice] = useState<number | null>(null);
  const [updateSubscription, { isLoading: isUpdating }] =
    useUpdateSubscriptionMutation();
  const [createSubscription, { isLoading: isCreating }] =
    useCreateSubscriptionMutation();

  const { data } = useRetrieveSubscriptionQuery(
    { username: user.username },
    { skip: !user.username }
  );

  const { data: limits } = useGetUserLimitsQuery(undefined, {
    skip: !user?.username || user.username === "Guest",
  });

  const [subscriptionData, setSubscriptionData] = useState<{
    subscriptionId: string;
    client_secret: string;
  } | null>(null);

  const handleSubscription = useCallback(
    async (price: number) => {
      if (!user.username || user.username === "Guest") {
        toast.info("Create an account to subscribe to a paid plan.");
        navigate("/register");
        return;
      }
      setPendingPrice(price);
      try {
        const subscription = await createSubscription({
          plan_price: price,
          username: user.username,
        }).unwrap();
        setSubscriptionData({
          subscriptionId: subscription.subscriptionId,
          client_secret: subscription.client_secret,
        });
      } catch (error: any) {
        toast.error(error?.data?.message || "Unable to start checkout");
      } finally {
        setPendingPrice(null);
      }
    },
    [createSubscription, navigate, user.username]
  );

  const handleUpdateSubscription = async (price: number) => {
    if (!user.username || user.username === "Guest") {
      toast.info("Sign in to change your plan.");
      return;
    }
    setPendingPrice(price);
    try {
      await updateSubscription({
        plan_price: price,
        subscriptionId: user.stripe_account_id,
      }).unwrap();
      toast.success("Subscription updated");
    } catch (error: any) {
      toast.error(error?.data?.message || "Subscription update failed");
    } finally {
      setPendingPrice(null);
    }
  };

  useEffect(() => {
    if (subscriptionData) {
      navigate("/checkout", { state: subscriptionData });
    }
  }, [subscriptionData, navigate]);

  useEffect(() => {
    const active = data?.subscription?.data?.find(
      (item: any) => item.status === "active"
    );
    const amount = active?.items?.data?.[0]?.plan?.amount;
    setActivePlanPrice(typeof amount === "number" ? amount / 100 : 0);
  }, [data]);

  const activePlanName =
    pricingPlans.find((p) => p.price === activePlanPrice)?.name ||
    layoutPlan ||
    "Free";

  const linksUsed = limits?.limits?.links?.current ?? 0;
  const linksLimit = limits?.limits?.links?.limit ?? 5;
  const usagePct =
    linksLimit > 0 ? Math.min(100, Math.round((linksUsed / linksLimit) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Current Plan Summary */}
      <section className="rounded-xl border border-border bg-card p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs text-muted-foreground">Current plan</p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <h2 className="text-lg font-semibold capitalize text-foreground">
                {activePlanName}
              </h2>
              <span className="text-xs text-muted-foreground">
                {activePlanPrice > 0
                  ? `$${activePlanPrice}/month · Active`
                  : "Free tier · No billing required"}
              </span>
            </div>
          </div>

          {limits && (
            <div className="w-full sm:w-64">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-muted-foreground">Monthly link quota</span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {linksUsed} / {linksLimit}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${usagePct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Plans Grid */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Plans</h2>
          <p className="text-xs text-muted-foreground">
            Compare link limits and workspace features across plans.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {pricingPlans.map((option) => {
            const isCurrent = activePlanPrice === option.price;
            const isBusy = (isCreating || isUpdating) && pendingPrice === option.price;
            const hasPaidSub = activePlanPrice > 0;

            return (
              <div
                key={option.id}
                className={classNames(
                  "flex flex-col justify-between rounded-xl border bg-card p-5 transition-colors",
                  isCurrent ? "border-primary" : "border-border"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-foreground">
                      {option.name}
                    </h3>
                    {isCurrent && (
                      <span className="text-xs font-medium text-primary">
                        Active
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {option.description}
                  </p>

                  <div className="mt-4 flex items-baseline gap-1 border-b border-border pb-4">
                    <span className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                      ${option.price}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      /month
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2.5">
                    {option.features.map((perk, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-foreground"
                      >
                        <LuCheck
                          size={15}
                          className="mt-0.5 shrink-0 text-primary"
                        />
                        <span className="text-xs leading-relaxed text-muted-foreground">
                          {perk}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-2">
                  {isCurrent ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled
                      className="w-full"
                    >
                      Current plan
                    </Button>
                  ) : option.price === 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleUpdateSubscription(0)}
                      className="w-full"
                    >
                      {isBusy ? "Updating..." : "Switch to Free"}
                    </Button>
                  ) : hasPaidSub ? (
                    <Button
                      type="button"
                      variant={option.popular ? "default" : "outline"}
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleUpdateSubscription(option.price)}
                      className="w-full"
                    >
                      {isBusy ? "Updating..." : `Switch to ${option.name}`}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant={option.popular ? "default" : "outline"}
                      size="sm"
                      disabled={isBusy}
                      onClick={() => handleSubscription(option.price)}
                      className="w-full"
                    >
                      {isBusy ? "Redirecting..." : `Upgrade to ${option.name}`}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Subscription;
