"use client";

import { useState, useCallback, useRef, useEffect, memo, useContext } from "react";
import { useDraggable } from "@dnd-kit/core";
import { useAppStore } from "@/lib/store";
import {
  CARD_DEFAULT_HEIGHT,
  CARD_ROW_GAP,
  DENSITY_FULL_MIN,
  DENSITY_MEDIUM_MIN,
} from "@/lib/types";
import type { TravelCard as TravelCardType, CardCategory } from "@/lib/types";
import { formatCardTimeLabel, formatHM } from "@/lib/utils/time";
import type { CardSegment } from "@/lib/utils/time";
import { TimelineContext } from "@/lib/contexts/TimelineContext";
import { CardCategoryIcon } from "./CardCategoryIcon";
import { CardAnchor } from "./CardAnchor";
import { ResizeHandle } from "./ResizeHandle";
import { CardContextMenu } from "./CardContextMenu";
import { CardTooltip } from "./CardTooltip";
import { useEscapeHandler } from "@/lib/hooks/useHotkeys";

interface TravelCardProps {
  card: TravelCardType;
  segment: CardSegment;
  rowIndex: number;
}

const CATEGORY_STYLES: Record<
  CardCategory,
  { bg: string; border: string; text: string; accent: string }
> = {
  transport: {
    bg: "bg-blue-50",
    border: "border-blue-300",
    text: "text-blue-900",
    accent: "text-blue-600",
  },
  sightseeing: {
    bg: "bg-green-50",
    border: "border-green-300",
    text: "text-green-900",
    accent: "text-green-600",
  },
  dining: {
    bg: "bg-orange-50",
    border: "border-orange-300",
    text: "text-orange-900",
    accent: "text-orange-600",
  },
  accommodation: {
    bg: "bg-purple-50",
    border: "border-purple-300",
    text: "text-purple-900",
    accent: "text-purple-600",
  },
  shopping: {
    bg: "bg-pink-50",
    border: "border-pink-300",
    text: "text-pink-900",
    accent: "text-pink-600",
  },
  other: {
    bg: "bg-gray-50",
    border: "border-gray-300",
    text: "text-gray-900",
    accent: "text-gray-600",
  },
};

export const TravelCard = memo(function TravelCard({ card, segment, rowIndex }: TravelCardProps) {
  const selectedId = useAppStore((s) => s.selectedCardId);
  const selectCard = useAppStore((s) => s.selectCard);
  const updateCard = useAppStore((s) => s.updateCard);
  const deleteCard = useAppStore((s) => s.deleteCard);
  const addCard = useAppStore((s) => s.addCard);
  const { cardTopOffset } = useContext(TimelineContext);

  const isCrossDay = card.daySpan > 1;
  // Use unique draggable id for cross-day segments so each segment is independently draggable
  const dragId = isCrossDay ? `${card.id}::seg${segment.dayIndex}` : card.id;
  // Resize handles only appear on first/last segment via isFirstSegment/isLastSegment

  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: dragId,
      data: {
        cardId: card.id,
        originalDayIndex: card.dayIndex,
        originalStartMinutes: card.startHour * 60 + card.startMinute,
      },
    });

  const isSelected = selectedId === card.id;
  const styles = CATEGORY_STYLES[card.category];

  const top = rowIndex * (CARD_DEFAULT_HEIGHT + CARD_ROW_GAP) + cardTopOffset;
  const width = segment.width;
  const height = CARD_DEFAULT_HEIGHT;

  const density: "full" | "medium" | "narrow" =
    width >= DENSITY_FULL_MIN
      ? "full"
      : width >= DENSITY_MEDIUM_MIN
        ? "medium"
        : "narrow";

  const timeLabel = formatCardTimeLabel(card);

  const showLeftAnchor = isSelected && segment.isFirstSegment;
  const showRightAnchor = isSelected && segment.isLastSegment;

  const [contextMenuPos, setContextMenuPos] = useState<{ x: number; y: number } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [tooltipRect, setTooltipRect] = useState<DOMRect | null>(null);

  useEscapeHandler(30, useCallback(() => {
    if (isEditing) {
      setEditTitle(card.title);
      setIsEditing(false);
      return true;
    }
    return false;
  }, [isEditing, card.title]));
  const [editTitle, setEditTitle] = useState(card.title);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      selectCard(isSelected ? null : card.id);
    },
    [isSelected, card.id, selectCard],
  );

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setContextMenuPos({ x: e.clientX, y: e.clientY });
    },
    [],
  );

  const handleMouseEnter = useCallback(
    (e: React.MouseEvent) => {
      setIsHovered(true);
      setTooltipRect(e.currentTarget.getBoundingClientRect());
    },
    [],
  );

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setEditTitle(card.title);
      setIsEditing(true);
    },
    [card.title],
  );

  const commitEdit = useCallback(() => {
    const trimmed = editTitle.trim();
    if (trimmed && trimmed !== card.title) {
      updateCard(card.id, { title: trimmed });
    }
    setIsEditing(false);
  }, [editTitle, card.title, card.id, updateCard]);

  const handleEditKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.stopPropagation();
        commitEdit();
      }
      if (e.key === "Escape") {
        e.stopPropagation();
        setEditTitle(card.title);
        setIsEditing(false);
      }
    },
    [commitEdit, card.title],
  );

  const handleCopy = useCallback(() => {
    const newCard: TravelCardType = {
      ...card,
      id: crypto.randomUUID(),
      title: `${card.title} (副本)`,
      dayIndex: card.dayIndex,
      startHour: card.startHour,
      startMinute: card.startMinute,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addCard(newCard);
  }, [card, addCard]);

  const handleChangeCategory = useCallback(
    (cat: CardCategory) => {
      updateCard(card.id, { category: cat });
    },
    [card.id, updateCard],
  );

  const segmentBorders =
    !segment.isFirstSegment && !segment.isLastSegment
      ? "border-l-2 border-r-2 border-dashed"
      : !segment.isFirstSegment
        ? "border-l-2 border-dashed"
        : !segment.isLastSegment
          ? "border-r-2 border-dashed"
          : "border";

  const dragTransform = transform
    ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
    : undefined;

  return (
    <>
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onDoubleClick={handleDoubleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          position: "absolute",
          left: segment.left,
          top,
          width,
          height,
          transform: dragTransform,
          zIndex: isDragging ? 50 : isSelected ? 5 : undefined,
          opacity: isDragging ? 0.85 : undefined,
          touchAction: "none",
        }}
        className={`group overflow-hidden rounded-lg ${styles.bg} ${styles.border} ${segmentBorders} transition-shadow duration-150 hover:shadow-md cursor-grab active:cursor-grabbing ${
          isDragging
            ? "shadow-xl"
            : isSelected
              ? "ring-2 ring-amber-400 shadow-md"
              : "shadow-sm"
        }`}
      >
        {density === "full" && (
          <div className="flex h-full flex-col px-3 py-1.5">
            <div className={`flex items-center gap-1.5 ${styles.accent}`}>
              <CardCategoryIcon category={card.category} size={13} />
              <span className="text-[11px] font-medium tabular-nums">
                {timeLabel}
              </span>
              {card.cost > 0 && (
                <span className="ml-auto text-[11px] font-medium opacity-70">
                  ¥{card.cost}
                </span>
              )}
            </div>
            {isEditing ? (
              <input
                ref={editInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleEditKeyDown}
                onClick={(e) => e.stopPropagation()}
                className={`mt-0.5 w-full truncate rounded border border-amber-400 bg-white px-1 text-sm font-semibold ${styles.text} outline-none`}
              />
            ) : (
              <div className={`mt-0.5 truncate text-sm font-semibold ${styles.text}`}>
                {card.title}
              </div>
            )}
            {card.location && (
              <div className="truncate text-[11px] text-[#8b7355]">
                {card.location}
              </div>
            )}
          </div>
        )}

        {density === "medium" && (
          <div className="flex h-full flex-col px-2.5 py-1.5">
            <div className={`flex items-center gap-1.5 ${styles.accent}`}>
              <CardCategoryIcon category={card.category} size={12} />
              <span className="text-[10px] font-medium tabular-nums">
                {timeLabel}
              </span>
            </div>
            {isEditing ? (
              <input
                ref={editInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleEditKeyDown}
                onClick={(e) => e.stopPropagation()}
                className={`mt-0.5 w-full truncate rounded border border-amber-400 bg-white px-1 text-xs font-semibold ${styles.text} outline-none`}
              />
            ) : (
              <div className={`mt-0.5 truncate text-xs font-semibold ${styles.text}`}>
                {card.title}
              </div>
            )}
            {card.location && (
              <div className="truncate text-[10px] text-[#8b7355]">
                {card.location}
              </div>
            )}
          </div>
        )}

        {density === "narrow" && (
          <div className="flex h-full flex-col px-2 py-1.5">
            <div className={`flex items-center gap-1 ${styles.accent}`}>
              <CardCategoryIcon category={card.category} size={11} />
              <span className="text-[10px] tabular-nums">{timeLabel}</span>
            </div>
            {isEditing ? (
              <input
                ref={editInputRef}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleEditKeyDown}
                onClick={(e) => e.stopPropagation()}
                className={`mt-0.5 w-full truncate rounded border border-amber-400 bg-white px-1 text-[11px] font-semibold ${styles.text} outline-none`}
              />
            ) : (
              <div className={`mt-0.5 truncate text-[11px] font-semibold ${styles.text}`}>
                {card.title}
              </div>
            )}
          </div>
        )}

        <CardAnchor side="left" visible={showLeftAnchor} />
        <CardAnchor side="right" visible={showRightAnchor} />

        {segment.isFirstSegment && (
          <span className={styles.accent}>
            <ResizeHandle card={card} side="left" />
          </span>
        )}
        {segment.isLastSegment && (
          <span className={styles.accent}>
            <ResizeHandle card={card} side="right" />
          </span>
        )}
      </div>

      {contextMenuPos && (
        <CardContextMenu
          card={card}
          position={contextMenuPos}
          onClose={() => setContextMenuPos(null)}
          onDelete={() => deleteCard(card.id)}
          onCopy={handleCopy}
          onChangeCategory={handleChangeCategory}
        />
      )}

      <CardTooltip
        card={card}
        rect={tooltipRect}
        visible={isHovered && !isDragging}
      />
    </>
  );
});
