import classNames from "classnames";
import { LuTrash2 } from "react-icons/lu";
import EditorPage from "../../../editor-element";
import { useState } from "react";
import { useEditor } from "../../../../../../hooks/use-editor";
import { createEditorElement } from "../../element-factory";

type ContainerProps = { element: any };

const Container = ({ element }: ContainerProps) => {
  const { id, content, name, styles, type } = element;
  const { state, dispatch } = useEditor();
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const isSelected = state.editor.selectedElement.id === id;

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const componentType = e.dataTransfer.getData("componentType");
    if (!componentType) return;

    const elementDetails = createEditorElement(componentType);
    if (!elementDetails) return;

    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: id,
        elementDetails,
      },
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "copy";
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleOnClickBody = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    dispatch({
      type: "CHANGE_SELECTED_ELEMENT",
      payload: { elementDetails: element },
    });
  };

  const handleDeleteElement = () => {
    dispatch({ type: "DELETE_ELEMENT", payload: { elementDetails: element } });
  };

  const isEmptyContainer =
    type !== "__body" && Array.isArray(content) && content.length === 0;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={classNames("group relative my-1 rounded-lg transition-all", {
        "w-full max-w-full no-scrollbar":
          (type === "container" || type === "2Col") && !styles?.width,
        "h-fit": type === "container" && !styles?.height,
        "min-h-[80px] w-full": type === "__body",
        "flex flex-col md:flex-row": type === "2Col",
        "w-full": type === "__body",
        "ring-2 ring-primary ring-offset-1 ring-offset-background":
          isSelected &&
          !state.editor.liveMode &&
          type !== "__body" &&
          !isDraggingOver,
        "ring-2 ring-dashed ring-primary bg-primary/5": isDraggingOver,
        "border border-dashed border-border p-1.5":
          !state.editor.liveMode &&
          type !== "__body" &&
          !isSelected &&
          !isDraggingOver,
      })}
      style={{ width: styles?.width, height: styles?.height }}
      onClick={handleOnClickBody}
    >
      {isSelected && !state.editor.liveMode && type !== "__body" && (
        <div className="absolute -top-6 left-0 z-20 rounded-md bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground shadow-sm">
          {name}
        </div>
      )}

      <div
        style={{ ...styles, width: undefined, height: undefined }}
        className="h-full w-full"
      >
        {isEmptyContainer && !state.editor.liveMode ? (
          <div className="flex min-h-[56px] items-center justify-center rounded-md border border-dashed border-border/80 bg-muted/20 px-3 py-2 text-center text-xs text-muted-foreground">
            Drop blocks here
          </div>
        ) : (
          Array.isArray(content) &&
          content.map((childElement: any) => (
            <EditorPage key={childElement.id} element={childElement} />
          ))
        )}
      </div>

      {isSelected && !state.editor.liveMode && type !== "__body" && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteElement();
          }}
          className="absolute -top-6 right-0 z-20 inline-flex size-5 items-center justify-center rounded-md bg-destructive text-destructive-foreground shadow-sm transition-opacity hover:opacity-90"
          aria-label="Delete element"
        >
          <LuTrash2 size={11} />
        </button>
      )}
    </div>
  );
};

export default Container;
