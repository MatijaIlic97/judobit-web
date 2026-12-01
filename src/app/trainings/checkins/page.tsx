import { fetchActiveTrainings } from "@/lib/actions"
import { QrCard } from "./qr-card"

export type ActiveTraining = {
  id: number
  date: string
  group: string
  location: string
  description: string
  createdAt: string
  checkInExpiresAt: string
  /** secret that goes in the QR link; check-in requires it (staff-only field) */
  checkinCode: string | null
}

export default async function CheckInsPage() {
  const trainings = (await fetchActiveTrainings()) as ActiveTraining[]

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <h1 className="text-4xl font-bold mb-2">Check-In QR Codes</h1>
        <p className="text-muted-foreground mb-8">
          Members and parents scan these to mark attendance. Each QR is valid for 45 minutes
          after the training is created.
        </p>

        {trainings.length === 0 ? (
          <p className="text-muted-foreground">
            No trainings currently have an open check-in window. Create a training to generate a QR code.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trainings.map((t) => (
              <QrCard key={t.id} training={t} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
