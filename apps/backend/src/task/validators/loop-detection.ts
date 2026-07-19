import { PrismaService } from '../../shared-kernel/prisma/prisma.service';

/**
 * Checks if introducing a dependency where `taskId` depends on `requiredTaskId` creates a cycle.
 * Returns true if a cycle is detected, false otherwise.
 */
export async function detectDependencyCycle(
  prisma: PrismaService,
  taskId: string,
  requiredTaskId: string,
): Promise<boolean> {
  if (taskId === requiredTaskId) {
    return true;
  }

  const visited = new Set<string>();
  const queue = [requiredTaskId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (currentId === taskId) {
      return true;
    }

    if (!visited.has(currentId)) {
      visited.add(currentId);

      const deps = await prisma.taskDependency.findMany({
        where: { taskId: currentId },
        select: { requiredTaskId: true },
      });

      for (const d of deps) {
        if (!visited.has(d.requiredTaskId)) {
          queue.push(d.requiredTaskId);
        }
      }
    }
  }

  return false;
}
