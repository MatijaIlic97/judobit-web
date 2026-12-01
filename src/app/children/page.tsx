// app/children/page.tsx
import Link from "next/link"
import Image from "next/image"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { fetchMyChildren } from "@/lib/actions"

export default async function ChildrenPage() {
  const session = await getSession()
  if (!session) redirect('/auth/signin')

  const children = await fetchMyChildren()

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-24">
      <div className="container w-full max-w-3xl px-0">
        <h1 className="text-4xl font-bold mb-8">
          My Children{" "}
          <span className="text-2xl font-normal text-muted-foreground">({children.length})</span>
        </h1>

        {children.length === 0 ? (
          <p className="text-muted-foreground">No children are linked to your account yet.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {children.map((child) => (
              <Link
                key={child.id}
                href={`/members/${child.id}`}
                className="flex items-center gap-4 rounded-md border p-4 transition-colors hover:bg-accent"
              >
                {child.picture ? (
                  <Image
                    src={child.picture}
                    alt={`${child.firstName} ${child.lastName}`}
                    width={64}
                    height={64}
                    unoptimized
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-lg font-semibold">
                    {child.firstName?.[0]}
                    {child.lastName?.[0]}
                  </div>
                )}
                <div>
                  <p className="text-lg font-semibold">
                    {child.firstName} {child.lastName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {[child.belt, child.location, child.group].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
