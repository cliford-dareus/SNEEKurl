import { useState } from "react";
import { Link } from "react-router-dom";
import {
  LuArrowLeft,
  LuCheck,
  LuExternalLink,
  LuEye,
  LuPencil,
  LuSave,
} from "react-icons/lu";
import { toast } from "react-toastify";
import { Button } from "../../../ui/button";
import { useEditor } from "../../../../hooks/use-editor";
import { useUpdatePageMutation } from "../../../../app/services/page";

type EditorTopbarProps = {
  title?: string;
  slug?: string;
};

const EditorTopbar = ({ title, slug }: EditorTopbarProps) => {
  const { state, dispatch } = useEditor();
  const [upsertPage, { isLoading }] = useUpdatePageMutation();
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (!state.editor.id) {
      toast.error("Page not loaded yet");
      return;
    }

    try {
      await upsertPage({
        id: state.editor.id,
        content: JSON.stringify(state.editor.elements),
        theme: JSON.stringify(state.editor.theme),
      }).unwrap();

      toast.success("Page saved");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error(error);
      toast.error("Failed to save page");
    }
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/pages"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LuArrowLeft size={15} />
          <span>Pages</span>
        </Link>

        <span className="h-4 w-px bg-border" aria-hidden="true" />

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {title || "Untitled page"}
          </p>
          {slug && (
            <p className="truncate font-mono text-xs text-muted-foreground">
              /{slug}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant={state.editor.liveMode ? "secondary" : "outline"}
          size="sm"
          onClick={() => dispatch({ type: "TOGGLE_LIVE_MODE" })}
          className="gap-1.5"
        >
          {state.editor.liveMode ? (
            <>
              <LuPencil size={14} />
              <span>Edit</span>
            </>
          ) : (
            <>
              <LuEye size={14} />
              <span>Preview</span>
            </>
          )}
        </Button>

        {slug && (
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <a href={`/${slug}`} target="_blank" rel="noreferrer">
              <LuExternalLink size={14} />
              <span className="hidden sm:inline">Live</span>
            </a>
          </Button>
        )}

        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={isLoading || !state.editor.id}
          className="gap-1.5"
        >
          {isLoading ? (
            <span className="size-3.5 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
          ) : saved ? (
            <LuCheck size={14} />
          ) : (
            <LuSave size={14} />
          )}
          <span>{isLoading ? "Saving..." : saved ? "Saved" : "Save"}</span>
        </Button>
      </div>
    </header>
  );
};

export default EditorTopbar;
