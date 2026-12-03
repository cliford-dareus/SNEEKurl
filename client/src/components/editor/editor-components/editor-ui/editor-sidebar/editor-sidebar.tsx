import { DragEvent, useEffect, useState } from "react";
import { useEditor } from "../../../../../hooks/use-editor";
import { blocks } from "../blocks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../../ui/tabs";
import Setting from "./settings";
import ThemeBanner from "./banner";
import { createEditorElement } from "../element-factory";

const EditorSidebar = () => {
  const { state, dispatch } = useEditor();
  const [activeTab, setActiveTab] = useState("block");

  const handleStartBlockDrag = (e: DragEvent<HTMLButtonElement>, type: string) => {
    if (!type) return;
    e.dataTransfer.setData("componentType", type);
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleAddBlock = (type: string) => {
    const elementDetails = createEditorElement(type);
    if (!elementDetails) return;

    const selected = state.editor.selectedElement;
    const canContainChildren =
      selected &&
      (selected.type === "container" || selected.type === "__body") &&
      Array.isArray(selected.content);

    const targetContainerId = canContainChildren ? selected.id : "__body";

    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: targetContainerId,
        elementDetails,
      },
    });
  };

  useEffect(() => {
    if (
      state.editor.selectedElement.id &&
      state.editor.selectedElement.id !== "__body"
    ) {
      setActiveTab("setting");
    }
  }, [state.editor.selectedElement.id]);

  return (
    <aside className="flex h-full flex-col overflow-hidden">
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex h-full flex-col overflow-hidden"
      >
        <TabsList className="grid w-full shrink-0 grid-cols-3">
          <TabsTrigger value="block" className="text-xs">
            Blocks
          </TabsTrigger>
          <TabsTrigger value="layout" className="text-xs">
            Layouts
          </TabsTrigger>
          <TabsTrigger value="setting" className="text-xs">
            Inspector
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="block"
          className="mt-4 flex-1 space-y-6 overflow-y-auto pr-0.5"
        >
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-medium text-muted-foreground">
                Blocks
              </h3>
              <span className="text-[11px] text-muted-foreground">
                Click or drag
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {blocks
                .filter((block) => block.group === "block")
                .map((block) => (
                  <button
                    key={block.id}
                    type="button"
                    draggable
                    onDragStart={(e) => handleStartBlockDrag(e, block.id)}
                    onClick={() => handleAddBlock(block.id)}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-background p-3 text-center transition-colors hover:border-primary/40 hover:bg-muted/40 active:scale-[0.98]"
                  >
                    <span className="text-primary">{block.icon}</span>
                    <span className="text-xs font-medium text-foreground">
                      {block.label}
                    </span>
                  </button>
                ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 text-xs font-medium text-muted-foreground">
              Themes
            </h3>
            <ThemeBanner />
          </div>
        </TabsContent>

        <TabsContent
          value="layout"
          className="mt-4 flex-1 overflow-y-auto pr-0.5"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-medium text-muted-foreground">
              Containers
            </h3>
            <span className="text-[11px] text-muted-foreground">
              Click or drag
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {blocks
              .filter((block) => block.group === "layout")
              .map((block) => (
                <button
                  key={block.id}
                  type="button"
                  draggable
                  onDragStart={(e) => handleStartBlockDrag(e, block.id)}
                  onClick={() => handleAddBlock(block.id)}
                  className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-border bg-background p-3 text-center transition-colors hover:border-primary/40 hover:bg-muted/40 active:scale-[0.98]"
                >
                  <span className="text-primary">{block.icon}</span>
                  <span className="text-xs font-medium text-foreground">
                    {block.label}
                  </span>
                </button>
              ))}
          </div>
        </TabsContent>

        <TabsContent
          value="setting"
          className="mt-4 flex-1 overflow-y-auto pr-0.5"
        >
          <Setting />
        </TabsContent>
      </Tabs>
    </aside>
  );
};

export default EditorSidebar;
