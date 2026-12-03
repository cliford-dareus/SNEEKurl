import { useForm } from "react-hook-form";
import Input from "../ui/Input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "../ui/dialog";
import { Dispatch, SetStateAction, useState } from "react";
import { Url } from "../../app/services/urlapi";
import { Button } from "../ui/button";
import {
  LuCheck,
  LuCopy,
  LuExternalLink,
  LuMail,
} from "react-icons/lu";
import { toast } from "react-toastify";

type Props = {
  shareActive: boolean;
  setShareActive: Dispatch<SetStateAction<boolean>>;
  url: Url;
};

const ShareLinkModal = ({ shareActive, setShareActive, url }: Props) => {
  const { register, reset, handleSubmit } = useForm<{ email: string }>();
  const [copied, setCopied] = useState(false);

  const shareUrl = `${
    typeof window !== "undefined" ? window.location.origin : "https://sneek.co"
  }/${url.short}`;
  const shareText = `Check out this link: ${shareUrl}`;

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      toast.success("Link copied");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleShareEmail = (data: { email: string }) => {
    if (!data.email) {
      toast.error("Enter an email address");
      return;
    }
    const subject = encodeURIComponent("Shared link");
    const body = encodeURIComponent(shareText);
    window.location.href = `mailto:${data.email}?subject=${subject}&body=${body}`;
    reset();
  };

  const socialLinks = [
    {
      label: "X / Twitter",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        shareUrl
      )}&text=${encodeURIComponent(shareText)}`,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        shareUrl
      )}`,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        shareUrl
      )}`,
    },
  ];

  return (
    <Dialog open={shareActive} onOpenChange={setShareActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription className="truncate font-mono">
            sneek.co/{url.short}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Copy link */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Short URL
            </label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                value={shareUrl}
                readOnly
                className="font-mono text-xs"
              />
              <Button
                type="button"
                size="sm"
                className="h-9 shrink-0 gap-1.5"
                onClick={handleCopyToClipboard}
              >
                {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </Button>
            </div>
          </div>

          {/* Email */}
          <form onSubmit={handleSubmit(handleShareEmail)} className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">
              Send via email
            </label>
            <div className="flex items-center gap-2">
              <Input
                {...register("email")}
                placeholder="colleague@company.com"
                type="email"
              />
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="h-9 shrink-0 gap-1.5"
              >
                <LuMail size={14} />
                <span>Send</span>
              </Button>
            </div>
          </form>

          {/* Social */}
          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">
              Share to platform
            </p>
            <div className="grid grid-cols-3 gap-2">
              {socialLinks.map((item) => (
                <Button
                  key={item.label}
                  variant="outline"
                  size="sm"
                  className="justify-between px-3 text-xs"
                  asChild
                >
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="truncate">{item.label}</span>
                    <LuExternalLink size={12} className="shrink-0 opacity-60" />
                  </a>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareLinkModal;
