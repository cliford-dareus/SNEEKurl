import { useState } from "react";
import { Url, useDeleteUrlMutation } from "../app/services/urlapi";
import { getSiteUrl } from "../Utils/getSiteUrl";
import VisitLinkButton from "./visit-link-button";
import {
  LuBarChart,
  LuCheck,
  LuCopy,
  LuFileEdit,
  LuLink2,
  LuMoreVertical,
  LuQrCode,
  LuShare2,
  LuTrash2,
} from "react-icons/lu";
import { Link } from "react-router-dom";
import EditLinkModal from "./modals/edit-link-modal";
import EditQrModal from "./modals/edit-qr-modal";
import ShareLinkModal from "./modals/share-link-modal";
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover";
import { Button } from "./ui/button";

const LinkCard = ({ url, plan }: { url: Url; plan: string }) => {
  const [editActive, setEditActive] = useState(false);
  const [qrActive, setQrActive] = useState(false);
  const [shareActive, setShareActive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [faviconError, setFaviconError] = useState(false);
  const [deleteUrl] = useDeleteUrlMutation();

  const domain = getSiteUrl(url.longUrl);
  const shortHost = `${window.location.host}/${url.short}`;
  const createdLabel = url.createdAt
    ? new Date(url.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      })
    : null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${url.short}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <>
      <div className="flex items-center gap-3.5 rounded-xl border border-border bg-card px-4 py-3.5 transition-colors duration-150 hover:bg-muted/30">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-muted-foreground">
          {!faviconError && domain ? (
            <img
              className="size-4 rounded-sm"
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
              loading="lazy"
              referrerPolicy="no-referrer"
              alt=""
              onError={() => setFaviconError(true)}
            />
          ) : (
            <LuLink2 size={15} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <VisitLinkButton url={url.short}>
              <span className="truncate text-sm font-medium text-foreground hover:text-primary hover:underline">
                sneek.co/{url.short}
              </span>
            </VisitLinkButton>
            <span aria-hidden="true" className="text-xs text-muted-foreground">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {Number(url.totalClicks || 0).toLocaleString()}{" "}
              {url.totalClicks === 1 ? "click" : "clicks"}
            </span>
            {createdLabel && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden text-xs text-muted-foreground sm:inline"
                >
                  ·
                </span>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  {createdLabel}
                </span>
              </>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {url.longUrl}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleCopy}
            aria-label={`Copy ${shortHost}`}
            title="Copy short URL"
          >
            {copied ? (
              <LuCheck size={14} className="text-primary" />
            ) : (
              <LuCopy size={14} />
            )}
          </Button>

          <Button variant="ghost" size="icon-sm" asChild title="Analytics">
            <Link to={`/analytics/${url.short}`} aria-label="Analytics">
              <LuBarChart size={15} />
            </Link>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setQrActive(true)}
            aria-label="QR code"
            title="QR code"
          >
            <LuQrCode size={15} />
          </Button>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="More options">
                <LuMoreVertical size={15} />
              </Button>
            </PopoverTrigger>

            <PopoverContent
              side="bottom"
              align="end"
              className="w-40 border border-border bg-popover p-1 shadow-md"
            >
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
                onClick={() => setShareActive(true)}
              >
                <LuShare2 size={14} />
                Share
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
                onClick={() => setEditActive(true)}
              >
                <LuFileEdit size={14} />
                Edit
              </button>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
                onClick={() => deleteUrl(url.short)}
              >
                <LuTrash2 size={14} />
                Delete
              </button>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      <EditLinkModal
        url={url}
        editActive={editActive}
        setEditActive={setEditActive}
        plan={plan}
      />

      <EditQrModal
        url={url}
        setQrActive={setQrActive}
        editQrActive={qrActive}
      />

      <ShareLinkModal
        shareActive={shareActive}
        setShareActive={setShareActive}
        url={url}
      />
    </>
  );
};

export default LinkCard;
