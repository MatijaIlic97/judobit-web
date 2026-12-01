import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { QrScanner } from "./qr-scanner"

export default async function ScanPage() {
  const session = await getSession()
  if (!session) redirect("/auth/signin")

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-16">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-2">Training Check-In</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Scan the QR code shown by your trainer to mark attendance.
        </p>
        <QrScanner />
      </div>
    </main>
  )
}
