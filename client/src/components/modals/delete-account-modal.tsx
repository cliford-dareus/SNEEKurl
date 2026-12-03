import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import Input from "../ui/Input";
import { Controller, useForm } from "react-hook-form";
import { LuAlertTriangle } from "react-icons/lu";
import { useDeleteUserAccountMutation } from "../../app/services/user";
import { useAppDispatch, useAppSelector } from "../../app/hook";
import {
  removeCredentials,
  selectCurrentUser,
} from "../../features/auth/authslice";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

type Props = {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

type DeleteForm = {
  confirmText: string;
  password: string;
};

const DeleteAccountModal = ({ isOpen, setIsOpen }: Props) => {
  const [step, setStep] = useState(1);
  const [deleteAccount, { isLoading }] = useDeleteUserAccountMutation();
  const user = useAppSelector(selectCurrentUser);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    handleSubmit,
    control,
    watch,
    formState: { errors },
    reset,
  } = useForm<DeleteForm>({
    defaultValues: { confirmText: "", password: "" },
  });

  const confirmText = watch("confirmText");
  const isConfirmTextValid = confirmText === "DELETE";

  const handleDeleteAccount = async (data: DeleteForm) => {
    if (!isConfirmTextValid) {
      toast.error("Type DELETE to confirm");
      return;
    }

    try {
      await deleteAccount({ password: data.password }).unwrap();
      dispatch(removeCredentials());
      toast.success("Account deleted");
      navigate("/");
      setIsOpen(false);
      reset();
      setStep(1);
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete account");
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    reset();
    setStep(1);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-destructive">Delete account</DialogTitle>
          <DialogDescription>
            This permanently deletes your account and cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4">
              <div className="flex items-start gap-2.5">
                <LuAlertTriangle
                  className="mt-0.5 shrink-0 text-destructive"
                  size={16}
                />
                <div className="text-xs text-foreground/90">
                  <p className="font-medium text-destructive">
                    The following data will be permanently removed:
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">
                    <li>All shortened links and QR codes</li>
                    <li>Link click analytics and history</li>
                    <li>Link-in-bio pages and customizations</li>
                    <li>Active subscription and account settings</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 p-3.5">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {user.user.username?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {user.user.username}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.user.email}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <form
            id="delete-account-form"
            onSubmit={handleSubmit(handleDeleteAccount)}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Type <span className="font-mono font-semibold text-destructive">DELETE</span> to confirm
              </label>
              <Controller
                name="confirmText"
                control={control}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    placeholder="DELETE"
                    error={fieldState.error?.message}
                  />
                )}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Current password
              </label>
              <Controller
                name="password"
                control={control}
                rules={{ required: "Password is required" }}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    placeholder="Enter password"
                    type="password"
                    error={fieldState.error?.message}
                  />
                )}
              />
              {errors.password && (
                <p className="text-xs text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </form>
        )}

        <DialogFooter>
          {step === 1 ? (
            <>
              <Button variant="ghost" size="sm" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setStep(2)}
              >
                Continue
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                type="submit"
                form="delete-account-form"
                variant="destructive"
                size="sm"
                disabled={!isConfirmTextValid || isLoading}
              >
                {isLoading ? "Deleting..." : "Delete my account"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteAccountModal;
