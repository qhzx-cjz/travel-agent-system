import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

async function getTripOrFail(tripId: string, userId: string) {
  const trip = await prisma.tripPlan.findUnique({
    where: { id: tripId },
    include: { cards: true, links: true, messages: { orderBy: { timestamp: "asc" } } },
  });
  if (!trip || trip.userId !== userId) return null;
  return trip;
}

function serializeTrip(trip: NonNullable<Awaited<ReturnType<typeof getTripOrFail>>>) {
  return {
    id: trip.id,
    title: trip.title,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    totalDays: trip.totalDays,
    budget: trip.budget,
    cards: trip.cards.map((c) => ({
      id: c.id,
      tripPlanId: c.tripPlanId,
      title: c.title,
      category: c.category,
      dayIndex: c.dayIndex,
      daySpan: c.daySpan,
      startHour: c.startHour,
      startMinute: c.startMinute,
      durationMinutes: c.durationMinutes,
      location: c.location,
      description: c.description,
      cost: c.cost,
      notes: c.notes,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })),
    links: trip.links.map((l) => ({
      id: l.id,
      tripPlanId: l.tripPlanId,
      fromCardId: l.fromCardId,
      toCardId: l.toCardId,
    })),
    messages: trip.messages.map((m) => ({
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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ tripId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tripId } = await params;
  const trip = await getTripOrFail(tripId, session.user.id);
  if (!trip) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ trip: serializeTrip(trip) });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ tripId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tripId } = await params;
  const existing = await getTripOrFail(tripId, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const { title, destination, startDate, endDate, budget, cards, links, messages } = body;

  const start = startDate ? new Date(startDate) : new Date(existing.startDate);
  const end = endDate ? new Date(endDate) : new Date(existing.endDate);
  const totalDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;

  // Update trip and replace all cards/links in a transaction
  await prisma.$transaction(async (tx) => {
    // Delete existing cards, links and messages
    await tx.cardLink.deleteMany({ where: { tripPlanId: tripId } });
    await tx.travelCard.deleteMany({ where: { tripPlanId: tripId } });
    await tx.chatMessage.deleteMany({ where: { tripPlanId: tripId } });

    // Update trip metadata
    await tx.tripPlan.update({
      where: { id: tripId },
      data: {
        title: title ?? existing.title,
        destination: destination ?? existing.destination,
        startDate: startDate ?? existing.startDate,
        endDate: endDate ?? existing.endDate,
        totalDays: Math.max(totalDays, 1),
        budget: budget ?? existing.budget,
      },
    });

    // Re-create cards
    if (cards?.length) {
      for (const c of cards) {
        await tx.travelCard.create({
          data: {
            id: c.id,
            tripPlanId: tripId,
            title: c.title,
            category: c.category,
            dayIndex: c.dayIndex,
            daySpan: c.daySpan ?? 1,
            startHour: c.startHour,
            startMinute: c.startMinute ?? 0,
            durationMinutes: c.durationMinutes,
            location: c.location ?? "",
            description: c.description ?? "",
            cost: c.cost ?? 0,
            notes: c.notes ?? "",
          },
        });
      }
    }

    // Re-create links
    if (links?.length) {
      for (const l of links) {
        await tx.cardLink.create({
          data: {
            id: l.id,
            tripPlanId: tripId,
            fromCardId: l.fromCardId,
            toCardId: l.toCardId,
          },
        });
      }
    }

    // Re-create messages
    if (messages?.length) {
      for (const m of messages) {
        await tx.chatMessage.create({
          data: {
            id: m.id,
            tripPlanId: tripId,
            role: m.role,
            content: m.content,
            type: m.type ?? "text",
            metadata: m.metadata ?? null,
            timestamp: m.timestamp ?? 0,
          },
        });
      }
    }
  });

  const updated = await getTripOrFail(tripId, session.user.id);
  if (!updated) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }

  return NextResponse.json({ trip: serializeTrip(updated) });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ tripId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { tripId } = await params;
  const existing = await getTripOrFail(tripId, session.user.id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.tripPlan.delete({ where: { id: tripId } });

  return NextResponse.json({ success: true });
}
