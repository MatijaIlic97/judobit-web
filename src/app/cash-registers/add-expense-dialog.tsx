'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { DashLg } from 'react-bootstrap-icons'

type FormData = { date: string; value: number; description: string }

const toDateLocal = (date: Date) => {
  const offset = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

export function AddExpenseDialog({ location }: { location: string }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, reset } = useForm<FormData>({
    defaultValues: { date: toDateLocal(new Date()), value: 0, description: '' },
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/cash-registers/${location}/expenses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, value: Number(data.value) }),
      })
      if (!res.ok) throw new Error()
      toast.success('Expense added!')
      reset({ date: toDateLocal(new Date()), value: 0, description: '' })
      setOpen(false)
      router.refresh()
    } catch {
      toast.error('Failed to add expense')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        <DashLg /> Add Expense
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-4">
            <div>
              <Label>Date</Label>
              <Input {...register('date')} type="date" />
            </div>
            <div>
              <Label>Value (RSD)</Label>
              <Input {...register('value')} type="number" min={1} />
            </div>
            <div>
              <Label>Description</Label>
              <Input {...register('description')} placeholder="What was this expense for?" />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" variant="destructive" disabled={loading}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
