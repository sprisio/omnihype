import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { inquiries, type InquiryRecord } from './schema.ts';
import type { InquiryStatus, ParsedInquiryInput } from '../utils/inquiryApi.ts';

export async function createInquiry(
  input: ParsedInquiryInput,
  submittedByUserId: number | null = null
): Promise<InquiryRecord> {
  try {
    const result = await db
      .insert(inquiries)
      .values({
        role: input.role,
        fullName: input.fullName,
        email: input.email,
        handleOrCompany: input.handleOrCompany,
        message: input.message,
        status: 'new',
        submittedByUserId,
      })
      .returning();

    if (!result[0]) {
      throw new Error('Insert returned no record');
    }

    return result[0];
  } catch (error) {
    console.error('Database inquiry insert failed:', error);
    throw new Error('Unable to save your inquiry right now. Please try again shortly.', {
      cause: error,
    });
  }
}

export async function listInquiries(limit = 100): Promise<InquiryRecord[]> {
  try {
    return await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt), desc(inquiries.id))
      .limit(limit);
  } catch (error) {
    console.error('Database inquiry list failed:', error);
    throw new Error('Unable to load inquiries right now. Please try again shortly.', {
      cause: error,
    });
  }
}

export async function updateInquiryStatus(
  id: number,
  status: InquiryStatus
): Promise<InquiryRecord | null> {
  try {
    const result = await db
      .update(inquiries)
      .set({ status })
      .where(eq(inquiries.id, id))
      .returning();
    return result[0] ?? null;
  } catch (error) {
    console.error('Database inquiry status update failed:', error);
    throw new Error('Unable to update inquiry status right now. Please try again shortly.', {
      cause: error,
    });
  }
}
