import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const inquiries = pgTable('inquiries', {
  id: serial('id').primaryKey(),
  role: text('role').notNull(),
  fullName: text('full_name').notNull(),
  email: text('email').notNull(),
  handleOrCompany: text('handle_or_company').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  submittedByUserId: integer('submitted_by_user_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  inquiries: many(inquiries),
}));

export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  submittedBy: one(users, {
    fields: [inquiries.submittedByUserId],
    references: [users.id],
  }),
}));

export type UserRecord = typeof users.$inferSelect;
export type InquiryRecord = typeof inquiries.$inferSelect;
