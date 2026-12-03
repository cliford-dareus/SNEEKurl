import { EditorElement } from "../../../../hooks/use-editor";
import { defaultStyles } from "../../../../Utils/common";

export function createEditorElement(componentType: string): EditorElement | null {
  const newId = crypto.randomUUID();
  const base = {
    id: newId,
    styles: { ...defaultStyles },
  };

  switch (componentType) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
    case "h5":
    case "h6":
      return {
        ...base,
        name: `Heading ${componentType.charAt(1)}`,
        type: componentType,
        category: "Text",
        content: { innerText: `Heading ${componentType.charAt(1)}` },
        styles: {
          ...defaultStyles,
          color: "inherit",
          fontSize:
            componentType === "h1"
              ? "2rem"
              : componentType === "h2"
                ? "1.5rem"
                : componentType === "h3"
                  ? "1.25rem"
                  : "1.125rem",
          fontWeight: componentType === "h1" || componentType === "h2" ? "700" : "600",
          lineHeight: "1.25",
          marginBottom: "0.5rem",
        },
      };
    case "p":
      return {
        ...base,
        name: "Text",
        type: "p",
        category: "Text",
        content: { innerText: "Add a short bio or note..." },
        styles: {
          ...defaultStyles,
          color: "inherit",
          fontSize: "0.9375rem",
          lineHeight: "1.5",
        },
      };
    case "link":
      return {
        ...base,
        name: "Link",
        type: "link",
        category: "Basic",
        content: {
          innerText: "Visit my website",
          targetUrl: undefined,
          href: undefined,
        },
        styles: { ...defaultStyles },
      };
    case "image":
      return {
        ...base,
        name: "Image",
        type: "image",
        category: "Basic",
        content: { imageUrl: undefined, altText: undefined },
        styles: {},
      };
    case "websiteList":
      return {
        ...base,
        name: "Link list",
        type: "websiteList",
        category: "Basic",
        content: [],
        styles: { ...defaultStyles },
      };
    case "map":
      return {
        ...base,
        name: "Map",
        type: "map",
        category: "Basic",
        content: {},
        styles: { ...defaultStyles },
      };
    case "calendar":
      return {
        ...base,
        name: "Calendar",
        type: "calendar",
        category: "Basic",
        content: {},
        styles: { ...defaultStyles, display: "flex" },
      };
    case "container":
      return {
        ...base,
        name: "Container",
        type: "container",
        category: "Container",
        content: [],
        styles: { ...defaultStyles },
      };
    case "2Col":
      return {
        ...base,
        name: "Two columns",
        type: "2Col",
        category: "Container",
        content: [
          {
            content: [],
            id: crypto.randomUUID(),
            name: "Column 1",
            styles: { ...defaultStyles, width: "100%" },
            type: "container",
            category: "Container",
          },
          {
            content: [],
            id: crypto.randomUUID(),
            name: "Column 2",
            styles: { ...defaultStyles, width: "100%" },
            type: "container",
            category: "Container",
          },
        ],
        styles: { ...defaultStyles, display: "flex", gap: "8px" },
      };
    default:
      return null;
  }
}
