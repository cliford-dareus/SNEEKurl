import { useEffect, useState } from "react";
import Switch from "../ui/switch";
import { Controller } from "react-hook-form";
import Input from "../ui/Input";
import { useAppSelector } from "../../app/hook";
import { selectCurrentUser } from "../../features/auth/authslice";

type Props = {
  control: any;
  password: string;
  setvalue: any;
  plan: string;
};

const PasswordEditSection = ({ control, password, setvalue, plan }: Props) => {
  const [enable, setEnable] = useState(!!password);
  const user = useAppSelector(selectCurrentUser);
  const canEdit = user.user.username !== "Guest" && plan !== "free";

  useEffect(() => {
    if (!enable) {
      setvalue("password", null);
    }
  }, [enable, setvalue]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-foreground">Password protection</span>
        <Switch
          label="password"
          isChecked={enable}
          fn={setEnable}
          disabled={!canEdit}
        />
      </div>

      {enable && (
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              type="password"
              placeholder="Enter link password"
            />
          )}
        />
      )}
    </div>
  );
};

export default PasswordEditSection;
