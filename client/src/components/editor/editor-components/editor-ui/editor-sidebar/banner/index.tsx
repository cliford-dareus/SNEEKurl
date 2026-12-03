import classNames from "classnames";
import { LuCheck } from "react-icons/lu";
import { BannerTheme, useEditor } from "../../../../../../hooks/use-editor";
import banners from "./theme-banners";

const ThemeBanner = () => {
  const { state, dispatch } = useEditor();

  const handleThemeChange = (selectedTheme: BannerTheme) => {
    dispatch({ type: "SET_THEME", payload: { theme: selectedTheme } });
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {banners.map((data) => {
        const isSelected = state.editor.theme?.id === data.id;
        return (
          <button
            key={data.id}
            type="button"
            onClick={() => handleThemeChange(data)}
            className={classNames(
              "group relative flex h-20 w-full flex-col justify-between overflow-hidden rounded-lg border text-left transition-all",
              isSelected
                ? "border-primary ring-2 ring-primary/30"
                : "border-border hover:border-foreground/30"
            )}
            style={{
              background: data.backgroundGradient,
              backgroundSize: data.backgroundSize || undefined,
            }}
          >
            <div className="flex items-start justify-between p-2">
              <span className="text-[11px] font-medium text-white/95 drop-shadow-sm">
                {data.name || `Theme ${data.id}`}
              </span>
              {isSelected && (
                <span className="flex size-4 items-center justify-center rounded-full bg-white text-zinc-900 shadow-sm">
                  <LuCheck size={10} />
                </span>
              )}
            </div>

            <div
              className="pointer-events-none w-full overflow-hidden leading-[0]"
              style={{
                fill: data.backgroundColor || "hsl(var(--background))",
              }}
            >
              <svg
                viewBox="0 0 1440 120"
                preserveAspectRatio="none"
                className="block h-4 w-full"
              >
                <path d="M0,120 Q720,20 1440,120 L1440,120 L0,120 Z" />
              </svg>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ThemeBanner;
