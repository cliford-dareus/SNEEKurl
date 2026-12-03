import { Dispatch, SetStateAction } from "react";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Dialog,
} from "../ui/dialog";
import { Url } from "../../app/services/urlapi";
import { QRCodeSVG } from "qrcode.react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import { API_URL } from "../../Utils/common";
import { LuDownload, LuSlidersHorizontal } from "react-icons/lu";

const BASE_URL =
  API_URL || (typeof window !== "undefined" ? window.location.origin : "");

const EditQrModal = ({
  url,
  editQrActive,
  setQrActive,
}: {
  url: Url;
  editQrActive: boolean;
  setQrActive: Dispatch<SetStateAction<boolean>>;
}) => {
  const navigate = useNavigate();
  const qrValue = `${BASE_URL}/${url.short}`;

  const handleDownloadSvg = () => {
    const svgEl = document.getElementById(`qr-svg-${url.short}`);
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgEl);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `sneek-${url.short}-qr.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <Dialog open={editQrActive} onOpenChange={setQrActive}>
      <DialogContent className="sm:max-w-[380px]">
        <DialogHeader>
          <DialogTitle>QR code</DialogTitle>
          <DialogDescription className="truncate font-mono">
            sneek.co/{url.short}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center py-2">
          <div className="rounded-xl border border-border bg-white p-5">
            <QRCodeSVG
              id={`qr-svg-${url.short}`}
              size={184}
              value={qrValue}
              level="M"
            />
          </div>
          <p className="mt-3 max-w-full truncate text-xs text-muted-foreground">
            {url.longUrl}
          </p>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleDownloadSvg}
          >
            <LuDownload size={14} />
            Download SVG
          </Button>
          <Button
            type="button"
            size="sm"
            className="gap-1.5"
            onClick={() => {
              setQrActive(false);
              navigate("/qr/customize");
            }}
          >
            <LuSlidersHorizontal size={14} />
            Customize
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditQrModal;
