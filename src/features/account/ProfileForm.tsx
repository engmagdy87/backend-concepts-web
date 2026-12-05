import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import type { User } from '@/api/accountTypes'
import { ApiError } from '@/api/errors'
import { inputClass, primaryButtonClass } from '@/components/form'
import { FormField } from '@/components/FormField'
import { PasswordInput } from '@/components/PasswordInput'
import { showToast } from '@/components/toast'
import { accountErrorMessage } from '@/features/account/accountErrors'
import { useUpdateProfile } from '@/features/account/useAccount'
import { FormAlert } from '@/features/auth/FormAlert'

const nameRule = (label: string) =>
  z.string().trim().min(1, `Enter a ${label}.`).max(100, 'Use at most 100 characters.')

const sameEmail = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

function makeSchema(currentEmail: string) {
  return z
    .object({
      firstName: nameRule('first name'),
      lastName: nameRule('last name'),
      email: z.string().trim().min(1, 'Enter an email.').email('Enter a valid email.'),
      currentPassword: z.string(),
    })
    .refine((v) => sameEmail(v.email, currentEmail) || v.currentPassword.length > 0, {
      message: 'Enter your current password to change your email.',
      path: ['currentPassword'],
    })
}
type ProfileValues = z.infer<ReturnType<typeof makeSchema>>

export function ProfileForm({ user }: { user: User }) {
  const save = useUpdateProfile()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(makeSchema(user.email)),
    mode: 'onTouched',
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      currentPassword: '',
    },
  })
  const email = useWatch({ control, name: 'email' })
  const emailChanged = !sameEmail(email, user.email)

  const onSubmit = handleSubmit((values) => {
    const body = {
      firstName: values.firstName,
      lastName: values.lastName,
      ...(emailChanged && { email: values.email, currentPassword: values.currentPassword }),
    }
    save.mutate(body, {
      onSuccess: (response) => {
        reset({
          firstName: response.data.firstName,
          lastName: response.data.lastName,
          email: response.data.email,
          currentPassword: '',
        })
        showToast({ title: 'Profile saved' })
      },
      onError: (error) => {
        if (!(error instanceof ApiError)) return
        if (error.code === 'EMAIL_IN_USE')
          setError('email', { message: accountErrorMessage(error) })
        else if (error.code === 'WRONG_PASSWORD' || error.code === 'CURRENT_PASSWORD_REQUIRED') {
          setError('currentPassword', { message: accountErrorMessage(error) })
        }
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if (field === 'firstName' || field === 'lastName' || field === 'email') {
            setError(field, { message: messages[0] })
          }
        }
      },
    })
  })

  const error = save.error
  // Field problems are shown next to the field; anything else goes in the alert
  const shownAtField =
    error instanceof ApiError &&
    (['EMAIL_IN_USE', 'WRONG_PASSWORD', 'CURRENT_PASSWORD_REQUIRED'].includes(error.code ?? '') ||
      Object.keys(error.fieldErrors).length > 0)
  const formError = error && !shownAtField ? accountErrorMessage(error) : null

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-labelledby="profile-heading"
      className="space-y-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <h2 id="profile-heading" className="text-xl font-semibold">
        Profile
      </h2>
      {formError && <FormAlert>{formError}</FormAlert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="profile-first" label="First name" error={errors.firstName?.message}>
          {(field) => (
            <input
              {...field}
              autoComplete="given-name"
              className={inputClass}
              {...register('firstName')}
            />
          )}
        </FormField>
        <FormField id="profile-last" label="Last name" error={errors.lastName?.message}>
          {(field) => (
            <input
              {...field}
              autoComplete="family-name"
              className={inputClass}
              {...register('lastName')}
            />
          )}
        </FormField>
      </div>

      <FormField id="profile-email" label="Email" error={errors.email?.message}>
        {(field) => (
          <input
            {...field}
            type="email"
            autoComplete="email"
            className={inputClass}
            {...register('email')}
          />
        )}
      </FormField>

      {emailChanged && (
        <FormField
          id="profile-current-password"
          label="Current password"
          hint="Needed to change your email."
          error={errors.currentPassword?.message}
        >
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="current-password"
              {...register('currentPassword')}
            />
          )}
        </FormField>
      )}

      <div className="flex justify-end border-t border-line pt-5">
        <button
          type="submit"
          disabled={save.isPending || !isDirty}
          className={`${primaryButtonClass} sm:w-auto`}
        >
          {save.isPending && (
            <LoaderCircle
              className="size-4 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          {save.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
