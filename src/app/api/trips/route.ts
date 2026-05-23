import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trips = await prisma.tripPlan.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      destination: true,
      startDate: true,
      endDate: true,
      totalDays: true,
      budget: true,
      updatedAt: true,
      _count: { select: { cards: true } },
    },
  });

  const result = trips.map((t) => ({
    id: t.id,
    title: t.title,
    destination: t.destination,
    startDate: t.startDate,
    endDate: t.endDate,
    totalDays: t.totalDays,
    budget: t.budget,
    cardCount: t._count.cards,
    updatedAt: t.updatedAt.toISOString(),
  }));

  return NextResponse.json({ trips: result });
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, destination, startDate, endDate, budget, cards, links, messages } = body;

  if (!title || !destination || !startDate || !endDate) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;

  try {
    const trip = await prisma.tripPlan.create({
      data: {
        userId: session.user.id,
        title,
        destination,
        startDate,
        endDate,
        totalDays: Math.max(totalDays, 1),
        budget: budget ?? 0,
        cards: cards?.length
          ? {
              create: cards.map((c: Record<string, unknown>) => ({
                id: c.id as string,
                title: c.title as string,
                category: c.category as string,
                dayIndex: c.dayIndex as number,
                daySpan: (c.daySpan as number) ?? 1,
                startHour: c.startHour as number,
                startMinute: (c.startMinute as number) ?? 0,
                durationMinutes: c.durationMinutes as number,
                location: (c.location as string) ?? "",
                description: (c.description as string) ?? "",
                cost: (c.cost as number) ?? 0,
                notes: (c.notes as string) ?? "",
              })),
            }
          : undefined,
        links: links?.length
          ? {
              create: links.map((l: Record<string, unknown>) => ({
                id: l.id as string,
                fromCardId: l.fromCardId as string,
                toCardId: l.toCardId as string,
              })),
            }
          : undefined,
        messages: messages?.length
          ? {
              create: messages.map((m: Record<string, unknown>) => ({
                id: m.id as string,
                role: m.role as string,
                content: m.content as string,
                type: (m.type as string) ?? "text",
                metadata: m.metadata ?? null,
                timestamp: (m.timestamp as number) ?? 0,
              })),
            }
          : undefined,
      },
      include: {
        cards: true,
        links: true,
        messages: true,
      },
    });

    return NextResponse.json({ trip: serializeTrip(trip) }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[POST /api/trips] Create failed:", message, err);
    return NextResponse.json({ error: "Failed to create trip", detail: message }, { status: 500 });
  }
}

function serializeTrip(trip: {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  budget: number;
  cards: Array<Record<string, unknown>>;
  links: Array<Record<string, unknown>>;
  messages?: Array<Record<string, unknown>>;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: trip.id,
    title: trip.title,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    totalDays: trip.totalDays,
    budget: trip.budget,
    cards: trip.cards.map((c) => ({
      ...c,
      createdAt: (c.createdAt as Date).toISOString(),
      updatedAt: (c.updatedAt as Date).toISOString(),
    })),
    links: trip.links,
    messages: (trip.messages ?? []).map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      type: m.type,
      metadata: m.metadata,
      timestamp: Number(m.timestamp),
    })),
    createdAt: trip.createdAt.toISOString(),
    updatedAt: trip.updatedAt.toISOString(),
  };
}
