import { Dispatch, SetStateAction, useEffect, useMemo, useState } from "react";
import { LuArrowUpRight, LuLink2, LuSearch } from "react-icons/lu";
import { UseDebounce } from "../../hooks/use-debounce";
import { useNavigate } from "react-router-dom";
import { useGetUrlsQuery } from "../../app/services/urlapi";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  Dialog,
} from "../ui/dialog";

type Props = {
  searchLinkActive: boolean;
  setSearchLinkActive: Dispatch<SetStateAction<boolean>>;
};

const SearchLinkModal = ({ searchLinkActive, setSearchLinkActive }: Props) => {
  const navigate = useNavigate();
  const [queryText, setQueryText] = useState("");
  const debouncedQuery = UseDebounce<string>(queryText, 250);

  const { data, isLoading } = useGetUrlsQuery(
    debouncedQuery.trim() ? `search=${encodeURIComponent(debouncedQuery.trim())}` : "",
    { skip: !searchLinkActive }
  );

  useEffect(() => {
    if (!searchLinkActive) {
      setQueryText("");
    }
  }, [searchLinkActive]);

  const results = useMemo(() => {
    const urls = data?.urls || [];
    const term = queryText.trim().toLowerCase();
    if (!term) return urls.slice(0, 6);
    return urls.filter(
      (u) =>
        u.short?.toLowerCase().includes(term) ||
        u.longUrl?.toLowerCase().includes(term)
    );
  }, [data?.urls, queryText]);

  const handleSelect = (shortSlug: string) => {
    setSearchLinkActive(false);
    navigate(`/analytics/${shortSlug}`);
  };

  return (
    <Dialog open={searchLinkActive} onOpenChange={setSearchLinkActive}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[500px]">
        <DialogHeader className="sr-only">
          <DialogTitle>Search links</DialogTitle>
          <DialogDescription>
            Find a shortened link by slug or destination URL.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3 pr-12">
          <LuSearch size={16} className="shrink-0 text-muted-foreground" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by short slug or destination URL..."
            className="h-7 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2">
          {isLoading ? (
            <div className="space-y-1.5 p-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 animate-pulse rounded-lg bg-muted/40"
                />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No matching links
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another keyword or create a new short link.
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {results.map((url) => (
                <button
                  key={url._id}
                  type="button"
                  onClick={() => handleSelect(url.short)}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted/60"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                      <LuLink2 size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        sneek.co/{url.short}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {url.longUrl}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-mono tabular-nums">
                      {url.totalClicks ?? 0} clicks
                    </span>
                    <LuArrowUpRight size={14} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SearchLinkModal;
