import { Dispatch, SetStateAction, useState } from "react";
import Input from "../ui/Input";
import { Button } from "../ui/button";
import Switch from "../ui/switch";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { useCreatePageMutation } from "../../app/services/page";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";

type Props = {
  createLinkInBioActive: boolean;
  setCreateLinkInBioActive: Dispatch<SetStateAction<boolean>>;
};

export type CreateLinkInBioProp = {
  title: string;
  description: string;
  slug: string;
  public: boolean;
};

const CreateLinkInBioModal = ({
  createLinkInBioActive,
  setCreateLinkInBioActive,
}: Props) => {
  const [createLinkInBio, { isLoading }] = useCreatePageMutation();
  const [isChecked, setChecked] = useState(false);
  const { register, handleSubmit, reset, control } =
    useForm<CreateLinkInBioProp>({
      defaultValues: {
        title: "",
        description: "",
        slug: "",
        public: false,
      },
    });

  const handleCreateLinkInBio: SubmitHandler<CreateLinkInBioProp> = async (
    dataform
  ) => {
    try {
      await createLinkInBio({ ...dataform, public: isChecked }).unwrap();
      toast.success("Page created");
      setCreateLinkInBioActive(false);
      reset();
      setChecked(false);
    } catch {
      toast.error("Failed to create page");
    }
  };

  return (
    <Dialog open={createLinkInBioActive} onOpenChange={setCreateLinkInBioActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New page</DialogTitle>
          <DialogDescription>
            Create a link-in-bio page to showcase your links.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(handleCreateLinkInBio)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Title
            </label>
            <Controller
              name="title"
              control={control}
              rules={{ required: "Title is required" }}
              render={({ field, fieldState }) => (
                <Input
                  {...field}
                  placeholder="My links"
                  error={fieldState.error?.message}
                />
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
                <Input {...field} placeholder="Short bio or tagline" />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Page slug
            </label>
            <div className="flex h-9 items-center overflow-hidden rounded-md border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
              <span className="flex h-full items-center border-r border-input bg-muted/50 px-3 font-mono text-xs text-muted-foreground">
                /
              </span>
              <Controller
                name="slug"
                control={control}
                rules={{ required: "Slug is required" }}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="username"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                )}
              />
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <div>
              <p className="text-xs font-medium text-foreground">Public page</p>
              <p className="text-xs text-muted-foreground">
                Allow anyone with the URL to view this page
              </p>
            </div>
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
              onClick={() => setCreateLinkInBioActive(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create page"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLinkInBioModal;
