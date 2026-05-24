import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import type { TravelCard } from "@/lib/types";
import { CATEGORY_LABELS } from "@/lib/types";
import { formatHM } from "@/lib/utils/time";

const PAGE_WIDTH = 595; // A4 width at 72dpi
const PAGE_HEIGHT = 842; // A4 height at 72dpi
const CONTENT_WIDTH = 535; // page width - 2 * 30px margin
const CARD_COLORS: Record<string, { bar: string; bg: string }> = {
  transport: { bar: "#60A5FA", bg: "#EFF6FF" },
  sightseeing: { bar: "#34D399", bg: "#ECFDF5" },
  dining: { bar: "#FB923C", bg: "#FFF7ED" },
  accommodation: { bar: "#A78BFA", bg: "#F5F3FF" },
  shopping: { bar: "#F472B6", bg: "#FDF2F8" },
  other: { bar: "#9CA3AF", bg: "#F9FAFB" },
};

function groupCardsByDay(cards: TravelCard[]): Map<number, TravelCard[]> {
  const map = new Map<number, TravelCard[]>();
  for (const c of cards) {
    const list = map.get(c.dayIndex) ?? [];
    list.push(c);
    map.set(c.dayIndex, list);
  }
  // Sort by day
  return new Map([...map.entries()].sort((a, b) => a[0] - b[0]));
}

function buildTripHTML(
  title: string,
  destination: string,
  startDate: string,
  endDate: string,
  budget: number,
  days: Map<number, TravelCard[]>,
): string {
  const totalCost = [...days.values()].flat().reduce((s, c) => s + c.cost, 0);
  const dayCount = days.size;

  const daySections = [...days.entries()]
    .map(([dayIdx, cards]) => {
      const sorted = [...cards].sort((a, b) => a.startHour * 60 + a.startMinute - (b.startHour * 60 + b.startMinute));
      const cardsHTML = sorted
        .map((c) => {
          const color = CARD_COLORS[c.category] ?? CARD_COLORS.other;
          const start = formatHM(c.startHour, c.startMinute);
          const endMin = c.startHour * 60 + c.startMinute + c.durationMinutes;
          const end = formatHM(Math.floor(endMin / 60), endMin % 60);
          return `
            <div style="display:flex;align-items:stretch;margin-bottom:8px;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;background:${color.bg};">
              <div style="width:4px;flex-shrink:0;background:${color.bar};border-radius:4px 0 0 4px;"></div>
              <div style="flex:1;padding:8px 12px;">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:2px;">
                  <span style="font-weight:600;font-size:13px;color:#1D1D1F;">${escapeHtml(c.title)}</span>
                  <span style="font-size:11px;color:#616161;">${CATEGORY_LABELS[c.category]}</span>
                </div>
                <div style="display:flex;align-items:center;gap:12px;font-size:11px;color:#616161;">
                  <span>${start} - ${end}</span>
                  ${c.location ? `<span>${escapeHtml(c.location)}</span>` : ""}
                  ${c.cost > 0 ? `<span style="font-weight:500;color:#1D1D1F;">¥${c.cost}</span>` : ""}
                </div>
              </div>
            </div>`;
        })
        .join("");

      const dayCost = sorted.reduce((s, c) => s + c.cost, 0);
      return `
        <div style="margin-bottom:16px;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:2px solid #0078D4;">
            <span style="font-size:15px;font-weight:700;color:#1D1D1F;">第 ${dayIdx + 1} 天</span>
            <span style="font-size:12px;color:#616161;">${sorted.length} 个行程 · ¥${dayCost}</span>
          </div>
          ${cardsHTML}
        </div>`;
    })
    .join("");

  return `
    <div style="width:${CONTENT_WIDTH}px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;background:#ffffff;color:#1D1D1F;">
      <!-- Header -->
      <div style="padding:24px 0 16px 0;border-bottom:3px solid #0078D4;margin-bottom:20px;">
        <h1 style="margin:0 0 4px 0;font-size:22px;font-weight:700;color:#1D1D1F;">${escapeHtml(title) || "未命名行程"}</h1>
        <p style="margin:0;font-size:13px;color:#616161;">
          ${escapeHtml(destination)} · ${startDate} ~ ${endDate} · ${dayCount} 天
        </p>
      </div>

      <!-- Budget bar -->
      <div style="display:flex;align-items:center;gap:12px;padding:10px 14px;background:#F5F5F7;border-radius:10px;margin-bottom:20px;font-size:13px;">
        <span style="font-weight:600;color:#1D1D1F;">预算</span>
        <span style="font-weight:700;color:#0078D4;">¥${totalCost.toLocaleString()}</span>
        <span style="color:#8E8E93;">/ ¥${budget.toLocaleString()}</span>
        <div style="flex:1;height:6px;background:#e5e7eb;border-radius:3px;overflow:hidden;">
          <div style="height:100%;width:${budget > 0 ? Math.min((totalCost / budget) * 100, 100) : 0}%;background:#0078D4;border-radius:3px;"></div>
        </div>
        <span style="font-size:11px;color:#8E8E93;">${budget > 0 ? Math.round((totalCost / budget) * 100) : 0}%</span>
      </div>

      <!-- Day sections -->
      ${daySections}

      <!-- Footer -->
      <div style="text-align:center;padding:12px 0;margin-top:8px;border-top:1px solid #e5e7eb;font-size:10px;color:#8E8E93;">
        由 AI 智能旅行规划系统生成
      </div>
    </div>
  `;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function exportTripPDF(
  title: string,
  destination: string,
  startDate: string,
  endDate: string,
  budget: number,
  cards: TravelCard[],
) {
  const days = groupCardsByDay(cards);
  const html = buildTripHTML(title, destination, startDate, endDate, budget, days);

  // Render HTML in a hidden container
  const container = document.createElement("div");
  container.style.position = "absolute";
  container.style.left = "-9999px";
  container.style.top = "0";
  container.style.width = `${CONTENT_WIDTH}px`;
  container.innerHTML = html;
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const imgWidth = PAGE_WIDTH - 60; // 30px margins each side
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

    // Split across multiple pages if content is taller than one page
    const usableHeight = PAGE_HEIGHT - 60; // 30px top + 30px bottom margins
    const totalPages = Math.ceil(imgHeight / usableHeight);

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) pdf.addPage();

      const sy = page * usableHeight * (canvas.width / imgWidth);
      const sh = usableHeight * (canvas.width / imgWidth);
      const dh = usableHeight;

      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.min(sh, canvas.height - sy);
      const ctx = pageCanvas.getContext("2d")!;
      ctx.drawImage(canvas, 0, sy, canvas.width, pageCanvas.height, 0, 0, canvas.width, pageCanvas.height);

      const pageImgData = pageCanvas.toDataURL("image/png");
      const pageImgHeight = (pageCanvas.height * imgWidth) / canvas.width;
      pdf.addImage(pageImgData, "PNG", 30, 30, imgWidth, pageImgHeight);
    }

    const safeTitle = (title || "未命名行程").replace(/[<>:"/\\|?*]/g, "");
    pdf.save(`${safeTitle}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}
