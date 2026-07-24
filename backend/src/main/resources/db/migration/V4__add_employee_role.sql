-- V4__add_employee_role.sql
-- Add ROLE_EMPLOYEE so admin-created employee users get their own role

INSERT IGNORE INTO roles (name, description)
VALUES ('ROLE_EMPLOYEE', 'Internal Employee');
