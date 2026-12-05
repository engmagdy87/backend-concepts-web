import { ErrorState } from '@/components/ErrorState'
import { DeleteAccountSection } from '@/features/account/DeleteAccountSection'
import { PasswordForm } from '@/features/account/PasswordForm'
import { ProfileForm } from '@/features/account/ProfileForm'
import { useMeQuery } from '@/features/auth/useAuth'

/** /account: edit my profile, change my password, delete my account */
export function AccountPage() {
  const me = useMeQuery()

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <title>My account · Nimble</title>
      <h1 className="text-3xl font-bold">My account</h1>

      {me.data ? (
        <>
          {/* key: after a save the form starts again from the saved values */}
          <ProfileForm key={`${me.data.id}-${me.data.email}`} user={me.data} />
          <PasswordForm />
          <DeleteAccountSection />
        </>
      ) : me.isError ? (
        <ErrorState message={me.error.message} onRetry={() => me.refetch()} />
      ) : (
        <div className="space-y-5 rounded-xl border border-line bg-surface p-6" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-4 w-24 rounded" />
              <div className="skeleton h-11 rounded-lg" />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
