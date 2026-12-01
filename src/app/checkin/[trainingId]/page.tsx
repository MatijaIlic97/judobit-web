import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { fetchCheckInInfo } from "@/lib/actions"
import { CheckInForm } from "./checkin-form"
import { locationLabel } from "@/lib/locations"

export default async function CheckInPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainingId: string }>
  searchParams: Promise<{ code?: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/auth/signin")

  const { trainingId } = await params
  // the secret from the training's QR code; check-in is refused without it
  const { code } = await searchParams
  const info = await fetchCheckInInfo(trainingId)

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-16">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold mb-2">Training check-in</h1>

        {!info ? (
          <p className="text-muted-foreground">
            This training could not be found, or you are not allowed to check in here.
          </p>
        ) : !code ? (
          <p className="text-muted-foreground">
            This check-in link is incomplete — scan the QR code at the training.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              {new Date(info.training.date).toLocaleString("en-GB", { timeZone: "UTC" }).substring(0, 17)}
              {info.training.group ? ` • ${info.training.group}` : ""}
              {info.training.location ? ` • ${locationLabel(info.training.location)}` : ""}
            </p>
            <CheckInForm trainingId={info.training.id} code={code} info={info} />
          </>
        )}
      </div>
    </main>
  )
}
