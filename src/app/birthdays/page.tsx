import { fetchMembers } from '@/lib/actions'
import { BirthdayCalendar } from './birthday-calendar'

type RawMember = {
  id: number
  firstName: string
  lastName: string
  dob: string
  picture: string
  location: string
}

export default async function BirthdaysPage() {
  const members: RawMember[] = await fetchMembers()

  return (
    <main className="flex min-h-screen flex-col p-4 md:p-24">
      <div className="container w-full max-w-none px-0">
        <h1 className="text-4xl font-bold mb-8">Birthdays</h1>
        <BirthdayCalendar members={members} />
      </div> 
    </main>
  )
}
