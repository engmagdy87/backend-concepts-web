/** Paid / Not paid, shared by My orders and the admin's order list */
export function OrderStatusBadge({ paid }: { paid: boolean }) {
  return paid ? (
    <span className="rounded-full border border-success px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap text-success">
      Paid
    </span>
  ) : (
    <span className="rounded-full border border-line px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap text-muted">
      Not paid
    </span>
  )
}
