import React from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import MultiSelect from "../ui/multi-select";
import { CreateLinkInBioProp } from "./create-link-in-bio-modal";
import { useUpdatePageMutation } from "../../app/services/page";
import { Button } from "../ui/button";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { BLOCKS } from "../../Utils/common";
import { useEditor } from "../../hooks/use-editor";

type Props = {
  pageId: string;
  createLinkBlockActive: boolean;
  setCreateLinkBlockActive: React.Dispatch<React.SetStateAction<boolean>>;
};

interface CreateLinkBlockProp extends CreateLinkInBioProp {
  links: { _id: string; url: string; name: string }[];
}

const CreateLinkBlockModal = ({
  pageId,
  createLinkBlockActive,
  setCreateLinkBlockActive,
}: Props) => {
  const { dispatch } = useEditor();
  const [category, setCategory] = React.useState(BLOCKS[0]?.tag || "website");
  const [updateLinks, { isLoading }] = useUpdatePageMutation();
  const { handleSubmit, setValue, reset } = useForm<CreateLinkBlockProp>();

  const handleCreateLinkBlock: SubmitHandler<CreateLinkBlockProp> = async (
    data
  ) => {
    try {
      const response = await updateLinks({
        id: pageId,
        links: data.links,
        category: category || "website",
      }).unwrap();

      dispatch({
        type: "UPDATE_PAGE_LINKS",
        payload: {
          pageLinks: response?.links,
        },
      });
      toast.success("Links added to block");
      setCreateLinkBlockActive(false);
      reset();
    } catch {
      toast.error("Failed to add links");
    }
  };

  return (
    <Dialog open={createLinkBlockActive} onOpenChange={setCreateLinkBlockActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add links to block</DialogTitle>
          <DialogDescription>
            Choose a category and select links to display in this block.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleCreateLinkBlock)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Category
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-muted/50 p-1">
              {BLOCKS.map((block) => {
                const active = category === block.tag;
                return (
                  <button
                    key={block.id}
                    type="button"
                    onClick={() => setCategory(block.tag)}
                    className={`truncate rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {block.name.replace(" Block", "")}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Select links
            </label>
            <MultiSelect setvalues={setValue} />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCreateLinkBlockActive(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add block"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLinkBlockModal;
