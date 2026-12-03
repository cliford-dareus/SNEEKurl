import React, { SetStateAction, useEffect, useRef } from "react";
import { UseFormSetValue } from "react-hook-form";
import { FileProps, FileWithPreview } from "./modals/change-profile-image-modal";
import { LuImage, LuUpload } from "react-icons/lu";

type Props = {
  fileData: FileWithPreview[] | null;
  setValue: UseFormSetValue<FileProps>;
  setFileData: React.Dispatch<SetStateAction<FileWithPreview[] | null>>;
};

const ACCEPTED_TYPES = ["image/jpg", "image/png", "image/jpeg", "image/webp"];

const CustomDropzone = ({ fileData, setValue, setFileData }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.size > 1024 * 1024 * 2 || !ACCEPTED_TYPES.includes(file.type)) {
      return;
    }
    const fileUrl = URL.createObjectURL(file);
    const fileWithPreview = Object.assign(file, { preview: fileUrl });
    setFileData([fileWithPreview]);
  };

  const onDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.stopPropagation();
    event.preventDefault();
    handleFiles(event.dataTransfer.files);
  };

  useEffect(() => {
    setValue("image", (fileData as File[]) || []);
  }, [fileData, setValue]);

  useEffect(() => {
    return () => {
      if (!fileData) return;
      fileData.forEach((f) => URL.revokeObjectURL(f.preview));
    };
  }, [fileData]);

  const previewUrl = fileData?.[0]?.preview;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDrop={onDrop}
      onDragOver={(e) => {
        e.stopPropagation();
        e.preventDefault();
      }}
      className="flex h-44 w-full cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-4 text-center transition-colors hover:border-foreground/30 hover:bg-muted/40"
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {previewUrl ? (
        <div className="flex flex-col items-center gap-2">
          <img
            src={previewUrl}
            alt="Preview"
            className="size-20 rounded-full border border-border object-cover"
          />
          <p className="max-w-[220px] truncate text-xs text-muted-foreground">
            {fileData?.[0]?.name} · Click to replace
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground">
            <LuUpload size={18} />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">
              Click to browse or drag an image
            </p>
            <p className="mt-0.5 flex items-center justify-center gap-1 text-xs text-muted-foreground">
              <LuImage size={12} />
              PNG or JPG up to 2 MB
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomDropzone;
