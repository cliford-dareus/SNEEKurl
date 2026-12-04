import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import Input from "../ui/Input";
import Switch from "../ui/switch";

type Props = {
  control: any;
  setvalue: any;
};

const ChangePasswordSection = ({ control, setvalue }: Props) => {
  const [enable, setEnable] = useState(false);

  useEffect(() => {
    if (!enable) {
      setvalue("oldpassword", "");
      setvalue("newpassword", "");
    }
  }, [enable, setvalue]);

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">Change password</p>
          <p className="text-xs text-muted-foreground">
            Update your password by confirming your current one.
          </p>
        </div>
        <Switch label="password" isChecked={enable} fn={setEnable} />
      </div>

      {enable && (
        <div className="grid grid-cols-1 gap-4 pt-1 md:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="oldpassword"
              className="text-xs font-medium text-muted-foreground"
            >
              Current password
            </label>
            <Controller
              name="oldpassword"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="oldpassword"
                  type="password"
                  value={field.value ?? ""}
                  placeholder="Enter current password"
                />
              )}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="newpassword"
              className="text-xs font-medium text-muted-foreground"
            >
              New password
            </label>
            <Controller
              name="newpassword"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="newpassword"
                  type="password"
                  value={field.value ?? ""}
                  placeholder="Enter new password"
                />
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChangePasswordSection;
