'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { homeForRole } from '@/lib/home-for-role'
import { MIN_PASSWORD_LENGTH } from '@/lib/auth-limits'

type SetupFields = { password: string; confirmPassword: string }

function Card({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center container">
      <div className="w-full max-w-sm border rounded-md p-8 space-y-4 bg-card text-card-foreground">
        {children}
      </div>
    </main>
  )
}

export function SetupForm({ token }: { token: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  // set once the backend has rejected the link, so the form gives way to help
  const [linkError, setLinkError] = useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<SetupFields>()

  if (!token) {
    return (
      <Card>
        <h1 className="text-2xl font-bold">Invite link incomplete</h1>
        <p className="text-sm text-muted-foreground">
          This link is missing its code. Open the full link your club sent you,
          or ask them for a new one.
        </p>
        <Link href="/auth/signin" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
          Go to login
        </Link>
      </Card>
    )
  }

  if (linkError) {
    return (
      <Card>
        <h1 className="text-2xl font-bold">Link no longer works</h1>
        <p className="text-sm text-muted-foreground">
          {linkError} Invite links can only be used once and expire after a
          week. Ask your club for a new link — or, if you&apos;ve already set
          your password, just log in.
        </p>
        <Link href="/auth/signin" className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400">
          Go to login
        </Link>
      </Card>
    )
  }

  const onSubmit = async (data: SetupFields) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/setup-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password: data.password }),
      })
      const result = await res.json().catch(() => null)

      if (res.status === 401) {
        setLinkError('This invite link is invalid or has expired.')
        return
      }
      if (!res.ok) {
        // includes the rate limiter's 429, which the route turns into a
        // "try again in a minute" message
        toast.error(result?.error ?? 'Failed to set up account')
        return
      }

      toast.success('Account set up! Welcome!')
      router.refresh()
      router.push(homeForRole(result?.role))
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-bold">Set Up Your Account</h1>
      <p className="text-sm text-muted-foreground">
        Welcome! Choose a password to finish setting up your account.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
            aria-invalid={errors.password ? true : undefined}
            {...register('password', {
              required: 'Choose a password',
              minLength: {
                value: MIN_PASSWORD_LENGTH,
                message: `Use at least ${MIN_PASSWORD_LENGTH} characters`,
              },
            })}
          />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            aria-invalid={errors.confirmPassword ? true : undefined}
            {...register('confirmPassword', { required: 'Repeat your password' })}
          />
          {errors.confirmPassword && (
            <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving...' : 'Complete Setup'}
        </Button>
      </form>
    </Card>
  )
}
