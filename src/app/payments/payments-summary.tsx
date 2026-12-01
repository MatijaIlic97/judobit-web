'use client'

import { useState } from 'react'
import { Payment } from './columns'

const toDateLocal = (date: Date) => {
    const offset = date.getTimezoneOffset() * 60000
    return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

// `payments` holds only the viewed month, so the day picker stays inside it.
export function PaymentsSummary({
    payments,
    year,
    month,
}: {
    payments: Payment[]
    year: number
    month: number
}) {
    const today = new Date()
    const firstDay = toDateLocal(new Date(year, month - 1, 1))
    const lastDay = toDateLocal(new Date(year, month, 0))
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month

    const [date, setDate] = useState(isCurrentMonth ? toDateLocal(today) : firstDay)

    const dayTotal = payments
        .filter(p => new Date(p.date).toISOString().slice(0, 10) === date)
        .reduce((sum, p) => sum + p.value, 0)
    const monthTotal = payments.reduce((sum, p) => sum + p.value, 0)

    return (
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-lg">
            <p className="flex items-center gap-2">
                Payments on
                <input
                    type="date"
                    value={date}
                    min={firstDay}
                    max={lastDay}
                    onChange={e => setDate(e.target.value)}
                    className="border rounded px-2 py-1 text-base"
                />
                : <span className="font-semibold">{dayTotal} RSD</span>
            </p>
            <p>
                Month total: <span className="font-semibold">{monthTotal} RSD</span>
            </p>
        </div>
    )
}
