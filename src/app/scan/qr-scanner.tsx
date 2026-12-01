'use client'

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import jsQR from "jsqr"
import { toast } from "sonner"
import { Camera, XLg } from "react-bootstrap-icons"
import { Button } from "@/components/ui/button"

const CHECKIN_PATH = /^\/checkin\/[^/]+\/?$/

// Turn scanned QR text into a same-origin /checkin/<id>?code=… path, or null if
// it isn't a check-in code. Only the `code` param is carried over — the query
// is rebuilt, so nothing else from the scanned text reaches the URL.
function checkInPathFromText(text: string): string | null {
  let url: URL
  try {
    // The QR encodes a full URL (possibly from another origin, e.g. prod
    // scanned in dev); a bare path is resolved against a dummy origin.
    url = new URL(text, "http://scan.invalid")
  } catch {
    return null
  }
  if (!CHECKIN_PATH.test(url.pathname)) return null

  const code = url.searchParams.get("code")
  return code
    ? `${url.pathname}?${new URLSearchParams({ code })}`
    : url.pathname
}

export function QrScanner() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)
  const handledRef = useRef(false)

  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const stop = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setScanning(false)
  }

  // Ensure the camera is released if the user navigates away or unmounts.
  useEffect(() => stop, [])

  const start = async () => {
    setError(null)
    handledRef.current = false

    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not supported in this browser.")
      return
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      })
      streamRef.current = stream
      setScanning(true)

      const video = videoRef.current
      if (!video) return
      video.srcObject = stream
      video.setAttribute("playsinline", "true")
      await video.play()

      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d", { willReadFrequently: true })

      const tick = () => {
        if (handledRef.current) return
        if (video.readyState === video.HAVE_ENOUGH_DATA && ctx) {
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const code = jsQR(image.data, image.width, image.height, {
            inversionAttempts: "dontInvert",
          })
          if (code) {
            const path = checkInPathFromText(code.data)
            if (path) {
              handledRef.current = true
              stop()
              toast.success("QR code detected!")
              router.push(path)
              return
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } catch (err) {
      console.error("Camera error:", err)
      setError(
        "Could not access the camera. Allow camera permission and make sure the page is served over HTTPS.",
      )
      stop()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg border bg-muted">
        <video
          ref={videoRef}
          className={`h-full w-full object-cover ${scanning ? "" : "hidden"}`}
          muted
          playsInline
        />
        {!scanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Camera size={40} />
            <span className="text-sm">Camera is off</span>
          </div>
        )}
        {scanning && (
          <div className="pointer-events-none absolute inset-8 rounded-lg border-2 border-white/80" />
        )}
      </div>

      {error && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {scanning ? (
        <Button type="button" variant="outline" size="lg" onClick={stop}>
          <XLg className="mr-1" /> Stop camera
        </Button>
      ) : (
        <Button type="button" size="lg" onClick={start}>
          <Camera className="mr-1" /> Open camera & scan
        </Button>
      )}

      <p className="text-sm text-muted-foreground">
        Point your camera at the training&apos;s QR code. You&apos;ll be taken to the check-in
        page automatically.
      </p>
    </div>
  )
}
