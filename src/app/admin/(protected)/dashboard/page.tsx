import { supabase } from '@/lib/supabase'

async function getDashboardData() {
  const [productsRes, ordersRes] = await Promise.all([
    supabase.from('products').select('id, stock_quantity, is_active'),
    supabase.from('orders').select('id, customer_name, total_inr, order_status, created_at').order('created_at', { ascending: false }),
  ])

  const products = productsRes.data ?? []
  const orders = ordersRes.data ?? []

  const totalProducts = products.length
  const inStock = products.filter((p) => p.stock_quantity > 0 && p.is_active).length
  const outOfStock = products.filter((p) => p.stock_quantity === 0 || !p.is_active).length
  const totalOrders = orders.length
  const pendingOrders = orders.filter((o) => o.order_status === 'Pending').length
  const revenue = orders.reduce((sum, o) => sum + (o.total_inr ?? 0), 0)

  return { totalProducts, inStock, outOfStock, totalOrders, pendingOrders, revenue, recentOrders: orders.slice(0, 10) }
}

export default async function AdminDashboardPage() {
  const { totalProducts, inStock, outOfStock, totalOrders, pendingOrders, revenue, recentOrders } = await getDashboardData()

  const cards = [
    { label: 'Total Products', value: totalProducts },
    { label: 'In Stock', value: inStock },
    { label: 'Out of Stock', value: outOfStock },
    { label: 'Total Orders', value: totalOrders },
    { label: 'Pending Orders', value: pendingOrders },
    { label: 'Revenue', value: `₹${revenue.toLocaleString('en-IN')}` },
  ]

  return (
    <div>
      <h1 className="mb-8 font-serif text-3xl font-light text-[#fff8e7]">Dashboard</h1>

      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {cards.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-xl border border-[rgba(255,215,0,0.15)] bg-[rgba(255,255,255,0.03)] p-5"
          >
            <p className="text-xs tracking-wider uppercase text-[rgba(255,215,0,0.5)]">{label}</p>
            <p className="mt-1 font-serif text-2xl text-[#fff8e7]">{value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-4 font-serif text-xl text-[#fff8e7]">Recent Orders</h2>
      <div className="overflow-x-auto rounded-xl border border-[rgba(255,215,0,0.1)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[rgba(255,215,0,0.1)] text-left text-xs uppercase text-[rgba(255,215,0,0.5)]">
              <th className="px-4 py-3">Order ID</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[rgba(255,255,255,0.3)]">
                  No orders yet.
                </td>
              </tr>
            ) : (
              recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-[rgba(255,215,0,0.06)] hover:bg-[rgba(255,215,0,0.02)]">
                  <td className="px-4 py-3 font-mono text-xs text-[rgba(255,255,255,0.5)]">
                    {order.id.slice(0, 8)}…
                  </td>
                  <td className="px-4 py-3 text-[#fff8e7]">{order.customer_name}</td>
                  <td className="px-4 py-3 text-[#ffd700]">₹{(order.total_inr ?? 0).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs ${
                      order.order_status === 'Pending' ? 'bg-yellow-900/40 text-yellow-300' :
                      order.order_status === 'Delivered' ? 'bg-green-900/40 text-green-300' :
                      order.order_status === 'Cancelled' ? 'bg-red-900/40 text-red-300' :
                      'bg-[rgba(255,255,255,0.08)] text-[rgba(255,255,255,0.6)]'
                    }`}>
                      {order.order_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[rgba(255,255,255,0.4)]">
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
