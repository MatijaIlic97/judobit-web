import { getSession } from '@/lib/session'
import Link from 'next/link'

const BirthdaysLink = async () => {
  const session = await getSession()
  return (
    <div className="flex items-center">
      {session?.user && <Link href="/birthdays">Birthdays</Link>}
    </div>
  )
}

export default BirthdaysLink
