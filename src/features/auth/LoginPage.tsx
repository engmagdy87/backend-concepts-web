import { zodResolver } from '@hookform/resolvers/zod'
import { LoaderCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import { fieldErrorClass, inputClass, labelClass, primaryButtonClass } from '@/components/form'
import { PasswordInput } from '@/components/PasswordInput'
import { useLogin, useSessionStatus } from '@/features/auth/useAuth'

// Like the backend's login rules: only "both present". Old accounts may not meet newer
// password rules, and a login form shouldn't teach the password policy.
const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email.').email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
})
type LoginForm = z.infer<typeof loginSchema>

export function LoginPage() {
  const status = useSessionStatus()
  const navigate = useNavigate()
  // Where to go after logging in: the page that sent us here, or the shop
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/'
  const login = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  if (status === 'loggedIn' && !login.isSuccess) return <Navigate to={from} replace />
  if (status === 'restoring') return null

  const onSubmit = handleSubmit((values) =>
    login.mutate(values, {
      onSuccess: () => navigate(from, { replace: true }),
      onError: (error) => {
        // Field problems from the backend (400) go next to their fields
        if (error instanceof ApiError) {
          for (const [field, messages] of Object.entries(error.fieldErrors)) {
            if (field === 'email' || field === 'password') {
              setError(field, { message: messages[0] })
            }
          }
        }
      },
    }),
  )

  const formError =
    login.error instanceof ApiError && Object.keys(login.error.fieldErrors).length === 0
      ? login.error.message // 401 "Invalid email or password", 429 too many tries, 0 offline…
      : login.error && !(login.error instanceof ApiError)
        ? 'Something went wrong. Please try again.'
        : null

  return (
    <section className="mx-auto max-w-md">
      <title>Log in · Nimble</title>
      <div className="space-y-6 rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">Log in</h1>
          <p className="text-muted">Welcome back to Nimble.</p>
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-lg border border-danger px-3 py-2 text-sm font-medium text-danger"
          >
            {formError}
          </p>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-email" className={labelClass}>
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              className={inputClass}
              {...register('email')}
            />
            {errors.email && (
              <p id="login-email-error" className={fieldErrorClass}>
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="login-password" className={labelClass}>
              Password
            </label>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              {...register('password')}
            />
            {errors.password && (
              <p id="login-password-error" className={fieldErrorClass}>
                {errors.password.message}
              </p>
            )}
          </div>

          <button type="submit" disabled={login.isPending} className={primaryButtonClass}>
            {login.isPending && (
              <LoaderCircle
                className="size-5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {login.isPending ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          New to Nimble?{' '}
          <Link
            to="/signup"
            state={{ from }}
            className="font-semibold text-primary underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  )
}
