import { Button } from "./ui/button";
import CreateLinkModal from "./modals/create-link-modal";
import { useState } from "react";
import { LuPlus, LuSearch } from "react-icons/lu";
import SearchLinkModal from "./modals/search-link-modal";
import CreateLinkInBioModal from "./modals/create-link-in-bio-modal";

type Props = {
  pathname: string;
};

const DashboardTopInterface = ({ pathname }: Props) => {
  const [searchLinkActive, setSearchLinkActive] = useState(false);
  const [addLinkActive, setAddLinkActive] = useState(false);
  const [createLinkInBioActive, setCreateLinkInBioActive] = useState(false);

  const isPages = pathname === "/pages";

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setSearchLinkActive(true)}
          className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-border bg-card px-3.5 text-left text-sm text-muted-foreground transition-colors duration-150 hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <LuSearch size={15} className="shrink-0 text-muted-foreground" />
          <span className="truncate">Search links by slug or destination...</span>
        </button>

        <Button
          size="sm"
          className="h-10 shrink-0 gap-1.5 whitespace-nowrap px-4"
          onClick={() =>
            isPages ? setCreateLinkInBioActive(true) : setAddLinkActive(true)
          }
        >
          <LuPlus size={15} className="shrink-0" />
          <span>{isPages ? "New page" : "New link"}</span>
        </Button>
      </div>

      <CreateLinkModal
        setAddLinkActive={setAddLinkActive}
        addLinkActive={addLinkActive}
      />

      <SearchLinkModal
        searchLinkActive={searchLinkActive}
        setSearchLinkActive={setSearchLinkActive}
      />

      <CreateLinkInBioModal
        createLinkInBioActive={createLinkInBioActive}
        setCreateLinkInBioActive={setCreateLinkInBioActive}
      />
    </>
  );
};

export default DashboardTopInterface;
