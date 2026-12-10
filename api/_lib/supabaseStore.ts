import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { InquiryRole } from '../../src/utils/editorialLogic';
import {
  formatInquiryReference,
  type InquiryStatus,
  type ParsedInquiryInput,
} from '../../src/utils/inquiryApi';

export interface SupabaseInquiryRow {
  id: number;
  role: InquiryRole;
  full_name: string;
  email: string;
  handle_or_company: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface ApiInquiryItem {
  id: number;
  reference: string;
  role: InquiryRole;
  fullName: string;
  email: string;
  handleOrCompany: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export class StoreConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StoreConfigurationError';
  }
}

function getSupabaseAdminClient(): SupabaseClient {
  const url = process.env['SUPABASE_URL']?.trim();
  const serviceRoleKey = process.env['SUPABASE_SERVICE_ROLE_KEY']?.trim();

  if (!url || !serviceRoleKey) {
    throw new StoreConfigurationError(
      'Database is not configured yet. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.'
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function mapRow(row: SupabaseInquiryRow): ApiInquiryItem {
  return {
    id: row.id,
    reference: formatInquiryReference(row.id),
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    handleOrCompany: row.handle_or_company,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

export async function createSupabaseInquiry(input: ParsedInquiryInput): Promise<ApiInquiryItem> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from('inquiries')
    .insert({
      role: input.role,
      full_name: input.fullName,
      email: input.email,
      handle_or_company: input.handleOrCompany,
      message: input.message,
      status: 'new',
    })
    .select('id, role, full_name, email, handle_or_company, message, status, created_at')
    .single();

  if (error || !data) {
    console.error('Supabase inquiry insert failed:', error);
    throw new Error('Unable to save your inquiry right now. Please try again shortly.');
  }

  return mapRow(data as SupabaseInquiryRow);
}

export async function listSupabaseInquiries(limit = 100): Promise<ApiInquiryItem[]> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from('inquiries')
    .select('id, role, full_name, email, handle_or_company, message, status, created_at')
    .order('created_at', { ascending: false })
    .order('id', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('Supabase inquiry list failed:', error);
    throw new Error('Unable to load inquiries right now. Please try again shortly.');
  }

  return (data as SupabaseInquiryRow[]).map(mapRow);
}

export async function updateSupabaseInquiryStatus(
  id: number,
  status: InquiryStatus
): Promise<Pick<ApiInquiryItem, 'id' | 'reference' | 'status'> | null> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from('inquiries')
    .update({ status })
    .eq('id', id)
    .select('id, status')
    .maybeSingle();

  if (error) {
    console.error('Supabase inquiry status update failed:', error);
    throw new Error('Unable to update inquiry status right now. Please try again shortly.');
  }

  if (!data) {
    return null;
  }

  const record = data as { id: number; status: InquiryStatus };
  return {
    id: record.id,
    reference: formatInquiryReference(record.id),
    status: record.status,
  };
}
