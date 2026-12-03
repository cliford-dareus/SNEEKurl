import { Dispatch, SetStateAction } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import Input from "../ui/Input";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import { useShortenUrlMutation } from "../../app/services/urlapi";
import { toast } from "react-toastify";

type Props = {
  setAddLinkActive: Dispatch<SetStateAction<boolean>>;
  addLinkActive: boolean;
};

type CreateLinkProp = {
  longUrl: string;
  "back-half": string;
  password: string;
};

const CreateLinkModal = ({ addLinkActive, setAddLinkActive }: Props) => {
  const [attemptShort, { isLoading }] = useShortenUrlMutation();
  const { control, handleSubmit, reset } = useForm<CreateLinkProp>({
    defaultValues: {
      longUrl: "",
      "back-half": "",
      password: "",
    },
  });

  const handleCreateLink: SubmitHandler<CreateLinkProp> = async (dataform) => {
    try {
      await attemptShort(dataform).unwrap();
      toast.success("Link created");
      setAddLinkActive(false);
      reset();
    } catch (e) {
      if (
        typeof e === "object" &&
        e !== null &&
        "status" in e &&
        (e as any).status === 402
      ) {
        toast.error("Please upgrade your plan to create more links");
        return;
      }
      toast.error("Link creation failed");
    }
  };

  return (
    <Dialog open={addLinkActive} onOpenChange={setAddLinkActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New short link</DialogTitle>
          <DialogDescription>
            Enter a destination URL and an optional custom slug.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleCreateLink)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Destination URL
            </label>
            <Controller
              name="longUrl"
              control={control}
              rules={{ required: "Destination URL is required" }}
              render={({ field, fieldState }) => (
                <Input
                  {...field}
                  placeholder="https://example.com/your-page"
                  pattern="^(https?://)?([a-zA-Z0-9]([a-zA-Z0-9\-].*[a-zA-Z0-9])?\.)+[a-zA-Z].*$"
                  title="Must be valid URL"
                  error={fieldState.error?.message}
                />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Custom slug <span className="font-normal">(optional)</span>
            </label>
            <div className="flex h-9 items-center overflow-hidden rounded-md border border-input bg-transparent focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1">
              <span className="flex h-full items-center border-r border-input bg-muted/50 px-3 font-mono text-xs text-muted-foreground">
                sneek.co/
              </span>
              <Controller
                name="back-half"
                control={control}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="my-link"
                    className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setAddLinkActive(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create link"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLinkModal;
