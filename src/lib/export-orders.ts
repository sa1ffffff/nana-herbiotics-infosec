import type { Order } from '../store/orders'

/**
 * Neutralise spreadsheet formula injection (CWE-1236). Any value that a
 * spreadsheet could read as a formula (starts with = + - @ tab or CR) is
 * prefixed with a single quote so it is treated as literal text. Order fields
 * are filled by anonymous customers, so they are untrusted.
 */
function safeCell(value: unknown): string {
  let s = value == null ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
  // CSV-escape
  if (/[",\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"'
  return s
}

export function exportOrdersToCsv(orders: Order[]) {
  const headers = ['Ref', 'Name', 'Phone', 'Email', 'City', 'Address', 'Items', 'Subtotal', 'Delivery', 'Total']
  const rows = orders.map((o) => [
    o.orderId ?? '',
    o.customerName,
    o.customerPhone,
    o.customerEmail,
    o.city,
    o.address,
    (o.items ?? []).map((i) => `${i.qty}x ${i.name}`).join('; '),
    o.subtotal,
    o.delivery,
    o.total,
  ].map(safeCell).join(','))

  const csv = [headers.join(','), ...rows].join('\r\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `nana-orders-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
