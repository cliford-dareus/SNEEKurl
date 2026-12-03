import {
  LuBox,
  LuCalendar,
  LuColumns,
  LuImage,
  LuLink2,
  LuList,
  LuMapPin,
  LuType,
} from "react-icons/lu";

export const blocks = [
  {
    label: "Container",
    id: "container",
    group: "layout",
    category: "Container",
    icon: <LuBox size={18} />,
  },
  {
    label: "2 Columns",
    id: "2Col",
    group: "layout",
    category: "Container",
    icon: <LuColumns size={18} />,
  },
  {
    label: "Link",
    id: "link",
    group: "block",
    category: "block",
    icon: <LuLink2 size={18} />,
  },
  {
    label: "Text",
    id: "p",
    group: "block",
    category: "block",
    icon: <LuType size={18} />,
  },
  {
    label: "Website list",
    id: "websiteList",
    group: "block",
    category: "block",
    icon: <LuList size={18} />,
  },
  {
    label: "Image",
    id: "image",
    group: "block",
    category: "block",
    icon: <LuImage size={18} />,
  },
  {
    label: "Calendar",
    id: "calendar",
    group: "block",
    category: "block",
    icon: <LuCalendar size={18} />,
  },
  {
    label: "Map",
    id: "map",
    group: "block",
    category: "block",
    icon: <LuMapPin size={18} />,
  },
];