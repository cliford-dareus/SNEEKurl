import classNames from "classnames";
import { useEditor } from "../../hooks/use-editor";
import { useGetPageQuery } from "../../app/services/page";
import React, { useEffect, useRef, useState } from "react";
import EditorPage from "./editor-components/editor-element";
import { createEditorElement } from "./editor-components/editor-ui/element-factory";

type Props = {
  pageId: string;
  liveMode?: boolean;
};

const PageEditor = ({ pageId, liveMode }: Props) => {
  const { state, dispatch } = useEditor();
  const { data, isSuccess } = useGetPageQuery({ id: pageId });
  const [avatarFailed, setAvatarFailed] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const handleWheel = (e: WheelEvent) => {
      const canScrollVertically =
        scrollContainer.scrollHeight > scrollContainer.clientHeight;
      if (canScrollVertically) {
        e.stopPropagation();
      }
    };

    scrollContainer.addEventListener("wheel", handleWheel, { passive: true });
    return () => {
      scrollContainer.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useEffect(() => {
    if (!isSuccess || !data) return;

    let elements = state.editor.elements;
    try {
      if (data.content) {
        const parsed = JSON.parse(data.content);
        if (Array.isArray(parsed)) elements = parsed;
      }
    } catch {
      // keep default
    }

    let theme = state.editor.theme;
    try {
      if (data.theme) {
        theme = JSON.parse(data.theme);
      }
    } catch {
      // keep default
    }

    setAvatarFailed(false);

    dispatch({
      type: "LOAD_DATA",
      payload: {
        elements,
        theme,
        withLive: !!liveMode,
        id: data._id,
        pageLinks: data.links || [],
        pageId: data.slug,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, data?._id, liveMode]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    dispatch({
      type: "CHANGE_SELECTED_ELEMENT",
      payload: {
        elementDetails: {
          content: [],
          id: "__body",
          name: "Body",
          styles: {},
          type: "__body",
          category: "Container",
        },
      },
    });
  };

  const handleCanvasDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const componentType = e.dataTransfer.getData("componentType");
    if (!componentType) return;

    const elementDetails = createEditorElement(componentType);
    if (!elementDetails) return;

    dispatch({
      type: "ADD_ELEMENT",
      payload: {
        containerId: "__body",
        elementDetails,
      },
    });
  };

  const displayName = data?.user?.username || data?.title || "Your Name";
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join("") || "SN";

  const surfaceBg = state.editor.theme?.backgroundColor || "hsl(var(--background))";
  const bodyElement = Array.isArray(state.editor.elements)
    ? state.editor.elements.find((el) => el.id === "__body")
    : undefined;
  const hasBlocks =
    Array.isArray(bodyElement?.content) && bodyElement.content.length > 0;

  return (
    <div
      className={classNames(
        "flex h-full flex-col overflow-hidden bg-background text-foreground"
      )}
      style={{
        backgroundColor: state.editor.theme?.backgroundColor || undefined,
        color: state.editor.theme?.textColor || undefined,
      }}
      onClick={handleClick}
    >
      {/* Banner */}
      <div
        className="relative flex h-[132px] w-full shrink-0 flex-col justify-between overflow-hidden"
        style={{
          background:
            state.editor.theme?.backgroundGradient ||
            "linear-gradient(135deg, #312e81 0%, #4f46e5 55%, #6366f1 100%)",
          backgroundSize: state.editor.theme?.backgroundSize || undefined,
        }}
      >
        <div className="relative z-10 flex w-full items-center justify-between px-5 pt-6">
          <div className="flex items-center gap-2">
            <svg
              viewBox="0 0 24 24"
              className="size-4 text-white"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="3"
                y="3"
                width="8"
                height="8"
                rx="2"
                fill="currentColor"
                fillOpacity="0.9"
              />
              <rect
                x="13"
                y="13"
                width="8"
                height="8"
                rx="2"
                fill="currentColor"
                fillOpacity="0.65"
              />
              <path
                d="M13 7h4a2 2 0 0 1 2 2v2M11 17H7a2 2 0 0 1-2-2v-2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-xs font-semibold tracking-tight text-white/95">
              {state.editor.theme?.headerBrandName || "SNEEK"}
            </span>
          </div>
        </div>

        <div className="absolute bottom-[-1px] left-0 right-0 w-full overflow-hidden leading-[0]">
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="block h-9 w-full"
            style={{ fill: surfaceBg }}
          >
            <path d="M0,80 Q720,10 1440,80 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </div>

      {/* Avatar + name */}
      <div className="relative z-10 -mt-10 flex shrink-0 flex-col items-center px-4 pb-2">
        <div
          className="flex size-20 items-center justify-center overflow-hidden rounded-full border-4 bg-muted shadow-md"
          style={{ borderColor: surfaceBg }}
        >
          {data?.avatarUrl && !avatarFailed ? (
            <img
              src={data.avatarUrl}
              alt={displayName}
              className="size-full object-cover"
              referrerPolicy="no-referrer"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span className="text-lg font-semibold tracking-tight text-foreground">
              {initials}
            </span>
          )}
        </div>

        <div className="mt-2.5 text-center">
          <h1
            className="text-lg font-semibold tracking-tight"
            style={{ color: data?.accentColor || "inherit" }}
          >
            {displayName}
          </h1>
          {data?.description && (
            <p
              className="mt-1 max-w-[280px] text-xs leading-relaxed text-muted-foreground"
              style={{ color: data?.textColor || undefined }}
            >
              {data.description}
            </p>
          )}
        </div>
      </div>

      {/* Blocks canvas — drop zone */}
      <div
        ref={scrollRef}
        onDragOver={handleCanvasDragOver}
        onDrop={handleCanvasDrop}
        className="flex-1 overflow-y-auto overflow-x-hidden"
      >
        <div className="flex min-h-full flex-col items-center px-4 pb-6 pt-2">
          {!hasBlocks && !state.editor.liveMode ? (
            <div className="my-4 w-full rounded-lg border border-dashed border-border bg-muted/20 px-4 py-8 text-center">
              <p className="text-xs font-medium text-foreground">
                Your page is empty
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click or drag blocks from the inspector to build your page.
              </p>
            </div>
          ) : (
            Array.isArray(state.editor.elements) &&
            state.editor.elements.map((childElement, index) => (
              <EditorPage
                key={childElement.id || index}
                element={childElement}
              />
            ))
          )}

          <div className="mt-auto w-full max-w-md pt-6 text-center">
            <p className="text-[11px] font-medium text-muted-foreground/60">
              SNEEK
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageEditor;
