'use client'

import { useRef, useState } from "react"
import { Check, Copy } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** What the backend returns when it issues an invite (create user / new link). */
export type Invite = { setupToken: string; setupTokenExpiresAt: string }

/** The page a new user opens to choose their password. */
export function inviteLink(token: string) {
  // Built from the current origin, so the same code gives a localhost link in
  // development and the real domain once deployed.
  const origin = typeof window === "undefined" ? "" : window.location.origin
  return `${origin}/auth/setup?token=${encodeURIComponent(token)}`
}

/** Shows a freshly issued invite link with a copy button. */
export function InviteLinkPanel({ invite }: { invite: Invite }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const link = inviteLink(invite.setupToken)
  const expires = new Date(invite.setupTokenExpiresAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success("Invite link copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // The clipboard API only exists on https and localhost — fall back to
      // selecting the text so the admin can copy it by hand.
      inputRef.current?.select()
      toast.error("Couldn't copy automatically — the link is selected, press Ctrl+C")
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="invite-link">Invite link</Label>
      <div className="flex gap-2">
        <Input
          id="invite-link"
          ref={inputRef}
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
          className="font-mono text-xs"
        />
        <Button type="button" variant="outline" onClick={handleCopy}>
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Send this to the user — opening it lets them choose their password. It
        works once and expires on {expires}. It won&apos;t be shown again, but
        you can make a new one from the Users table.
      </p>
    </div>
  )
}
