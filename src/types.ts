export type ItemStatus = 'matched' | 'pending' | 'unavailable' | 'question'

export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  /** Денежные значения хранятся в копейках, чтобы не накапливать ошибки округления. */
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
}

export interface Order {
  number: string
  currency: string
  totalKopecks: number
  payer: {
    name: string
    inn: string
    kpp: string
    address: string
    email: string
    note: string
  }
  invoice: {
    number: string
    filename: string
    url: string
    note: string
  }
  items: OrderItem[]
}
