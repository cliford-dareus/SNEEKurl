import { useState } from "react";
import { LuLink, LuPlus, LuTrash2 } from "react-icons/lu";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../../../../../ui/accordion";
import Input from "../../../../../ui/Input";
import { useEditor } from "../../../../../../hooks/use-editor";
import Transform from "./transform";
import Typography from "./typography";
import CreateLinkBlockModal from "../../../../../modals/create-link-block-modal";
import { Textarea } from "../../../../../ui/textarea";
import LinkSetting from "./link-setting";
import { Button } from "../../../../../ui/button";

const Settings = () => {
  const { state, dispatch } = useEditor();
  const [createLinkBlockActive, setCreateLinkBlockActive] = useState(false);

  const selected = state.editor.selectedElement;
  const isBodyOrEmpty = !selected?.id || selected.type === "__body";

  const handleCustomValuesChange = (e: any) => {
    const settingProperty = e.target.id;
    const value = e.target.value;
    const styleObject = { [settingProperty]: value };

    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...selected,
          content: {
            ...(Array.isArray(selected.content) ? {} : selected.content),
            ...styleObject,
          },
        },
      },
    });
  };

  const handleOnChange = (e: any) => {
    const styleSettings = e.target.id;
    const value = e.target.value;
    const styleObject = { [styleSettings]: value };

    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...selected,
          styles: {
            ...selected.styles,
            ...styleObject,
          },
        },
      },
    });
  };

  const handleSelectChange = (value: string, property: string) => {
    const styleObject = { [property]: value };

    dispatch({
      type: "UPDATE_ELEMENT",
      payload: {
        elementDetails: {
          ...selected,
          styles: {
            ...selected.styles,
            ...styleObject,
          },
        },
      },
    });
  };

  const handleDeleteSelected = () => {
    if (isBodyOrEmpty) return;
    dispatch({
      type: "DELETE_ELEMENT",
      payload: { elementDetails: selected },
    });
  };

  if (isBodyOrEmpty) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
        <p className="text-sm font-medium text-foreground">No block selected</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Select a block on the phone canvas to edit its content, typography,
          and spacing.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground">Selected block</p>
          <p className="truncate text-sm font-medium text-foreground">
            {selected.name || selected.type}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleDeleteSelected}
          aria-label="Delete selected block"
          className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
        >
          <LuTrash2 size={14} />
        </Button>
      </div>

      <Accordion
        type="multiple"
        className="w-full"
        defaultValue={["custom", "typography"]}
      >
        <AccordionItem value="custom" className="border-border">
          <AccordionTrigger className="py-3 text-sm font-medium hover:no-underline">
            Content
          </AccordionTrigger>
          <AccordionContent className="pb-4 pt-1">
            {(() => {
              if (
                Array.isArray(selected.content) &&
                selected.type !== "websiteList"
              ) {
                return (
                  <p className="text-xs text-muted-foreground">
                    Container holds child blocks. Drag or click blocks to insert
                    inside.
                  </p>
                );
              }

              switch (selected.category) {
                case "Text":
                  return (
                    <div className="space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <LuLink size={12} />
                        Text
                      </label>
                      <Textarea
                        id="innerText"
                        placeholder="Enter text..."
                        onChange={handleCustomValuesChange}
                        value={
                          !Array.isArray(selected.content)
                            ? selected.content.innerText || ""
                            : ""
                        }
                        className="min-h-[80px] text-sm"
                      />
                    </div>
                  );
                case "Basic":
                  switch (selected.type) {
                    case "image":
                      return (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                              <LuLink size={12} />
                              Image URL
                            </label>
                            <Input
                              id="imageUrl"
                              placeholder="https://..."
                              onChange={handleCustomValuesChange}
                              value={
                                !Array.isArray(selected.content)
                                  ? selected.content.imageUrl || ""
                                  : ""
                              }
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                              <LuLink size={12} />
                              Alt text
                            </label>
                            <Input
                              id="altText"
                              placeholder="Describe the image"
                              onChange={handleCustomValuesChange}
                              value={
                                !Array.isArray(selected.content)
                                  ? selected.content.altText || ""
                                  : ""
                              }
                            />
                          </div>
                        </div>
                      );
                    case "websiteList":
                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                              <LuLink size={12} />
                              Links
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-7 gap-1 text-xs"
                              onClick={() => setCreateLinkBlockActive(true)}
                            >
                              <LuPlus size={12} />
                              Add
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            Drag items in the canvas to reorder them.
                          </p>
                        </div>
                      );
                    case "link":
                      return (
                        <LinkSetting
                          handleCustomValuesChange={handleCustomValuesChange}
                        />
                      );
                    default:
                      return (
                        <p className="text-xs text-muted-foreground">
                          No content fields for this block.
                        </p>
                      );
                  }
                default:
                  return (
                    <p className="text-xs text-muted-foreground">
                      Adjust layout and spacing below.
                    </p>
                  );
              }
            })()}
          </AccordionContent>
        </AccordionItem>

        <Typography
          handleOnChange={handleOnChange}
          handleSelectChange={handleSelectChange}
        />
        <Transform handleOnChange={handleOnChange} />
      </Accordion>

      <CreateLinkBlockModal
        createLinkBlockActive={createLinkBlockActive}
        setCreateLinkBlockActive={setCreateLinkBlockActive}
        pageId={state.editor.id}
      />
    </>
  );
};

export default Settings;
