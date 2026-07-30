import type {
  BestSeller,
  LowStockItem,
  ReportMeta,
  SalesOverview,
} from '../api/schema'

function amount(value: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    currency,
    style: 'currency',
  }).format(value)
}

export function ReportContext({ meta }: { meta: ReportMeta }) {
  return (
    <p>
      Store {meta.storeId} ·{' '}
      {meta.period
        ? `${meta.period.from} to ${meta.period.to}`
        : 'Current stock'}{' '}
      · {meta.currency} · {meta.timeZone}
    </p>
  )
}

export function SalesOverviewTable({ report }: { report: SalesOverview }) {
  const { currency } = report.meta
  return (
    <>
      <ReportContext meta={report.meta} />
      <p>
        {report.totals.saleCount} sales · {report.totals.itemQuantity} items ·{' '}
        {amount(report.totals.total, currency)} total
      </p>
      <table aria-label="Daily sales">
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Sales</th>
            <th scope="col">Items</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {report.series.map((day) => (
            <tr key={day.date}>
              <td>{day.date}</td>
              <td>{day.saleCount}</td>
              <td>{day.itemQuantity}</td>
              <td>{amount(day.total, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function BestSellersTable({
  items,
  meta,
}: {
  items: BestSeller[]
  meta: ReportMeta
}) {
  if (items.length === 0)
    return <p role="status">No products were sold in this period.</p>
  return (
    <>
      <ReportContext meta={meta} />
      <table aria-label="Best sellers">
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Product</th>
            <th scope="col">SKU</th>
            <th scope="col">Quantity sold</th>
            <th scope="col">Net sales</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.variantId}>
              <td>{item.rank}</td>
              <td>
                {item.productName} — {item.variantName}
              </td>
              <td>{item.sku}</td>
              <td>{item.quantitySold}</td>
              <td>{amount(item.netSales, meta.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function LowStockTable({
  items,
  meta,
}: {
  items: LowStockItem[]
  meta: ReportMeta
}) {
  if (items.length === 0)
    return <p role="status">No active variants are low in stock.</p>
  return (
    <>
      <ReportContext meta={meta} />
      <table aria-label="Low stock">
        <thead>
          <tr>
            <th scope="col">Product</th>
            <th scope="col">SKU</th>
            <th scope="col">Stock</th>
            <th scope="col">Minimum</th>
            <th scope="col">Shortage</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.variantId}>
              <td>
                {item.productName} — {item.variantName}
              </td>
              <td>{item.sku}</td>
              <td>{item.stock}</td>
              <td>{item.minimumStock}</td>
              <td>{item.shortageQuantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
