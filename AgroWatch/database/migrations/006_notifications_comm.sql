-- 006_notifications_comm.sql
-- Enhance existing notifications table for unified Notification Center & communication

USE agrowatch;

ALTER TABLE notifications
  ADD COLUMN IF NOT EXISTS type VARCHAR(50) DEFAULT 'system',
  ADD COLUMN IF NOT EXISTS title VARCHAR(160) DEFAULT 'Notification',
  ADD COLUMN IF NOT EXISTS link VARCHAR(255) NULL,
  ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE;
