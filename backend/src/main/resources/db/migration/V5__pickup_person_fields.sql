-- V5__pickup_person_fields.sql
-- Add pickup person name and phone to shipments for PICKUP_SCHEDULED status

ALTER TABLE shipments
    ADD COLUMN pickup_person_name VARCHAR(200) NULL,
    ADD COLUMN pickup_person_phone VARCHAR(30) NULL;
