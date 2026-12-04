import { useEffect, useMemo, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { LuCamera, LuSave } from "react-icons/lu";
import { toast } from "react-toastify";
import { useAppSelector } from "../app/hook";
import { useRetrieveSubscriptionQuery } from "../app/services/stripe";
import { useUpdateUserDetailsMutation } from "../app/services/user";
import { useGetUserAnalyticsQuery } from "../app/services/urlapi";
import { selectCurrentUser } from "../features/auth/authslice";
import Input from "./ui/Input";
import { Button } from "./ui/button";
import ChangePasswordSection from "./modals/change-password-section";
import ChangeProfileImageModal from "./modals/change-profile-image-modal";
import DeleteAccountModal from "./modals/delete-account-modal";

export type Profile = {
  username: string;
  email: string;
  oldpassword: string;
  newpassword: string;
};

const Profile = () => {
  const user = useAppSelector(selectCurrentUser);
  const username = user.user.username || "Guest";
  const email = user.user.email || "";

  const { data } = useRetrieveSubscriptionQuery(
    { username },
    { skip: !user.user.username }
  );
  const plan = data?.subscription?.data[0]?.plan.metadata.name ?? "free";
  const { data: userAnalytics } = useGetUserAnalyticsQuery("30d");

  const [editProfileActive, setEditProfileActive] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [updateUserDetails, { isLoading }] = useUpdateUserDetailsMutation();

  const totalLinks = userAnalytics?.analytics?.overview?.totalLinks || 0;
  const totalClicks = useMemo(
    () => userAnalytics?.analytics?.overview?.totalClicks || 0,
    [userAnalytics]
  );

  const initials = useMemo(() => {
    const parts = username.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "SN";
    return parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("");
  }, [username]);

  const {
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<Profile>({
    defaultValues: {
      username,
      email,
      oldpassword: "",
      newpassword: "",
    },
  });

  useEffect(() => {
    reset({
      username,
      email,
      oldpassword: "",
      newpassword: "",
    });
  }, [username, email, reset]);

  const handleCancelEdit = () => {
    reset({
      username,
      email,
      oldpassword: "",
      newpassword: "",
    });
    setIsEditing(false);
  };

  const handleChangeProfileDetails: SubmitHandler<Profile> = async (
    dataform: Profile
  ) => {
    try {
      await updateUserDetails({
        username: dataform.username,
        email: dataform.email,
        oldpassword: dataform.oldpassword || undefined,
        newpassword: dataform.newpassword || undefined,
      }).unwrap();

      toast.success("Profile updated");
      setIsEditing(false);
    } catch (err: any) {
      toast.error(err?.data?.message || "Failed to update profile");
    }
  };

  const planLabel = `${plan.charAt(0).toUpperCase()}${plan.slice(1)} plan`;

  return (
    <>
      <div className="space-y-6">
        {/* Account Overview */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="flex size-16 items-center justify-center rounded-full border border-border bg-muted text-lg font-semibold text-foreground">
                {initials}
              </div>
              <button
                type="button"
                onClick={() => setEditProfileActive(true)}
                className="absolute -bottom-0.5 -right-0.5 flex size-6 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Update profile photo"
              >
                <LuCamera size={12} />
              </button>
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-foreground">
                {username}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                {email && <span className="truncate">{email}</span>}
                {email && <span aria-hidden="true">·</span>}
                <span>{planLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{user.user.isVerified ? "Verified" : "Unverified"}</span>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditProfileActive(true)}
            className="w-fit shrink-0"
          >
            Change photo
          </Button>
        </div>

        {/* Account Metrics Strip */}
        <div className="grid grid-cols-1 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-4">
            <p className="text-xs text-muted-foreground">Links created</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-foreground">
              {totalLinks.toLocaleString()}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground">Clicks (30d)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-foreground">
              {totalClicks.toLocaleString()}
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-muted-foreground">Current plan</p>
            <p className="mt-1 text-2xl font-semibold capitalize text-foreground">
              {plan}
            </p>
          </div>
        </div>

        {/* Profile Form */}
        <section className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Account details
              </h2>
              <p className="text-xs text-muted-foreground">
                Update your username, email address, and password.
              </p>
            </div>
            {!isEditing && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
              >
                Edit
              </Button>
            )}
          </div>

          <form
            onSubmit={handleSubmit(handleChangeProfileDetails)}
            className="space-y-5 p-5"
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-username"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Username
                </label>
                <Controller
                  name="username"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="profile-username"
                      placeholder="Enter username"
                      disabled={!isEditing}
                    />
                  )}
                />
                {errors.username && (
                  <p className="text-xs text-destructive">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Email
                </label>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="profile-email"
                      type="email"
                      placeholder="name@example.com"
                      disabled={!isEditing}
                    />
                  )}
                />
                {errors.email && (
                  <p className="text-xs text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>
            </div>

            {isEditing && (
              <ChangePasswordSection control={control} setvalue={setValue} />
            )}

            {isEditing && (
              <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!isDirty || isLoading}
                  className="gap-1.5"
                >
                  <LuSave size={14} />
                  <span>{isLoading ? "Saving..." : "Save changes"}</span>
                </Button>
              </div>
            )}
          </form>
        </section>

        {/* Danger Zone */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Delete account
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Permanently remove your account, shortened links, and bio pages.
            </p>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => setDeleteModalOpen(true)}
            className="shrink-0"
          >
            Delete account
          </Button>
        </section>
      </div>

      <ChangeProfileImageModal
        editProfileActive={editProfileActive}
        setEditProfileActive={setEditProfileActive}
      />
      <DeleteAccountModal
        isOpen={deleteModalOpen}
        setIsOpen={setDeleteModalOpen}
      />
    </>
  );
};

export default Profile;
