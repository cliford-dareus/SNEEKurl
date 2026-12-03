import { Dispatch, SetStateAction } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import Input from "../ui/Input";
import { Button } from "../ui/button";
import { API_URL } from "../../Utils/common";

type Props = {
  status: boolean;
  url: string;
  setStatus: Dispatch<SetStateAction<{ status: boolean; url: string | null }>>;
};

const VisitLinkPassword = ({ status, url, setStatus }: Props) => {
  const { control, handleSubmit, reset } = useForm<{ password: string }>({
    defaultValues: {
      password: "",
    },
  });

  const onSubmit: SubmitHandler<{ password: string }> = async (formdata) => {
    const { password } = formdata;
    window.location.href = `${API_URL}/short/${url}?password=${encodeURIComponent(
      password
    )}`;
    reset();
  };

  const handleSetStatus = (newStatus: boolean) => {
    setStatus({ status: newStatus, url });
  };

  return (
    <Dialog open={status} onOpenChange={handleSetStatus}>
      <DialogContent className="sm:max-w-[380px]">
        <DialogHeader>
          <DialogTitle>Password required</DialogTitle>
          <DialogDescription>
            Enter the password to open this protected link.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Password
            </label>
            <Controller
              name="password"
              control={control}
              rules={{ required: "Password is required" }}
              render={({ field, fieldState }) => (
                <Input
                  {...field}
                  type="password"
                  placeholder="Enter password"
                  error={fieldState.error?.message}
                />
              )}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSetStatus(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Continue
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default VisitLinkPassword;
