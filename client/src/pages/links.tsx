import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useGetUrlsQuery } from "../app/services/urlapi";
import { LuArrowDown, LuArrowUp, LuFilter, LuX } from "react-icons/lu";
import LinkItems from "../components/link-items";
import FilterLinkModal from "../components/modals/filter-link-modal";
import { Button } from "../components/ui/button";

const Links = () => {
  const [openFilter, setOpenFilter] = useState(false);
  const [activeFilter, setActiveFilter] = useState<any[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const { data } = useGetUrlsQuery({});

  const removeFilter = (key: string) => {
    const next = new URLSearchParams(searchParams);
    next.delete(key);
    setSearchParams(next);
    setActiveFilter((prev) => prev.filter((f) => Object.keys(f)[0] !== key));
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Links
            </h1>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {data?.urls?.length ?? 0} total
            </span>
          </div>

          {activeFilter.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeFilter.map((filter) => {
                const key = Object.keys(filter)[0];
                const val = String(Object.values(filter)[0]);
                const isDown = val === "asc" || val === "most_click";
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => removeFilter(key)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-muted"
                  >
                    <span>{key}</span>
                    {isDown ? (
                      <LuArrowDown size={12} />
                    ) : (
                      <LuArrowUp size={12} />
                    )}
                    <LuX size={12} className="text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5 whitespace-nowrap"
          onClick={() => setOpenFilter(true)}
        >
          <LuFilter size={13} />
          <span>Filter</span>
        </Button>
      </div>

      <LinkItems />

      <FilterLinkModal
        open={openFilter}
        setOpen={setOpenFilter}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
      />
    </section>
  );
};

export default Links;
