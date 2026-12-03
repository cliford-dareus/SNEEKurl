import { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Url, useEditUrlMutation } from "../../app/services/urlapi";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import Input from "../ui/Input";
import { getSiteUrl } from "../../Utils/getSiteUrl";
import { Button } from "../ui/button";
import Switch from "../ui/switch";
import PasswordEditSection from "./password-edit-section";
import { useAppSelector } from "../../app/hook";
import { selectCurrentUser } from "../../features/auth/authslice";
import { toast } from "react-toastify";
import { LuLink2 } from "react-icons/lu";

type Props = {
  url: Url;
  editActive: boolean;
  setEditActive: Dispatch<SetStateAction<boolean>>;
  plan: string;
};

const EditLinkModal = ({ url, editActive, setEditActive, plan }: Props) => {
  const { control, register, handleSubmit, setValue } = useForm({
    defaultValues: url,
  });
  const user = useAppSelector(selectCurrentUser);
  const [shareable, setIsShareable] = useState(url.isShareable);
  const [faviconError, setFaviconError] = useState(false);
  const [editShort, { isLoading }] = useEditUrlMutation();

  const canEditAdvanced = user.user.username !== "Guest" && plan !== "free";
  const domain = getSiteUrl(url.longUrl);

  const handleLinkUpdate: SubmitHandler<Url> = async (formData) => {
    const { longUrl, _id, short, favorite, password } = formData;
    try {
      await editShort({
        id: _id,
        longUrl,
        short,
        favorite,
        password,
        isShareable: shareable,
      }).unwrap();
      toast.success("Link updated");
      setEditActive(false);
    } catch {
      toast.error("Failed to update link");
    }
  };

  return (
    <Dialog open={editActive} onOpenChange={setEditActive}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
              {!faviconError && domain ? (
                <img
                  src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                  className="size-4 rounded-sm"
                  referrerPolicy="no-referrer"
                  alt=""
                  onError={() => setFaviconError(true)}
                />
              ) : (
                <LuLink2 size={15} />
              )}
            </div>
            <div className="min-w-0">
              <DialogTitle>Edit link</DialogTitle>
              <DialogDescription className="truncate font-mono">
                sneek.co/{url.short}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleLinkUpdate)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Destination URL
            </label>
            <Controller
              name="longUrl"
              control={control}
              render={({ field, fieldState }) => (
                <Input
                  {...field}
                  placeholder="https://"
                  pattern="^(https?://)?([a-zA-Z0-9]([a-zA-Z0-9\-].*[a-zA-Z0-9])?\.)+[a-zA-Z].*$"
                  title="Must be valid URL"
                  error={fieldState.error?.message}
                />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Short slug
            </label>
            <div className="flex h-9 items-center overflow-hidden rounded-md border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
              <span className="flex h-full items-center border-r border-input bg-muted/50 px-3 font-mono text-xs text-muted-foreground">
                sneek.co/
              </span>
              <Controller
                name="short"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="custom-slug"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                )}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">
              Options
              {!canEditAdvanced && (
                <span className="ml-1.5 font-normal">
                  · Available on paid plans
                </span>
              )}
            </p>

            <PasswordEditSection
              control={control}
              password={url.password!}
              setvalue={setValue}
              plan={plan}
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-foreground">Shareable link</span>
              <Switch
                label="isShareable"
                register={register}
                isChecked={shareable}
                fn={setIsShareable}
                disabled={!canEditAdvanced}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditActive(false)}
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

export default EditLinkModal;
