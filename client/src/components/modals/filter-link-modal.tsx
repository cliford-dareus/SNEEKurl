import { Dispatch, SetStateAction, useCallback, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useSearchParams } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Button } from "../ui/button";

type Props = {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  setActiveFilter: Dispatch<SetStateAction<any[]>>;
  activeFilter: any[];
};

const FilterLinkModal = ({ open, setOpen, setActiveFilter }: Props) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const updateSearchParams = useCallback(
    (newParams: { [key: string]: string }) => {
      const nextParams = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([key, value]) => {
        nextParams.set(key, value);
      });
      setSearchParams(nextParams);

      const [newKey, newValue] = Object.entries(newParams)[0];

      setActiveFilter((prevState) => {
        const updatedFilters = [...(prevState ?? [])];
        const existingIndex = updatedFilters.findIndex(
          (filter) => Object.keys(filter)[0] === newKey
        );

        if (existingIndex !== -1) {
          if (Object.values(updatedFilters[existingIndex])[0] !== newValue) {
            updatedFilters[existingIndex] = newParams;
          }
        } else {
          updatedFilters.push(newParams);
        }

        return updatedFilters;
      });
    },
    [searchParams, setSearchParams, setActiveFilter]
  );

  const handleClear = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("sort");
    nextParams.delete("clicks");
    setSearchParams(nextParams);
    setActiveFilter([]);
    setOpen(false);
  };

  useEffect(() => {
    const sortVal = searchParams.get("sort");
    const clicksVal = searchParams.get("clicks");
    if (!sortVal && !clicksVal) {
      setActiveFilter([]);
    }
  }, [searchParams, setActiveFilter]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Filter links</DialogTitle>
          <DialogDescription>
            Order your links by creation date or click volume.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Created date
            </label>
            <Select
              value={searchParams.get("sort") || undefined}
              onValueChange={(value) => updateSearchParams({ sort: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select date order" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="desc">Newest first</SelectItem>
                  <SelectItem value="asc">Oldest first</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Click count
            </label>
            <Select
              value={searchParams.get("clicks") || undefined}
              onValueChange={(value) => updateSearchParams({ clicks: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select click order" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="most_click">Most clicks</SelectItem>
                  <SelectItem value="less_click">Fewest clicks</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Reset
          </Button>
          <Button size="sm" onClick={() => setOpen(false)}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FilterLinkModal;
