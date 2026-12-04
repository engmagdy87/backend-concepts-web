import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ChevronDown, LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router'
import { z } from 'zod'
import { ApiError } from '@/api/errors'
import { ErrorState } from '@/components/ErrorState'
import { inputClass, primaryButtonClass } from '@/components/form'
import { FormField } from '@/components/FormField'
import { PasswordInput } from '@/components/PasswordInput'
import { showToast } from '@/components/toast'
import { DeleteUserButton } from '@/features/admin/DeleteUserButton'
import { useAdminUser, useSaveUser } from '@/features/admin/useAdminUsers'
import { useForbidden } from '@/features/admin/useForbidden'
import { userErrorMessage, type AdminUser, type UserRole } from '@/features/admin/usersApi'
import { FormAlert } from '@/features/auth/FormAlert'
import { useMe } from '@/features/auth/useAuth'
import { AdminOnlyPage } from '@/pages/AdminOnlyPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

const baseFields = {
  email: z.string().trim().min(1, 'Enter an email.').email('Enter a valid email.'),
  firstName: z
    .string()
    .trim()
    .min(1, 'Enter a first name.')
    .max(100, 'Use at most 100 characters.'),
  lastName: z.string().trim().min(1, 'Enter a last name.').max(100, 'Use at most 100 characters.'),
}
const passwordRule = z.string().min(8, 'Use at least 8 characters.').max(72, 'Use at most 72.')

// Adding: a password is required. Editing: leave it empty to keep the current one.
// "Confirm password" is checked here only; it is never sent to the server.
const passwordsMatch = {
  check: (v: { password: string; confirmPassword: string }) => v.password === v.confirmPassword,
  error: { message: "The passwords don't match.", path: ['confirmPassword'] },
}
const createSchema = z
  .object({
    ...baseFields,
    password: passwordRule,
    confirmPassword: z.string(),
    role: z.enum(['customer', 'admin']),
  })
  .refine(passwordsMatch.check, passwordsMatch.error)
const editSchema = z
  .object({
    ...baseFields,
    password: z.union([z.literal(''), passwordRule]),
    confirmPassword: z.string(),
    role: z.enum(['customer', 'admin']),
  })
  .refine(passwordsMatch.check, passwordsMatch.error)
type UserForm = z.infer<typeof createSchema>
const fields = ['email', 'firstName', 'lastName', 'password', 'role'] as const

/** /admin/users/new and /admin/users/:id: the same form, empty or filled in */
export function AdminUserFormPage() {
  const { id: idParam } = useParams()
  const isNew = idParam === undefined
  const id = Number(idParam)

  if (!isNew && !(Number.isInteger(id) && id > 0)) return <NotFoundPage />
  return isNew ? <UserEditor /> : <EditExisting id={id} />
}

function EditExisting({ id }: { id: number }) {
  const user = useAdminUser(id)
  const forbidden = useForbidden(user.error)

  if (forbidden) return <AdminOnlyPage />
  if (user.isError) {
    if (user.error instanceof ApiError && user.error.status === 404) return <NotFoundPage />
    return <ErrorState message={user.error.message} onRetry={() => user.refetch()} />
  }
  if (!user.data) return <FormSkeleton />
  return <UserEditor key={id} user={user.data} />
}

function UserEditor({ user }: { user?: AdminUser }) {
  const navigate = useNavigate()
  const myId = useMe()?.id
  const isSelf = user !== undefined && user.id === myId
  const save = useSaveUser(user?.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<UserForm>({
    resolver: zodResolver(user ? editSchema : createSchema),
    mode: 'onTouched',
    defaultValues: {
      email: user?.email ?? '',
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      password: '',
      confirmPassword: '',
      role: user?.role ?? 'customer',
    },
  })

  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  const onSubmit = handleSubmit((values) => {
    const { email, firstName, lastName, password, role } = values
    // Editing: no password typed = leave it out, so the server keeps the old one.
    // The role is not sent when editing: it has its own endpoint (the list's Role select).
    const body = user
      ? { email, firstName, lastName, ...(password && { password }) }
      : { email, firstName, lastName, password, role: role as UserRole }
    save.mutate(body, {
      onSuccess: (saved) => {
        const name = `${saved.data.firstName} ${saved.data.lastName}`
        showToast({
          title: user ? `Saved ${name}` : `Added ${name}`,
          text:
            user && password
              ? 'The new password signs them out on every device.'
              : saved.data.role === 'admin'
                ? 'They are an admin.'
                : undefined,
        })
        navigate('/admin/users')
      },
      onError: (error) => {
        if (!(error instanceof ApiError)) return
        if (error.code === 'EMAIL_IN_USE') {
          setError('email', { message: userErrorMessage(error) })
          return
        }
        for (const [field, messages] of Object.entries(error.fieldErrors)) {
          if ((fields as readonly string[]).includes(field)) {
            setError(field as (typeof fields)[number], { message: messages[0] })
          }
        }
      },
    })
  })

  const error = save.error
  const formError =
    error instanceof ApiError
      ? error.code === 'EMAIL_IN_USE' || Object.keys(error.fieldErrors).length > 0
        ? null // shown next to the fields
        : userErrorMessage(error)
      : error
        ? 'Something went wrong. Please try again.'
        : null
  const name = user ? `${user.firstName} ${user.lastName}` : ''

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <title>{`${user ? 'Edit user' : 'New user'} · Admin · Nimble`}</title>
      <div className="space-y-2">
        <Link
          to="/admin/users"
          className="inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All users
        </Link>
        <h1 className="text-3xl font-bold break-words">{user ? `Edit ${name}` : 'New user'}</h1>
        {user && <p className="text-muted">#{user.id}</p>}
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-5 rounded-xl border border-line bg-surface p-4 sm:p-6"
      >
        {formError && <FormAlert>{formError}</FormAlert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="user-first" label="First name" error={errors.firstName?.message}>
            {(field) => (
              <input
                {...field}
                autoComplete="off"
                className={inputClass}
                {...register('firstName')}
              />
            )}
          </FormField>
          <FormField id="user-last" label="Last name" error={errors.lastName?.message}>
            {(field) => (
              <input
                {...field}
                autoComplete="off"
                className={inputClass}
                {...register('lastName')}
              />
            )}
          </FormField>
        </div>

        <FormField id="user-email" label="Email" error={errors.email?.message}>
          {(field) => (
            <input
              {...field}
              type="email"
              autoComplete="off"
              className={inputClass}
              {...register('email')}
            />
          )}
        </FormField>

        <FormField
          id="user-password"
          label={user ? 'New password (optional)' : 'Password'}
          hint={
            user
              ? 'Leave empty to keep the current one. A new password signs them out on every device.'
              : '8 to 72 characters'
          }
          error={errors.password?.message}
        >
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="new-password"
              {...register('password', { deps: ['confirmPassword'] })}
            />
          )}
        </FormField>

        <FormField
          id="user-confirm-password"
          label={user ? 'Confirm new password' : 'Confirm password'}
          error={errors.confirmPassword?.message}
        >
          {(field) => (
            <PasswordInput
              {...field}
              autoComplete="new-password"
              {...register('confirmPassword')}
            />
          )}
        </FormField>

        {user ? (
          <p className="text-sm text-muted">
            Role: <span className="font-semibold text-ink">{user.role}</span>
            {isSelf
              ? ". You can't change your own role."
              : '. Change it with the Role select in the list.'}
          </p>
        ) : (
          <FormField id="user-role" label="Role" error={errors.role?.message}>
            {(field) => (
              <span className="relative block max-w-48">
                <select
                  {...field}
                  className={`${inputClass} appearance-none pr-10`}
                  {...register('role')}
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
              </span>
            )}
          </FormField>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <Link
            to="/admin/users"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-line px-5 font-semibold text-ink hover:bg-page"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={save.isPending}
            className={`${primaryButtonClass} sm:w-auto`}
          >
            {save.isPending && (
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            {save.isPending ? 'Saving…' : user ? 'Save changes' : 'Add user'}
          </button>
        </div>
      </form>

      {user && !isSelf && (
        <section
          aria-labelledby="delete-heading"
          className="space-y-2 rounded-xl border border-line bg-surface p-4 sm:p-6"
        >
          <h2 id="delete-heading" className="font-semibold">
            Delete this user
          </h2>
          <p className="text-sm text-muted">
            Their orders stay and show as "Deleted user". The last admin can't be deleted.
          </p>
          <DeleteUserButton
            user={user}
            onDeleted={() => navigate('/admin/users', { replace: true })}
          />
        </section>
      )}
    </section>
  )
}

function FormSkeleton() {
  return (
    <div className="mx-auto max-w-2xl space-y-6" aria-busy="true">
      <div className="skeleton h-9 w-2/3 rounded" />
      <div className="space-y-5 rounded-xl border border-line bg-surface p-6" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2">
            <div className="skeleton h-4 w-24 rounded" />
            <div className="skeleton h-11 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  )
}
