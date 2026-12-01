'use client'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { homeForRole } from '@/lib/home-for-role'

type LoginForm = { email: string; password: string }

const SignInPage = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const loginForm = useForm<LoginForm>()

  const onLogin = async (data: LoginForm) => {
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        toast.error(result.error ?? 'Invalid credentials')
        return
      }

      router.refresh();
      router.push(homeForRole(result.role))
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center container">
      <div className="w-full max-w-sm border rounded-md p-8 space-y-4 bg-card text-card-foreground">
        <h1 className="text-2xl font-bold">Login</h1>
        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input {...loginForm.register('email')} type="email" placeholder="Email" />
          </div>
          <div>
            <Label>Password</Label>
            <Input {...loginForm.register('password')} type="password" placeholder="Password" />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          New here? Use the invite link your club sent you to set up your account.
        </p>
      </div>
    </main>
  )
};

export default SignInPage;
