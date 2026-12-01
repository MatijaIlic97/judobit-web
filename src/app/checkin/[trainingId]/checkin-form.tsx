'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { toast } from "sonner"
import { CheckLg } from "react-bootstrap-icons"
import { Button } from "@/components/ui/button"
import type { CheckInInfo } from "@/lib/actions"

export function CheckInForm({
  trainingId,
  code,
  info,
}: {
  trainingId: number
  /** the secret from the training's QR code */
  code: string
  info: CheckInInfo
}) {
  const router = useRouter()
  const [submitting, setSubmitting] = useState(false)

  // Pre-select whoever is already checked in so re-submitting is idempotent-friendly.
  const [selected, setSelected] = useState<number[]>(
    info.eligible.filter((e) => e.alreadyCheckedIn).map((e) => e.id),
  )

  if (info.expired) {
    return (
      <div className="rounded-md border border-destructive/40 bg-destructive/10 p-4 text-destructive">
        Check-in for this training is closed. The QR code is only valid for 45 minutes.
      </div>
    )
  }

  if (info.eligible.length === 0) {
    return (
      <p className="text-muted-foreground">
        There is nobody linked to your account who can be checked in to this training.
      </p>
    )
  }

  const isParentFlow = info.eligible.length > 1

  const toggle = (id: number) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )

  const submit = async (memberIds: number[]) => {
    if (memberIds.length === 0) {
      toast.error("Select at least one person.")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch(`/api/trainings/${trainingId}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memberIds, code }),
      })
      if (res.status === 403) {
        toast.error("This check-in link isn't valid — scan the QR code at the training.")
        return
      }
      if (res.status === 410) {
        toast.error("Check-in is closed for this training.")
        router.refresh()
        return
      }
      if (!res.ok) throw new Error("Failed")
      toast.success("Attendance recorded!")
      router.refresh()
    } catch {
      toast.error("Failed to record attendance.")
    } finally {
      setSubmitting(false)
    }
  }

  // Single member checking themselves in.
  if (!isParentFlow) {
    const me = info.eligible[0]
    return (
      <div className="flex flex-col gap-4">
        <p className="text-lg font-semibold">
          {me.firstName} {me.lastName}
        </p>
        {me.alreadyCheckedIn ? (
          <div className="flex items-center gap-2 rounded-md border border-green-500/40 bg-green-500/10 p-4 text-green-600">
            <CheckLg /> You are checked in for this training.
          </div>
        ) : (
          <Button
            type="button"
            size="lg"
            disabled={submitting}
            onClick={() => submit([me.id])}
          >
            {submitting ? "Checking in..." : "I'm here"}
          </Button>
        )}
      </div>
    )
  }

  // Parent choosing which children attended.
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">Select who attended:</p>
      <div className="flex flex-col gap-2">
        {info.eligible.map((child) => {
          const checked = selected.includes(child.id)
          return (
            <label
              key={child.id}
              className="flex items-center gap-3 rounded-md border p-3 cursor-pointer transition-colors hover:bg-accent"
            >
              <input
                type="checkbox"
                className="w-5 h-5"
                checked={checked}
                onChange={() => toggle(child.id)}
              />
              {child.picture ? (
                <Image
                  src={child.picture}
                  alt={`${child.firstName} ${child.lastName}`}
                  width={40}
                  height={40}
                  unoptimized
                  className="h-10 w-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                  {child.firstName?.[0]}
                  {child.lastName?.[0]}
                </div>
              )}
              <span className="font-medium">
                {child.firstName} {child.lastName}
              </span>
              {child.alreadyCheckedIn && (
                <span className="ml-auto text-xs text-green-600">checked in</span>
              )}
            </label>
          )
        })}
      </div>
      <Button
        type="button"
        size="lg"
        disabled={submitting}
        onClick={() => submit(selected)}
      >
        {submitting ? "Saving..." : "Confirm attendance"}
      </Button>
    </div>
  )
}
