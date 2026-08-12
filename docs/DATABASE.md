# Henvora — Database Design

## Entities
- users, roles, permissions, user_roles
- patients, patient_documents
- medical_records, medical_history
- physicians, physician_availability
- appointments, appointment_queue
- prescriptions, prescription_items
- medicines, inventory, inventory_movements, suppliers
- invoices, invoice_items, payments
- notifications
- audit_logs
- ai_conversations, ai_messages, ai_generations

## Relationships
- users -> roles many-to-many through user_roles
- patients -> medical_records one-to-many
- patients -> appointments one-to-many
- patients -> prescriptions one-to-many
- physicians -> appointments one-to-many
- physicians -> physician_availability one-to-many
- appointments -> appointment_queue one-to-one or one-to-many
- prescriptions -> prescription_items one-to-many
- medicines -> inventory one-to-one or one-to-many
- medicines -> prescription_items many-to-one
- suppliers -> medicines one-to-many
- invoices -> invoice_items one-to-many
- invoices -> payments one-to-many

## Constraints & Integrity
- Primary keys on all entities
- Foreign keys with appropriate cascade rules
- Unique constraints on business keys where needed
- Check constraints for statuses, appointment states, stock thresholds
- Soft deletes via `deleted_at` where audit/history matters

## Indexes
- Username/email lookup for auth
- Patient name/identifier search
- Appointment date/status filters
- Inventory expiry and low-stock filters
- Invoice/payment date ranges
- Audit log user/resource/time filters

## Migrations
- Use migration files for every schema change
- No manual production schema edits
