import { supabase } from '@/lib/supabase';

export interface ChannelResult {
  sent: number;
  failed: number;
  error?: string;
}
export interface SendResult {
  email?: ChannelResult;
  sms?: ChannelResult;
}

interface SendInput {
  mode: 'order' | 'test' | 'bulk';
  message: string;
  channels: ('email' | 'sms')[];
  subject?: string;
  order_id?: string;
  test_phone?: string;
}

export async function sendMessage(input: SendInput): Promise<SendResult> {
  const { data, error } = await supabase.functions.invoke('send-message', { body: input });
  if (error) throw new Error('Could not send. Check that the send-message function is deployed.');
  if (data?.error) throw new Error(data.error);
  return data as SendResult;
}

export function describeResult(result: SendResult): string {
  const parts: string[] = [];
  if (result.email) parts.push(`Email: ${result.email.sent} sent${result.email.failed ? `, ${result.email.failed} failed` : ''}`);
  if (result.sms) parts.push(`SMS: ${result.sms.sent} sent${result.sms.failed ? `, ${result.sms.failed} failed` : ''}`);
  const errors = [result.email?.error, result.sms?.error].filter(Boolean);
  if (parts.length === 0) return 'The server returned no result. Make sure Email or SMS is ticked.';
  return parts.join(' | ') + (errors.length ? ` (${errors.join('; ')})` : '');
}
