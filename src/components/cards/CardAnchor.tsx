interface CardAnchorProps {
  side: "left" | "right";
  visible?: boolean;
}

export function CardAnchor({ side, visible = false }: CardAnchorProps) {
  if (!visible) return null;
  return (
    <div
      className={`absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border-2 border-current bg-white opacity-60 transition-all hover:scale-150 hover:opacity-100 ${
        side === "left" ? "-left-1" : "-right-1"
      }`}
    />
  );
}
