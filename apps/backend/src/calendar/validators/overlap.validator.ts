import { PrismaService } from '../../shared-kernel/prisma/prisma.service';

/**
 * Validates that there are no overlapping confirmed reservations for the target meeting room.
 * Returns true if an overlap exists, false otherwise.
 */
export async function checkRoomOverlap(
  prisma: PrismaService,
  tenantId: string,
  roomId: string,
  startTime: Date,
  endTime: Date,
  excludeEventId?: string,
): Promise<boolean> {
  const overlap = await prisma.calendarEvent.findFirst({
    where: {
      tenantId,
      roomId,
      status: 'CONFIRMED',
      id: excludeEventId ? { not: excludeEventId } : undefined,
      deletedAt: null,
      AND: [{ startTime: { lt: endTime } }, { endTime: { gt: startTime } }],
    },
  });

  return !!overlap;
}

/**
 * Checks if the organizer is already booked for another confirmed overlapping meeting.
 * Returns true if an overlap is found, false otherwise.
 */
export async function checkOrganizerOverlap(
  prisma: PrismaService,
  tenantId: string,
  organizerId: string,
  startTime: Date,
  endTime: Date,
  excludeEventId?: string,
): Promise<boolean> {
  const overlap = await prisma.calendarEvent.findFirst({
    where: {
      tenantId,
      organizerId,
      status: 'CONFIRMED',
      id: excludeEventId ? { not: excludeEventId } : undefined,
      deletedAt: null,
      AND: [{ startTime: { lt: endTime } }, { endTime: { gt: startTime } }],
    },
  });

  return !!overlap;
}
