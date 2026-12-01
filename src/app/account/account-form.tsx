'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Profile } from '@/lib/actions'
import { MIN_PASSWORD_LENGTH, TOO_MANY_ATTEMPTS } from '@/lib/auth-limits'
import { locationLabel } from '@/lib/locations'

type ProfileForm = {
  firstName: string
  lastName: string
  email: string
  location: string
}

type PasswordForm = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function AccountForm({ profile }: { profile: Profile }) {
  const router = useRouter()
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const { register: registerProfile, handleSubmit: handleProfile } = useForm<ProfileForm>({
    values: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      location: profile.location,
    },
  })

  const {
    register: registerPassword,
    handleSubmit: handlePassword,
    reset: resetPassword,
    getValues,
    formState: { errors },
  } = useForm<PasswordForm>()

  const onSaveProfile = async (data: ProfileForm) => {
    setSavingProfile(true)
    try {
      const res = await fetch('/api/auth/me', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (res.status === 409) {
        toast.error('A user with this email already exists')
        return
      }
      if (!res.ok) throw new Error('Failed')
      toast.success('Profile updated!')
      router.refresh()
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const onChangePassword = async (data: PasswordForm) => {
    setSavingPassword(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      })
      if (res.status === 401) {
        toast.error('Current password is incorrect')
        return
      }
      if (res.status === 429) {
        toast.error(TOO_MANY_ATTEMPTS)
        return
      }
      if (!res.ok) throw new Error('Failed')
      toast.success('Password changed!')
      resetPassword()
    } catch {
      toast.error('Failed to change password')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="space-y-10">
      {/* Profile */}
      <form onSubmit={handleProfile(onSaveProfile)} className="space-y-4 rounded-lg border p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Profile</h2>
          <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
            {profile.role}
          </span>
        </div>
        <div>
          <Label>First Name</Label>
          <Input {...registerProfile('firstName', { required: true })} placeholder="First name" />
        </div>
        <div>
          <Label>Last Name</Label>
          <Input {...registerProfile('lastName', { required: true })} placeholder="Last name" />
        </div>
        <div>
          <Label>Email</Label>
          <Input {...registerProfile('email', { required: true })} type="email" placeholder="Email" />
        </div>
        <div>
          <Label>Location</Label>
          <p className="text-sm">{locationLabel(profile.location)}</p>
        </div>
        <Button type="submit" disabled={savingProfile}>
          {savingProfile ? 'Saving...' : 'Save changes'}
        </Button>
      </form>

      {/* Password */}
      <form onSubmit={handlePassword(onChangePassword)} className="space-y-4 rounded-lg border p-6">
        <h2 className="text-xl font-semibold">Change Password</h2>
        <div>
          <Label>Current Password</Label>
          <Input
            type="password"
            {...registerPassword('currentPassword', { required: 'Current password is required' })}
          />
          {errors.currentPassword && (
            <p className="text-sm text-red-500">{errors.currentPassword.message}</p>
          )}
        </div>
        <div>
          <Label>New Password</Label>
          <Input
            type="password"
            {...registerPassword('newPassword', {
              required: 'New password is required',
              minLength: {
                value: MIN_PASSWORD_LENGTH,
                message: `Must be at least ${MIN_PASSWORD_LENGTH} characters`,
              },
            })}
          />
          {errors.newPassword && (
            <p className="text-sm text-red-500">{errors.newPassword.message}</p>
          )}
        </div>
        <div>
          <Label>Confirm New Password</Label>
          <Input
            type="password"
            {...registerPassword('confirmPassword', {
              required: 'Please confirm your new password',
              validate: (value) => value === getValues('newPassword') || 'Passwords do not match',
            })}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>
        <Button type="submit" disabled={savingPassword}>
          {savingPassword ? 'Saving...' : 'Change password'}
        </Button>
      </form>
    </div>
  )
}
