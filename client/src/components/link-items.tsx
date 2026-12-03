import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useGetUrlsQuery } from "../app/services/urlapi";
import LinkCard from "./link-card";
import { useUserPlan } from "./layout/admin-layout";
import { LuLink2 } from "react-icons/lu";

const LinkItems = () => {
  const plan = useUserPlan();
  const [searchParams] = useSearchParams();
  const [queryParams, setQueryParams] = useState<string | null>("");

  const sort = searchParams.get("sort");
  const page = searchParams.get("page");
  const clicks = searchParams.get("clicks");

  const skip = useMemo(
    () => queryParams?.split("").every((x) => x !== ""),
    [queryParams]
  );

  const { data, isLoading } = useGetUrlsQuery(queryParams, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: skip,
  });

  useEffect(() => {
    const createQueryParams = (s: { [key: string]: string | null }) => {
      const str = [];
      for (const [key, value] of Object.entries(s)) {
        if (value === null) continue;
        str.push(`${key}=${value}`);
      }
      setQueryParams(str.join("&"));
    };

    createQueryParams({ page, sort, clicks });
  }, [searchParams, page, sort, clicks]);

  if (isLoading) {
    return (
      <div className="space-y-2.5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-[68px] animate-pulse rounded-xl border border-border bg-muted/30"
          />
        ))}
      </div>
    );
  }

  if (!data?.urls?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-14 text-center">
        <LuLink2 size={20} className="mb-2 text-muted-foreground/70" />
        <p className="text-sm font-medium text-foreground">No links yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Click New link above to shorten and track your first URL.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {data.urls.map((url) => (
        <LinkCard key={url._id} url={url} plan={plan.plan!} />
      ))}
    </div>
  );
};

export default LinkItems;
