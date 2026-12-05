import { supabase } from '@/lib/supabase';

export interface AdminOrder {
  id: string;
  tracking_code: string;
  status: string;
  source: 'website' | 'manual';
  service_type: string;
  title: string;
  payment_status: string;
  payment_method: string;
  total_cents: number;
  currency: string;
  recipient_name: string;
  recipient_email: string;
  recipient_phone: string;
  city: string;
  country: string;
  expected_date: string | null;
  created_at: string;
  updated_at: string;
  handled_by: string;
  internal_notes: string;
  items_summary: string;
}

export interface AdminOrderEvent {
  id: string;
  status: string;
  note: string;
  created_at: string;
}

export interface NewOrderInput {
  customer_name: string;
  phone: string;
  email: string;
  service_type: string;
  title: string;
  amount: string;
  currency: string;
  payment_status: string;
  payment_method: string;
  handled_by: string;
  expected_date: string;
  internal_notes: string;
}

export interface OrderUpdateInput {
  status: string;
  note: string;
  expected_date: string;
  payment_status: string;
  handled_by: string;
  internal_notes: string;
}

export const SETUP_HINT =
  'The orders database update has not been applied yet. Open Supabase > SQL Editor and run the orders-tracking.sql file.';

function toError(error: { message: string }, fallback: string): Error {
  if (/admin_|schema cache|does not exist|Could not find the function/i.test(error.message)) {
    return new Error(SETUP_HINT);
  }
  if (/Not allowed/i.test(error.message)) {
    return new Error('Only admins can do this. Sign in with an admin account.');
  }
  return new Error(error.message || fallback);
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const { data, error } = await supabase.rpc('admin_list_orders');
  if (error) throw toError(error, 'Could not load orders.');
  return Array.isArray(data) ? (data as AdminOrder[]) : [];
}

export async function fetchOrderEvents(orderId: string): Promise<AdminOrderEvent[]> {
  const { data, error } = await supabase.rpc('admin_get_order_events', { p_id: orderId });
  if (error) throw toError(error, 'Could not load the order history.');
  return Array.isArray(data) ? (data as AdminOrderEvent[]) : [];
}

export async function createManualOrder(input: NewOrderInput): Promise<{ id: string; tracking_code: string }> {
  const { data, error } = await supabase.rpc('admin_create_order', { p_data: input });
  if (error) throw toError(error, 'Could not create the order.');
  return data as { id: string; tracking_code: string };
}

export async function updateOrder(orderId: string, input: OrderUpdateInput): Promise<void> {
  const { error } = await supabase.rpc('admin_update_order', { p_id: orderId, p_data: input });
  if (error) throw toError(error, 'Could not save the update.');
}
