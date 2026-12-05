import { LoaderCircle, Trash2 } from 'lucide-react'
import { useState, type SyntheticEvent } from 'react'
import { useNavigate } from 'react-router'
import { fieldErrorClass, inputClass } from '@/components/form'
import { PasswordInput } from '@/components/PasswordInput'
import { showToast } from '@/components/toast'
import { accountErrorMessage, errorCode } from '@/features/account/accountErrors'
import { useDeleteAccount } from '@/features/account/useAccount'
import { FormAlert } from '@/features/auth/FormAlert'

/** Danger zone: two steps (button, then password + "Delete for good?"), like other deletes */
export function DeleteAccountSection() {
  const navigate = useNavigate()
  const remove = useDeleteAccount()
  const [asking, setAsking] = useState(false)
  const [password, setPassword] = useState('')
  const [empty, setEmpty] = useState(false)

  const keep = () => {
    setAsking(false)
    setPassword('')
    setEmpty(false)
    remove.reset()
  }

  const submit = (event: SyntheticEvent) => {
    event.preventDefault()
    if (!password) {
      setEmpty(true)
      return
    }
    remove.mutate(
      { currentPassword: password },
      {
        onSuccess: () => {
          showToast({ title: 'Your account was deleted', text: 'Goodbye, and thank you.' })
          navigate('/', { replace: true })
        },
      },
    )
  }

  const wrongPassword = errorCode(remove.error) === 'WRONG_PASSWORD'
  const fieldError = wrongPassword
    ? accountErrorMessage(remove.error)
    : empty && !password
      ? 'Enter your current password.'
      : undefined
  const formError = remove.error && !wrongPassword ? accountErrorMessage(remove.error) : null

  return (
    <section
      aria-labelledby="delete-account-heading"
      className="space-y-3 rounded-xl border border-danger bg-surface p-4 sm:p-6"
    >
      <h2 id="delete-account-heading" className="text-xl font-semibold text-danger">
        Delete my account
      </h2>
      <p className="text-sm text-muted">
        Your cart and your login are removed for good. Your past orders stay in the shop's records
        but are no longer linked to you. This can't be undone.
      </p>

      {!asking ? (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-danger px-4 font-semibold text-danger hover:bg-page"
        >
          <Trash2 className="size-4" aria-hidden="true" />
          Delete my account
        </button>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {formError && <FormAlert>{formError}</FormAlert>}
          <div className="space-y-1">
            <label htmlFor="delete-password" className="block font-medium text-ink">
              Current password
            </label>
            <PasswordInput
              id="delete-password"
              autoFocus
              autoComplete="current-password"
              value={password}
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={fieldError ? 'delete-password-error' : undefined}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
            {fieldError && (
              <p id="delete-password-error" className={fieldErrorClass}>
                {fieldError}
              </p>
            )}
          </div>
          <div role="group" aria-label="Delete your account?" className="space-y-2">
            <p className="font-medium text-ink">Delete your account for good?</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={remove.isPending}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-danger px-5 font-semibold text-on-danger disabled:cursor-not-allowed disabled:opacity-60"
              >
                {remove.isPending && (
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                )}
                {remove.isPending ? 'Deleting…' : 'Delete for good'}
              </button>
              <button
                type="button"
                onClick={keep}
                disabled={remove.isPending}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-page"
              >
                Keep my account
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  )
}
