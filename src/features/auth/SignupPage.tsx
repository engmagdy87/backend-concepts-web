import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import { inputClass, primaryButtonClass } from '@/components/form'
import { FormField } from '@/components/FormField'
import { PasswordInput } from '@/components/PasswordInput'
import { FormAlert } from '@/features/auth/FormAlert'
import { AccountCreatedError, useSessionStatus, useSignup } from '@/features/auth/useAuth'

// The same rules as the backend's sign-up schema, so most mistakes are caught before sending
const signupSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, 'Enter your first name.')
    .max(100, 'Use at most 100 characters.'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Enter your last name.')
    .max(100, 'Use at most 100 characters.'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email.')
    .email('Enter a valid email address.')
    .max(255, 'Use at most 255 characters.'),
  // bcrypt on the backend reads at most 72 bytes, hence the upper limit
  password: z.string().min(8, 'Use at least 8 characters.').max(72, 'Use at most 72 characters.'),
})
type SignupForm = z.infer<typeof signupSchema>
const fields = ['firstName', 'lastName', 'email', 'password'] as const

export function SignupPage() {
  const status = useSessionStatus()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const signup = useSignup()
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) })

  if (status === 'loggedIn' && !signup.isSuccess) return <Navigate to={from} replace />
  if (status === 'restoring') return null

  const onSubmit = handleSubmit((values) =>
    signup.mutate(values, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (error) => {
        if (!(error instanceof ApiError)) return
        if (error.status === 409) {
          setError('email', { message: 'An account with this email already exists.' })
          return
        }
        // 400: the backend's field problems go next to their fields
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if ((fields as readonly string[]).includes(field)) {
            setError(field as (typeof fields)[number], { message: messages[0] })
          }
        }
      },
    }),
  )

  const error = signup.error
  const emailTaken = error instanceof ApiError && error.status === 409
  const formError =
    error instanceof AccountCreatedError
      ? null // shown below with a link
      : error instanceof ApiError
        ? error.status === 409 || Object.keys(error.fieldErrors).length > 0
          ? null // shown next to the fields
          : error.message // 429 too many sign-ups, 0 offline…
        : error
          ? 'Something went wrong. Please try again.'
          : null

  return (
    <section className="mx-auto max-w-md">
      <title>Create an account · Nimble</title>
      <div className="space-y-6 rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="text-muted">Shop faster and keep track of your orders.</p>
        </div>

        {formError && <FormAlert>{formError}</FormAlert>}
        {error instanceof AccountCreatedError && (
          <FormAlert>
            {error.message}{' '}
            <Link
              to="/login"
              state={{ from, email: getValues('email') }}
              className="underline underline-offset-4"
            >
              Log in
            </Link>
          </FormAlert>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="signup-first" label="First name" error={errors.firstName?.message}>
              {(field) => (
                <input
                  {...field}
                  autoComplete="given-name"
                  className={inputClass}
                  {...register('firstName')}
                />
              )}
            </FormField>
            <FormField id="signup-last" label="Last name" error={errors.lastName?.message}>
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

          <FormField id="signup-email" label="Email" error={errors.email?.message}>
            {(field) => (
              <input
                {...field}
                type="email"
                autoComplete="email"
                inputMode="email"
                className={inputClass}
                {...register('email')}
              />
            )}
          </FormField>
          {emailTaken && (
            <p className="-mt-2 text-sm">
              <Link
                to="/login"
                state={{ from, email: getValues('email') }}
                className="font-semibold text-primary underline underline-offset-4"
              >
                Log in with this email
              </Link>
            </p>
          )}

          <FormField
            id="signup-password"
            label="Password"
            hint="8 to 72 characters."
            error={errors.password?.message}
          >
            {(field) => (
              <PasswordInput {...field} autoComplete="new-password" {...register('password')} />
            )}
          </FormField>

          <button type="submit" disabled={signup.isPending} className={primaryButtonClass}>
            {signup.isPending && (
              <LoaderCircle
                className="size-5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {signup.isPending ? 'Creating your account…' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            state={{ from }}
            className="font-semibold text-primary underline underline-offset-4"
          >
            Log in
          </Link>
        </p>
      </div>
    </section>
  )
}
