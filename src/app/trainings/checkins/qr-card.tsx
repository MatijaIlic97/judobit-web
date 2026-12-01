'use client'

import { useEffect, useState } from "react"
import QRCode from "qrcode"
import type { ActiveTraining } from "./page"

const CHECKIN_WINDOW_MS = 45 * 60 * 1000

// Check-in closes 45 minutes after the training was created.
function expiryFromCreatedAt(createdAt: string) {
  return new Date(createdAt).getTime() + CHECKIN_WINDOW_MS
}

function remaining(expiresAtMs: number) {
  return Math.max(0, expiresAtMs - Date.now())
}

function formatMs(ms: number) {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, "0")}`
}

export function QrCard({ training }: { training: ActiveTraining }) {
  const expiresAtMs = expiryFromCreatedAt(training.createdAt)
  const [dataUrl, setDataUrl] = useState<string>("")
  // Start null so the server render and first client render match (avoids Date.now()
  // hydration mismatch); the real countdown is computed after mount.
  const [msLeft, setMsLeft] = useState<number | null>(null)

  useEffect(() => {
    // the code proves the scanner was at the training; without it, knowing
    // the (sequential) training id isn't enough to check in
    const code = training.checkinCode ? `?code=${encodeURIComponent(training.checkinCode)}` : ""
    const url = `${window.location.origin}/checkin/${training.id}${code}`
    QRCode.toDataURL(url, { width: 320, margin: 1 })
      .then(setDataUrl)
      .catch(() => setDataUrl(""))
  }, [training.id, training.checkinCode])

  useEffect(() => {
    const update = () => setMsLeft(remaining(expiresAtMs))
    const initial = setTimeout(update, 0)
    const timer = setInterval(update, 1000)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
    }
  }, [expiresAtMs])

  const expired = msLeft !== null && msLeft <= 0

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border p-4">
      <div className="text-center">
        <p className="font-semibold">
          {new Date(training.date).toLocaleString("en-GB", { timeZone: "UTC" }).substring(0, 17)}
        </p>
        <p className="text-sm text-muted-foreground">
          {[training.group, training.location].filter(Boolean).join(" • ")}
        </p>
      </div>

      {expired ? (
        <div className="flex aspect-square w-full max-w-[320px] items-center justify-center rounded-md bg-muted text-muted-foreground">
          Check-in closed
        </div>
      ) : dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dataUrl}
          alt={`Check-in QR for training ${training.id}`}
          className="w-full max-w-[320px] rounded-md"
        />
      ) : (
        <div className="flex aspect-square w-full max-w-[320px] items-center justify-center rounded-md bg-muted text-muted-foreground">
          Generating…
        </div>
      )}

      <p className={`text-sm font-medium ${expired ? "text-destructive" : "text-muted-foreground"}`}>
        {msLeft === null ? " " : expired ? "Expired" : `Closes in ${formatMs(msLeft)}`}
      </p>
    </div>
  )
}
