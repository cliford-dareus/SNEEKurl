import React, { useEffect, useMemo, useState } from "react";
import { LuCheck, LuChevronDown, LuX } from "react-icons/lu";
import { UseFormSetValue } from "react-hook-form";
import { CreateLinkInBioProp } from "../modals/create-link-in-bio-modal";
import { useGetUrlsQuery } from "../../app/services/urlapi";
import Input from "./Input";
import { getWebsiteName } from "../../Utils/getSiteUrl";

const MultiSelect = ({
  setvalues,
}: {
  setvalues:
    | UseFormSetValue<
        CreateLinkInBioProp & {
          links: { _id: string; url: string; name: string }[];
        }
      >
    | any;
}): JSX.Element => {
  const { data, isLoading } = useGetUrlsQuery({});
  const [selectedItems, setSelectedItems] = useState<
    { _id: string; url: string; name: string }[]
  >([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [open, setOpen] = useState<boolean>(false);

  const toggleItem = (id: string): void => {
    if (!data) return;
    const found = data.urls.find((i) => i._id === id);
    if (!found) return;

    setSelectedItems((prev) => {
      const exists = prev.some((i) => i._id === found._id);
      if (exists) {
        return prev.filter((i) => i._id !== found._id);
      }
      return [
        ...prev,
        {
          _id: found._id,
          url: found.longUrl,
          name: getWebsiteName(found.longUrl) || found.short,
        },
      ];
    });
  };

  const removeItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedItems((prev) => prev.filter((i) => i._id !== id));
  };

  useEffect(() => {
    setvalues("links", selectedItems);
  }, [selectedItems, setvalues]);

  const filteredUrls = useMemo(() => {
    const urls = data?.urls || [];
    if (!searchTerm.trim()) return urls;
    const term = searchTerm.toLowerCase();
    return urls.filter(
      (item) =>
        item.longUrl.toLowerCase().includes(term) ||
        item.short.toLowerCase().includes(term)
    );
  }, [data?.urls, searchTerm]);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-1.5 text-left text-sm transition-colors hover:border-foreground/25"
      >
        {selectedItems.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {selectedItems.map((item) => (
              <span
                key={item._id}
                className="inline-flex items-center gap-1 rounded bg-muted px-2 py-0.5 text-xs text-foreground"
              >
                <span className="max-w-[120px] truncate">{item.name}</span>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => removeItem(e, item._id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      removeItem(e as any, item._id);
                    }
                  }}
                  className="text-muted-foreground hover:text-foreground"
                  aria-label={`Remove ${item.name}`}
                >
                  <LuX size={11} />
                </span>
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Select links...</span>
        )}
        <LuChevronDown
          size={15}
          className={`shrink-0 text-muted-foreground transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="mt-1.5 rounded-lg border border-border bg-popover p-2 shadow-md">
          <Input
            type="text"
            placeholder="Filter links..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="mb-2 h-8 text-xs"
          />
          <div className="max-h-44 space-y-0.5 overflow-y-auto">
            {isLoading ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                Loading links...
              </p>
            ) : filteredUrls.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No links available
              </p>
            ) : (
              filteredUrls.map((item) => {
                const selected = selectedItems.some((i) => i._id === item._id);
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => toggleItem(item._id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                      selected
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <span className="truncate">
                      {getWebsiteName(item.longUrl) || item.short}
                    </span>
                    {selected && <LuCheck size={13} className="shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
