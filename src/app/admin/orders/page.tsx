'use client'
import React, { useState, useEffect, useTransition } from 'react'
import { updateOrderStatusAction } from '@/actions/orders'

type OrderStatus = 'Pending' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled'
const STATUSES: OrderStatus[] = ['Pending', 'Packed', 'Shipped', 'Delivered', 'Cancelled']

interface Order {
  id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  address: Record<string, string>
  items: Array<{ name: string; quantity: number; price: number }>
  total_inr: number
  order_status: OrderStatus
  created_at: string
}

async function loadOrders(): Promise<Order[]> {
  const res = await fetch('/api/admin/orders', { cache: 'no-store' })
  if (!res.ok) return []
  return res.json()
}

function statusColor(s: OrderStatus) {
  if (s === 'Pending') return 'bg-yellow-900/40 text-yellow-300'
  if (s === 'Delivered') return 'bg-green-900/40 text-green-300'
  if (s === 'Cancelled') return 'bg-red-900/40 text-red-300'
  return 'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.6)]'
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => { loadOrders().then(setOrders) }, [])

  function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    startTransition(async () => {
      await updateOrderStatusAction(orderId, newStatus)
      setOrders((prev) => prev.map((o) => o.id === orderId ? { ...o, order_status: newStatus } : o))
    })
  }

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-light text-[#fff8e7]">Orders</h1>
      <div className="overflow-x-auto rounded-xl border border-[rgba(255,215,0,0.1)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgba(255,215,0,0.1)] text-left text-xs uppercase text-[rgba(255,215,0,0.5)]">
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[rgba(255,255,255,0.3)]">No orders yet.</td>
              </tr>
            ) : orders.map((order) => (
              <React.Fragment key={order.id}>
                <tr className="border-b border-[rgba(255,215,0,0.06)] hover:bg-[rgba(255,215,0,0.02)]">
                  <td className="px-4 py-3 font-mono text-xs text-[rgba(255,255,255,0.4)]">
                    {order.id.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 text-[#fff8e7]">{order.customer_name}</td>
                  <td className="px-4 py-3 text-[#ffd700]">₹{order.total_inr.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.order_status}
                      disabled={isPending}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className="rounded border border-[rgba(255,215,0,0.2)] bg-[rgba(255,255,255,0.04)] px-2 py-1 text-xs text-[#fff8e7] outline-none"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-[rgba(255,255,255,0.4)]">
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                      className="text-xs text-[rgba(255,215,0,0.5)] hover:text-[#ffd700]"
                    >
                      {expanded === order.id ? 'Hide ▲' : 'View ▼'}
                    </button>
                  </td>
                </tr>
                {expanded === order.id && (
                  <tr className="border-b border-[rgba(255,215,0,0.06)] bg-[rgba(255,255,255,0.02)]">
                    <td colSpan={6} className="px-6 py-4">
                      <div className="grid grid-cols-2 gap-6 text-sm">
                        <div>
                          <p className="mb-1 text-xs uppercase text-[rgba(255,215,0,0.5)]">Customer</p>
                          <p className="text-[#fff8e7]">{order.customer_name}</p>
                          <p className="text-[rgba(255,255,255,0.5)]">{order.customer_email}</p>
                          <p className="text-[rgba(255,255,255,0.5)]">{order.customer_phone}</p>
                        </div>
                        <div>
                          <p className="mb-1 text-xs uppercase text-[rgba(255,215,0,0.5)]">Delivery Address</p>
                          <p className="text-[rgba(255,255,255,0.7)]">{order.address?.address1}</p>
                          {order.address?.address2 && <p className="text-[rgba(255,255,255,0.7)]">{order.address.address2}</p>}
                          <p className="text-[rgba(255,255,255,0.7)]">{order.address?.city}, {order.address?.state} — {order.address?.pincode}</p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <p className="mb-2 text-xs uppercase text-[rgba(255,215,0,0.5)]">Items</p>
                        <ul className="flex flex-col gap-1">
                          {(order.items ?? []).map((item, i) => (
                            <li key={i} className="flex justify-between text-sm">
                              <span className="text-[rgba(255,255,255,0.7)]">{item.name} × {item.quantity}</span>
                              <span className="text-[#ffd700]">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
