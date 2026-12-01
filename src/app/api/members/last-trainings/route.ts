import { authFetch } from "@/lib/authFetch";
import { BACKEND_URL } from "@/lib/constants";

type TrainingSummary = {
    date: string
    members?: { id: number }[]
}

/**
 * Map of member id -> the date of the most recent training they attended.
 * Derived from the training list, since the backend does not expose it on the
 * member record itself.
 */
export async function GET() {
    try {
        const res = await authFetch(`${BACKEND_URL}/training`, { cache: 'no-store' });

        if (!res.ok) {
            return Response.json({}, { status: res.status });
        }

        const trainings: TrainingSummary[] = await res.json();
        const lastTrainingByMember: Record<number, string> = {};

        for (const training of trainings ?? []) {
            for (const member of training.members ?? []) {
                const current = lastTrainingByMember[member.id];
                if (!current || new Date(training.date) > new Date(current)) {
                    lastTrainingByMember[member.id] = training.date;
                }
            }
        }

        return Response.json(lastTrainingByMember);
    } catch (error) {
        // The participant list still works without it, so degrade instead of failing.
        console.error('last-trainings error:', error);
        return Response.json({});
    }
}
