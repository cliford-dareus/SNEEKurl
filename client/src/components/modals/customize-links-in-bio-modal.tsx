import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import React from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "../ui/button";
import Input from "../ui/Input";
import { toast } from "react-toastify";
import { useCustomizePageMutation } from "../../app/services/page";

export interface PageProps {
  _id: string;
  title: string;
  description: string;
  isPublic: boolean;
  slug: string;
  content?: any;
  links: any;
  user: any;
  theme?: any;
  avatarUrl?: string;
  backgroundType?: "solid" | "gradient" | "image";
  backgroundColor?: string;
  backgroundGradient?: string;
  backgroundImageUrl?: string;
  themeColor?: string;
  accentColor?: string;
  textColor?: string;
}

type Props = {
  customizePageOpen: boolean;
  setCustomizePageOpen: React.Dispatch<React.SetStateAction<boolean>>;
  data: PageProps;
};

const CustomizeLinksInBioModal = ({
  customizePageOpen,
  setCustomizePageOpen,
  data,
}: Props) => {
  const [customizePage, { isLoading }] = useCustomizePageMutation();
  const [backgroundType, setBackgroundType] = React.useState<
    "solid" | "gradient" | "image"
  >(data?.backgroundType || "solid");

  const { control, handleSubmit, reset, watch } = useForm<Partial<PageProps>>({
    defaultValues: {
      backgroundType: data?.backgroundType || "solid",
      backgroundColor: data?.backgroundColor || "#ffffff",
      backgroundGradient: data?.backgroundGradient || "",
      backgroundImageUrl: data?.backgroundImageUrl || "",
      themeColor: data?.themeColor || "#4f46e5",
      accentColor: data?.accentColor || "#4f46e5",
      textColor: data?.textColor || "#111827",
    },
  });

  const watchedBgColor = watch("backgroundColor");
  const watchedAccentColor = watch("accentColor");
  const watchedTextColor = watch("textColor");

  const savePage: SubmitHandler<Partial<PageProps>> = async (custom) => {
    try {
      await customizePage({
        id: data._id,
        backgroundType,
        backgroundColor: custom.backgroundColor,
        backgroundGradient: custom.backgroundGradient,
        backgroundImageUrl: custom.backgroundImageUrl,
        themeColor: custom.themeColor,
        accentColor: custom.accentColor,
        textColor: custom.textColor,
      }).unwrap();
      toast.success("Appearance saved");
      setCustomizePageOpen(false);
      reset();
    } catch {
      toast.error("Failed to save appearance");
    }
  };

  return (
    <Dialog open={customizePageOpen} onOpenChange={setCustomizePageOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Customize appearance</DialogTitle>
          <DialogDescription>
            Adjust background style and color palette for /{data?.slug}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(savePage)} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground">
              Background style
            </label>
            <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-muted/50 p-1">
              {(["solid", "gradient", "image"] as const).map((type) => {
                const active = backgroundType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setBackgroundType(type)}
                    className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          {backgroundType === "solid" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Background color
              </label>
              <Controller
                name="backgroundColor"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-3 rounded-lg border border-input px-3 py-1.5">
                    <input
                      type="color"
                      value={field.value || "#ffffff"}
                      onChange={field.onChange}
                      className="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs uppercase text-muted-foreground">
                      {watchedBgColor || "#ffffff"}
                    </span>
                  </div>
                )}
              />
            </div>
          )}

          {backgroundType === "gradient" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Gradient CSS
              </label>
              <Controller
                name="backgroundGradient"
                control={control}
                render={({ field }) => (
                  <Input
                    type="text"
                    {...field}
                    placeholder="linear-gradient(135deg, #4f46e5, #0ea5e9)"
                    className="font-mono text-xs"
                  />
                )}
              />
            </div>
          )}

          {backgroundType === "image" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Background image URL
              </label>
              <Controller
                name="backgroundImageUrl"
                control={control}
                render={({ field }) => (
                  <Input
                    type="text"
                    {...field}
                    placeholder="https://example.com/backdrop.jpg"
                  />
                )}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Accent color
              </label>
              <Controller
                name="accentColor"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2.5 rounded-lg border border-input px-2.5 py-1.5">
                    <input
                      type="color"
                      value={field.value || "#4f46e5"}
                      onChange={field.onChange}
                      className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs uppercase text-muted-foreground">
                      {watchedAccentColor || "#4f46e5"}
                    </span>
                  </div>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Text color
              </label>
              <Controller
                name="textColor"
                control={control}
                render={({ field }) => (
                  <div className="flex items-center gap-2.5 rounded-lg border border-input px-2.5 py-1.5">
                    <input
                      type="color"
                      value={field.value || "#111827"}
                      onChange={field.onChange}
                      className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <span className="font-mono text-xs uppercase text-muted-foreground">
                      {watchedTextColor || "#111827"}
                    </span>
                  </div>
                )}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setCustomizePageOpen(false)}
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

export default CustomizeLinksInBioModal;
