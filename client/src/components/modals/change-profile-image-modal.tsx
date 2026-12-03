import { Dispatch, SetStateAction, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { SubmitHandler, useForm } from "react-hook-form";
import { generateReactHelpers } from "@uploadthing/react/hooks";
import CustomDropzone from "../custom-dropzone";
import { useUpdateUserProfileImageMutation } from "../../app/services/user";
import { API_URL } from "../../Utils/common";
import { toast } from "react-toastify";

type Props = {
  editProfileActive: boolean;
  setEditProfileActive: Dispatch<SetStateAction<boolean>>;
};

export type FileProps = {
  image: File[];
};

export interface FileWithPreview extends File {
  preview: string;
}

const { useUploadThing } = generateReactHelpers({
  url: `${API_URL}/api/uploadthing`,
});

const ChangeProfileImageModal = ({
  editProfileActive,
  setEditProfileActive,
}: Props) => {
  const { startUpload, isUploading } = useUploadThing("videoAndImage", {});
  const { handleSubmit, setValue, reset } = useForm<FileProps>();
  const [fileData, setFileData] = useState<FileWithPreview[] | null>(null);
  const [updateProfileImage, { isLoading }] =
    useUpdateUserProfileImageMutation();

  const handleProfileChange: SubmitHandler<FileProps> = async (formData) => {
    if (!fileData?.length) {
      toast.error("Please select an image first");
      return;
    }
    try {
      const image = await startUpload(formData.image).then((res) => {
        const formattedImages = res?.map((img) => ({
          id: img.key,
          name: img.key.split("_")[1] ?? img.key,
          url: img.url,
        }));
        return formattedImages ?? null;
      });

      await updateProfileImage(JSON.stringify(image)).unwrap();
      toast.success("Profile photo updated");
      reset();
      setFileData(null);
      setEditProfileActive(false);
    } catch {
      toast.error("Upload service unavailable");
    }
  };

  return (
    <Dialog open={editProfileActive} onOpenChange={setEditProfileActive}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update profile photo</DialogTitle>
          <DialogDescription>
            Upload a JPG or PNG image (up to 2 MB).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleProfileChange)} className="space-y-4">
          <CustomDropzone
            fileData={fileData}
            setValue={setValue}
            setFileData={setFileData}
          />

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setEditProfileActive(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={!fileData?.length || isUploading || isLoading}
            >
              {isUploading || isLoading ? "Uploading..." : "Save photo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangeProfileImageModal;
