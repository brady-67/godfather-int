export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Tea & Ceramics',
  'Textiles & Fashion',
  'Home & Kitchen',
  'Tools & Industrial',
  'Beauty & Wellness',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  price_cents: number;
  stock: number;
  image_url: string;
  badge: string | null;
  subcategory?: string | null;
  model?: string | null;
  trim_level?: string | null;
  storage?: string | null;
  color?: string | null;
  condition?: string | null;
  compare_at_cents?: number | null;
}

export const ELECTRONICS_SUBCATEGORIES = [
  'iPhone',
  'Android',
  'iPad',
  'MacBook',
  'Windows Laptops',
  'AirPods',
  'Gaming consoles',
  'Smartwatches',
  'Home appliances',
] as const;

export const TRIM_LEVELS = ['Standard', 'Plus', 'Pro', 'Pro Max', 'Air', 'e'] as const;
export const CONDITIONS = ['New', 'Excellent', 'Good', 'Fair'] as const;

export const PAYMENT_METHODS = [
  { id: 'wechat_pay', label: 'WeChat Pay', hint: 'Scan and pay in WeChat' },
  { id: 'alipay', label: 'Alipay', hint: 'Pay with the Alipay app' },
  { id: 'paypal', label: 'PayPal', hint: 'Pay with your PayPal balance' },
  { id: 'international_card', label: 'International Card', hint: 'Visa, Mastercard, Amex' },
] as const;

// 'whatsapp' is how orders are placed today; the others are online methods that are coming soon.
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]['id'] | 'whatsapp' | 'intasend';

export interface StageDef {
  id: string;
  label: string;
  description: string;
}

// Stages for goods: shop orders, purchases, express delivery and sea freight
export const GOODS_STAGES: readonly StageDef[] = [
  { id: 'placed', label: 'Order received', description: 'We have received your order.' },
  { id: 'purchased', label: 'Purchased from supplier', description: 'Your goods have been bought from the supplier.' },
  { id: 'at_facility', label: 'Received at China facility', description: 'Your goods have reached our processing facility in China.' },
  { id: 'shipped', label: 'Shipped', description: 'Your goods have been dispatched.' },
  { id: 'in_transit', label: 'In transit', description: 'Your goods are on their way.' },
  { id: 'arrived', label: 'Arrived in Nairobi', description: 'Your goods have arrived in Nairobi.' },
  { id: 'delivered', label: 'Delivered or collected', description: 'Your order is complete.' },
];

// Stages for visa applications, sourcing and other services
export const SERVICE_STAGES: readonly StageDef[] = [
  { id: 'placed', label: 'Request received', description: 'We have received your request.' },
  { id: 'in_progress', label: 'In progress', description: 'We are working on your request.' },
  { id: 'awaiting_decision', label: 'Awaiting decision', description: 'Submitted and waiting for the decision.' },
  { id: 'completed', label: 'Completed', description: 'Your request is complete.' },
];

export const ORDER_STATUS_STEPS = GOODS_STAGES;

export type OrderStatus = string;

// Kinds of order staff can create by hand
export const ORDER_TYPES = [
  { id: 'goods', label: 'Goods purchase' },
  { id: 'express', label: 'Express delivery' },
  { id: 'sea_freight', label: 'Sea freight' },
  { id: 'visa', label: 'Visa application' },
  { id: 'sourcing', label: 'Sourcing' },
  { id: 'other', label: 'Other service' },
] as const;

const SERVICE_KIND_TYPES = ['visa', 'sourcing', 'other'];

export function getStagesFor(serviceType?: string): readonly StageDef[] {
  return serviceType && SERVICE_KIND_TYPES.includes(serviceType) ? SERVICE_STAGES : GOODS_STAGES;
}

export function getOrderTypeLabel(serviceType: string): string {
  if (serviceType === 'shop') return 'Shop order';
  return ORDER_TYPES.find((type) => type.id === serviceType)?.label ?? serviceType;
}

export function getStageLabel(serviceType: string | undefined, status: string): string {
  return getStagesFor(serviceType).find((stage) => stage.id === status)?.label ?? status;
}

export function isFinishedStatus(status: string): boolean {
  return status === 'delivered' || status === 'completed';
}

export const PAYMENT_STATUSES = [
  { id: 'awaiting_payment', label: 'Awaiting payment' },
  { id: 'deposit_paid', label: 'Deposit paid' },
  { id: 'paid', label: 'Paid in full' },
  { id: 'refunded', label: 'Refunded' },
] as const;

export const MANUAL_PAYMENT_METHODS = [
  { id: 'mpesa', label: 'M-Pesa' },
  { id: 'paybill', label: 'Paybill' },
  { id: 'bank_transfer', label: 'Bank transfer' },
  { id: 'cash', label: 'Cash' },
  { id: 'other', label: 'Other' },
] as const;

export function getPaymentStatusLabel(status: string): string {
  return PAYMENT_STATUSES.find((item) => item.id === status)?.label ?? status.replace(/_/g, ' ');
}

export function getPaymentLabel(method: string): string {
  if (method === 'whatsapp') return 'Pay via WhatsApp';
  if (method === 'intasend') return 'Paid online (M-Pesa / card)';
  return (
    PAYMENT_METHODS.find((m) => m.id === method)?.label ??
    MANUAL_PAYMENT_METHODS.find((m) => m.id === method)?.label ??
    'Unknown method'
  );
}

export function getStatusIndex(status: string, stages: readonly StageDef[] = GOODS_STAGES): number {
  return stages.findIndex((s) => s.id === status);
}

export interface OrderItemRow {
  id: string;
  product_name: string;
  unit_price_cents: number;
  quantity: number;
}

export interface OrderRow {
  id: string;
  tracking_code: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_status: string;
  total_cents: number;
  currency: string;
  created_at: string;
  updated_at: string;
  order_items: OrderItemRow[];
}

export interface OrderEvent {
  status: string;
  note: string;
  created_at: string;
}

export interface TrackedOrder {
  tracking_code: string;
  status: OrderStatus;
  service_type?: string;
  title?: string;
  city: string;
  country: string;
  created_at: string;
  updated_at: string;
  expected_date?: string | null;
  items: { name: string; quantity: number }[];
  events?: OrderEvent[];
}

export interface PlacedOrder {
  id: string;
  tracking_code: string;
  total_cents: number;
}

export interface ShippingDetails {
  name: string;
  email: string;
  phone: string;
  address_line: string;
  city: string;
  postal_code: string;
  country: string;
  notes: string;
}
