import { createContext } from "react";

export const TimelineContext = createContext<{
  columnWidth: number;
  hourWidth: number;
  cardTopOffset: number;
}>({ columnWidth: 400, hourWidth: 20, cardTopOffset: 8 });
