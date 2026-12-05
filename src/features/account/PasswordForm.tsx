import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import { primaryButtonClass } from '@/components/form'
import { FormField } from '@/components/FormField'
import { PasswordInput } from '@/components/PasswordInput'
import { showToast } from '@/components/toast'
import { accountErrorMessage } from '@/features/account/accountErrors'
import { useChangePassword } from '@/features/account/useAccount'
import { FormAlert } from '@/features/auth/FormAlert'

// "Confirm" is checked here only; it is never sent to the server
const schema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'Use at least 8 characters.').max(72, 'Use at most 72.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "The passwords don't match.",
    path: ['confirmPassword'],
  })
  .refine((v) => v.newPassword !== v.currentPassword, {
    message: 'Choose a new password that is different from the current one.',
    path: ['newPassword'],
  })
type PasswordValues = z.infer<typeof schema>

const empty: PasswordValues = { currentPassword: '', newPassword: '', confirmPassword: '' }

export function PasswordForm() {
  const change = useChangePassword()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<PasswordValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: empty,
  })

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) => {
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          reset(empty)
          showToast({
            title: 'Password changed',
            text: 'Your other devices were logged out. This one stays logged in.',
          })
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) return
          if (error.code === 'WRONG_PASSWORD') {
            setError('currentPassword', { message: accountErrorMessage(error) })
          } else if (error.code === 'SAME_PASSWORD') {
            setError('newPassword', { message: accountErrorMessage(error) })
          } else if (error.fieldErrors.newPassword) {
            setError('newPassword', { message: error.fieldErrors.newPassword[0] })
          }
        },
      },
    )
  })

  const error = change.error
  const shownAtField =
    error instanceof ApiError &&
    (error.code === 'WRONG_PASSWORD' ||
      error.code === 'SAME_PASSWORD' ||
      Boolean(error.fieldErrors.newPassword))
  const formError = error && !shownAtField ? accountErrorMessage(error) : null

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="password-heading"
      className="space-y-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <div className="space-y-1">
        <h2 id="password-heading" className="text-xl font-semibold">
          Change password
        </h2>
        <p className="text-sm text-muted">
          You stay logged in here. Every other device is logged out.
        </p>
      </div>
      {formError && <FormAlert>{formError}</FormAlert>}

      <FormField id="pw-current" label="Current password" error={errors.currentPassword?.message}>
        {(field) => (
          <PasswordInput
            {...field}
            autoComplete="current-password"
            {...register('currentPassword')}
          />
        )}
      </FormField>
      <FormField
        id="pw-new"
        label="New password"
        hint="8 to 72 characters"
        error={errors.newPassword?.message}
      >
        {(field) => (
          <PasswordInput
            {...field}
            autoComplete="new-password"
            {...register('newPassword', { deps: ['confirmPassword'] })}
          />
        )}
      </FormField>
      <FormField
        id="pw-confirm"
        label="Confirm new password"
        error={errors.confirmPassword?.message}
      >
        {(field) => (
          <PasswordInput {...field} autoComplete="new-password" {...register('confirmPassword')} />
        )}
      </FormField>

      <div className="flex justify-end border-t border-line pt-5">
        <button
          type="submit"
          disabled={change.isPending}
          className={`${primaryButtonClass} sm:w-auto`}
        >
          {change.isPending && (
            <LoaderCircle
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {change.isPending ? 'Changing…' : 'Change password'}
        </button>
      </div>
    </form>
  )
}
