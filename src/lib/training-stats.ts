// Attendance since each member's last promotion. A plain module so the
// promotions page can compute it on the server and send only the totals.

export type TrainingStats = {
  /** Trainings the member attended since their last promotion (any group). */
  attended: number
  /** Trainings held for the member's own location and group in that time. */
  held: number
}

type StatsMember = { id: number; location: string; group: string; lastPromotion: string }
type StatsTraining = { date: string; location: string; group: string; members?: { id: number }[] }

export function trainingStatsSinceLastPromotion(
  members: StatsMember[],
  trainings: StatsTraining[],
): Record<number, TrainingStats> {
  const stats: Record<number, TrainingStats> = {}
  const since = new Map<number, number>()
  for (const member of members) {
    stats[member.id] = { attended: 0, held: 0 }
    since.set(member.id, new Date(member.lastPromotion).getTime())
  }

  for (const training of trainings) {
    const time = new Date(training.date).getTime()
    const present = new Set((training.members ?? []).map(attendee => attendee.id))

    for (const member of members) {
      if (time < (since.get(member.id) ?? 0)) continue
      if (training.location === member.location && training.group === member.group) {
        stats[member.id].held++
      }
      if (present.has(member.id)) stats[member.id].attended++
    }
  }

  return stats
}
