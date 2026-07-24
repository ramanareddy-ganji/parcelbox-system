-- Add pickup person fields to pickup_requests table
ALTER TABLE pickup_requests
    ADD COLUMN pickup_person_name  VARCHAR(200),
    ADD COLUMN pickup_person_phone VARCHAR(30);
