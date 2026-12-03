import { EditorElement, useEditor } from "../../../../../../hooks/use-editor";
import { LuTrash2 } from "react-icons/lu";
import classNames from "classnames";
import React from "react";

type Props = {
  element: EditorElement;
  children: React.ReactNode;
  className?: string;
};

function ElementWrapper({ element, children, className }: Props) {
  const { state, dispatch } = useEditor();
  const isSelected = state.editor.selectedElement.id === element.id;

  const handleDeleteElement = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch({ type: "DELETE_ELEMENT", payload: { elementDetails: element } });
  };

  const handleOnClickBody = (e: React.MouseEvent) => {
    e.stopPropagation();
    dispatch({
      type: "CHANGE_SELECTED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  return (
    <div
      style={{
        width: element.styles.width || "100%",
        height: element.styles.height || "auto",
      }}
      className={classNames("group relative my-1.5 rounded-lg transition-all", className, {
        "ring-2 ring-primary ring-offset-1 ring-offset-background":
          isSelected && !state.editor.liveMode,
        "hover:ring-1 hover:ring-border":
          !state.editor.liveMode && !isSelected,
      })}
      onClick={handleOnClickBody}
    >
      {isSelected && !state.editor.liveMode && (
        <div className="absolute -top-6 left-0 z-20 flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground shadow-sm">
          <span>{element.name}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-lg">{children}</div>

      {isSelected &&
        !state.editor.liveMode &&
        state.editor.selectedElement.type !== "__body" && (
          <button
            type="button"
            onClick={handleDeleteElement}
            className="absolute -top-6 right-0 z-20 inline-flex size-5 items-center justify-center rounded-md bg-destructive text-destructive-foreground shadow-sm transition-opacity hover:opacity-90"
            aria-label="Delete block"
          >
            <LuTrash2 size={11} />
          </button>
        )}
    </div>
  );
}

export default ElementWrapper;
