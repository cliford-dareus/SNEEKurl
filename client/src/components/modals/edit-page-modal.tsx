import { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import MultiSelect from "../ui/multi-select";
import Input from "../ui/Input";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { CreateLinkInBioProp } from "./create-link-in-bio-modal";
import Switch from "../ui/switch";
import { Button } from "../ui/button";
import { useUpdatePageMutation } from "../../app/services/page";
import { toast } from "react-toastify";

type Props = {
  editPageActive: boolean;
  setEditPageActive: Dispatch<SetStateAction<{ state: boolean; id: string }>>;
  page: any;
};

interface UpdateLinkInBioProps extends CreateLinkInBioProp {
  links: any[];
}

const EditPageModal = ({ editPageActive, setEditPageActive, page }: Props) => {
  const [updatePage, { isLoading }] = useUpdatePageMutation();
  const [isChecked, setChecked] = useState(Boolean(page.isPublic));
  const { register, control, handleSubmit, setValue } =
    useForm<UpdateLinkInBioProps>({
      defaultValues: {
        title: page.title,
        description: page.description,
        slug: page.slug,
        public: Boolean(page.isPublic),
        links: [],
      },
    });

  const handleUpdatePage: SubmitHandler<UpdateLinkInBioProps> = async (
    dataform
  ) => {
    try {
      await updatePage({
        id: page._id,
        title: dataform.title,
        description: dataform.description,
        slug: dataform.slug,
        isPublic: isChecked,
        links: dataform.links,
      }).unwrap();
      toast.success("Page updated");
      setEditPageActive({ state: false, id: "" });
    } catch {
      toast.error("Failed to update page");
    }
  };

  const handleSetEditPageActive = (newState: boolean) => {
    setEditPageActive({ state: newState, id: "" });
  };

  return (
    <Dialog open={editPageActive} onOpenChange={handleSetEditPageActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Page settings</DialogTitle>
          <DialogDescription className="truncate font-mono">
            /{page.slug}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleUpdatePage)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Title
            </label>
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Page title" />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Description
            </label>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <Input {...field} placeholder="Short description" />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Slug
            </label>
            <div className="flex h-9 items-center overflow-hidden rounded-md border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
              <span className="flex h-full items-center border-r border-input bg-muted/50 px-3 font-mono text-xs text-muted-foreground">
                /
              </span>
              <Controller
                name="slug"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="slug"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Attach links
            </label>
            <MultiSelect setvalues={setValue} />
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <span className="text-xs font-medium text-foreground">
              Public page
            </span>
            <Switch
              isChecked={isChecked}
              fn={setChecked}
              label="public"
              register={register}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSetEditPageActive(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPageModal;
