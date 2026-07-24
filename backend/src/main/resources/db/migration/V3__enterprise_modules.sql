-- V3__enterprise_modules.sql
-- ParcelBox Enterprise SaaS - Extended Schema

-- Coupons
CREATE TABLE IF NOT EXISTS coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    description VARCHAR(500),
    discount_type ENUM('PERCENTAGE','FLAT') NOT NULL,
    discount_value DECIMAL(10,2) NOT NULL,
    max_discount_amount DECIMAL(10,2),
    min_order_amount DECIMAL(10,2),
    usage_limit INT,
    usage_per_user INT DEFAULT 1,
    used_count INT DEFAULT 0,
    valid_from TIMESTAMP,
    valid_until TIMESTAMP,
    applicable_service_type VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_first_time_only BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_reference VARCHAR(50) NOT NULL UNIQUE,
    shipment_id BIGINT,
    customer_id BIGINT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'INR',
    payment_method ENUM('RAZORPAY','STRIPE','UPI','CASH','BANK_TRANSFER','INVOICE','WALLET') NOT NULL,
    status ENUM('PENDING','INITIATED','PAID','FAILED','REFUNDED','PARTIALLY_REFUNDED','CANCELLED') DEFAULT 'PENDING',
    gateway_order_id VARCHAR(200),
    gateway_payment_id VARCHAR(200),
    gateway_signature VARCHAR(500),
    gateway_response TEXT,
    upi_id VARCHAR(100),
    paid_at TIMESTAMP,
    refund_reference VARCHAR(200),
    refund_amount DECIMAL(10,2),
    refunded_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id) ON DELETE SET NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Branches
CREATE TABLE IF NOT EXISTS branches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    branch_code VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    postal_code VARCHAR(20),
    phone VARCHAR(20),
    email VARCHAR(100),
    manager_name VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    is_headquarters BOOLEAN DEFAULT FALSE,
    latitude DOUBLE,
    longitude DOUBLE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Employees
CREATE TABLE IF NOT EXISTS employees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(20) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL UNIQUE,
    branch_id BIGINT,
    department ENUM('OPERATIONS','CUSTOMER_SERVICE','LOGISTICS','FINANCE','IT','HR','MANAGEMENT'),
    designation VARCHAR(100),
    date_of_joining DATE,
    date_of_birth DATE,
    salary DECIMAL(10,2),
    profile_picture VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Drivers
CREATE TABLE IF NOT EXISTS drivers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    driver_code VARCHAR(20) NOT NULL UNIQUE,
    user_id BIGINT,
    branch_id BIGINT,
    license_number VARCHAR(50) NOT NULL,
    license_expiry DATE,
    vehicle_number VARCHAR(30),
    vehicle_type VARCHAR(50),
    phone VARCHAR(20) NOT NULL,
    status ENUM('AVAILABLE','ON_DUTY','BREAK','OFF_DUTY','INACTIVE') DEFAULT 'AVAILABLE',
    current_latitude DOUBLE,
    current_longitude DOUBLE,
    is_active BOOLEAN DEFAULT TRUE,
    total_pickups INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL
);

-- Add driver assignment to pickup_requests
ALTER TABLE pickup_requests ADD COLUMN driver_id BIGINT AFTER status;
ALTER TABLE pickup_requests ADD COLUMN assigned_at TIMESTAMP AFTER driver_id;
ALTER TABLE pickup_requests ADD COLUMN reschedule_count INT DEFAULT 0 AFTER assigned_at;
ALTER TABLE pickup_requests ADD COLUMN cancelled_reason TEXT AFTER reschedule_count;
ALTER TABLE pickup_requests ADD COLUMN coupon_id BIGINT AFTER cancelled_reason;
ALTER TABLE pickup_requests ADD COLUMN discount_amount DECIMAL(10,2) AFTER coupon_id;

-- Shipment packages (multi-package)
CREATE TABLE IF NOT EXISTS shipment_packages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    shipment_id BIGINT NOT NULL,
    package_number VARCHAR(50) NOT NULL,
    description TEXT,
    weight DECIMAL(6,2) NOT NULL,
    length DECIMAL(6,2),
    width DECIMAL(6,2),
    height DECIMAL(6,2),
    volumetric_weight DECIMAL(6,2),
    chargeable_weight DECIMAL(6,2),
    declared_value DECIMAL(10,2),
    hs_code VARCHAR(20),
    country_of_origin VARCHAR(100),
    quantity INT DEFAULT 1,
    barcode_image TEXT,
    qr_code_image TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id)
);

-- Notification templates
CREATE TABLE IF NOT EXISTS notification_templates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_key VARCHAR(100) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    subject VARCHAR(300),
    email_body LONGTEXT,
    sms_body TEXT,
    whatsapp_body TEXT,
    push_title VARCHAR(200),
    push_body TEXT,
    category ENUM('SHIPMENT','PICKUP','PAYMENT','AUTH','SYSTEM'),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Notification logs (delivery tracking)
CREATE TABLE IF NOT EXISTS notification_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    channel VARCHAR(20) NOT NULL,
    recipient VARCHAR(200) NOT NULL,
    subject VARCHAR(300),
    body TEXT,
    template_key VARCHAR(100),
    status ENUM('PENDING','SENT','DELIVERED','FAILED','BOUNCED') DEFAULT 'PENDING',
    error_message TEXT,
    sent_at TIMESTAMP,
    reference_type VARCHAR(50),
    reference_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Zone pricing
CREATE TABLE IF NOT EXISTS zone_pricing (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    zone_name VARCHAR(100) NOT NULL,
    zone_code VARCHAR(20) NOT NULL UNIQUE,
    country_id BIGINT,
    remote_area_surcharge_percent DECIMAL(5,2) DEFAULT 0,
    remote_area_surcharge_flat DECIMAL(10,2) DEFAULT 0,
    fuel_surcharge_percent DECIMAL(5,2) DEFAULT 12,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (country_id) REFERENCES countries(id) ON DELETE SET NULL
);

-- Courier partner API configs
CREATE TABLE IF NOT EXISTS courier_partner_configs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    courier_partner_id BIGINT NOT NULL UNIQUE,
    api_key VARCHAR(500),
    api_secret VARCHAR(500),
    account_number VARCHAR(100),
    api_base_url VARCHAR(500),
    test_mode BOOLEAN DEFAULT TRUE,
    supports_label_gen BOOLEAN DEFAULT FALSE,
    supports_tracking_sync BOOLEAN DEFAULT FALSE,
    supports_cancellation BOOLEAN DEFAULT FALSE,
    additional_config TEXT,
    is_enabled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (courier_partner_id) REFERENCES courier_partners(id)
);

-- CMS pages
CREATE TABLE IF NOT EXISTS cms_pages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(200) NOT NULL UNIQUE,
    title VARCHAR(300) NOT NULL,
    content LONGTEXT,
    meta_title VARCHAR(300),
    meta_description TEXT,
    meta_keywords VARCHAR(500),
    page_type ENUM('STATIC','TERMS','PRIVACY','CAREERS','FRANCHISE','ABOUT','SERVICES') DEFAULT 'STATIC',
    is_published BOOLEAN DEFAULT TRUE,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Blog posts
CREATE TABLE IF NOT EXISTS blog_posts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(300) NOT NULL UNIQUE,
    title VARCHAR(300) NOT NULL,
    excerpt TEXT,
    content LONGTEXT,
    featured_image VARCHAR(500),
    category VARCHAR(100),
    tags VARCHAR(500),
    author_name VARCHAR(200),
    meta_title VARCHAR(300),
    meta_description TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP,
    view_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Hero banners
CREATE TABLE IF NOT EXISTS hero_banners (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    subtitle VARCHAR(500),
    image_url VARCHAR(1000),
    cta_text VARCHAR(100),
    cta_url VARCHAR(500),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Attendance
CREATE TABLE IF NOT EXISTS attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    date DATE NOT NULL,
    check_in TIMESTAMP,
    check_out TIMESTAMP,
    status ENUM('PRESENT','ABSENT','HALF_DAY','LEAVE','HOLIDAY') DEFAULT 'PRESENT',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_attendance_emp_date (employee_id, date),
    FOREIGN KEY (employee_id) REFERENCES employees(id)
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    assigned_to BIGINT NOT NULL,
    assigned_by BIGINT,
    priority ENUM('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'MEDIUM',
    status ENUM('OPEN','IN_PROGRESS','COMPLETED','CANCELLED') DEFAULT 'OPEN',
    due_date DATE,
    completed_at TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (assigned_to) REFERENCES employees(id),
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Additional indexes
CREATE INDEX idx_payments_customer ON payments(customer_id);
CREATE INDEX idx_payments_shipment ON payments(shipment_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_notification_logs_user ON notification_logs(user_id);
CREATE INDEX idx_notification_logs_status ON notification_logs(status);
CREATE INDEX idx_blog_posts_slug ON blog_posts(slug);
CREATE INDEX idx_cms_pages_slug ON cms_pages(slug);

-- Seed: default branch (HQ)
INSERT INTO branches (branch_code, name, address, city, state, postal_code, phone, email, manager_name, is_headquarters) VALUES
('HQ001', 'Parcel Box HQ - Guntur', '9-11-677, 11th Lane Extension, Syamalanagar', 'Guntur', 'Andhra Pradesh', '522006', '9640314444', 'parcelboxcourier@gmail.com', 'Admin ParcelBox', TRUE);

-- Seed: Default notification templates
INSERT INTO notification_templates (template_key, name, subject, email_body, sms_body, category) VALUES
('SHIPMENT_CREATED', 'Shipment Created', 'Your Shipment {{shipmentNumber}} is Confirmed',
 '<h2>Shipment Confirmed!</h2><p>Dear {{customerName}},</p><p>Your shipment <strong>{{shipmentNumber}}</strong> to {{destinationCountry}} has been created.</p><p>Estimated delivery: {{estimatedDelivery}}</p>',
 'ParcelBox: Shipment {{shipmentNumber}} created. Track at parcelbox.com. Est. delivery: {{estimatedDelivery}}',
 'SHIPMENT'),
('SHIPMENT_PICKED_UP', 'Shipment Picked Up', 'Shipment {{shipmentNumber}} has been Picked Up',
 '<h2>Picked Up!</h2><p>Your shipment {{shipmentNumber}} was picked up on {{pickupDate}}.</p>',
 'ParcelBox: Shipment {{shipmentNumber}} picked up. Now in transit to {{destinationCountry}}.',
 'SHIPMENT'),
('SHIPMENT_DELIVERED', 'Shipment Delivered', 'Shipment {{shipmentNumber}} Delivered!',
 '<h2>Delivered!</h2><p>Great news! Your shipment {{shipmentNumber}} has been delivered.</p>',
 'ParcelBox: Shipment {{shipmentNumber}} delivered successfully. Thank you!',
 'SHIPMENT'),
('PAYMENT_SUCCESS', 'Payment Successful', 'Payment of ₹{{amount}} Received',
 '<h2>Payment Confirmed</h2><p>Payment of ₹{{amount}} received for shipment {{shipmentNumber}}.</p>',
 'ParcelBox: Payment of Rs.{{amount}} received. Ref: {{paymentReference}}.',
 'PAYMENT'),
('PICKUP_CONFIRMED', 'Pickup Confirmed', 'Pickup Confirmed for {{pickupDate}}',
 '<h2>Pickup Confirmed</h2><p>Your pickup is scheduled for {{pickupDate}} between {{timeSlot}}.</p>',
 'ParcelBox: Pickup confirmed for {{pickupDate}} ({{timeSlot}}). Ref: {{requestNumber}}.',
 'PICKUP');

-- Seed: CMS pages
INSERT INTO cms_pages (slug, title, page_type, is_published, display_order) VALUES
('privacy-policy', 'Privacy Policy', 'PRIVACY', TRUE, 1),
('terms-conditions', 'Terms & Conditions', 'TERMS', TRUE, 2),
('careers', 'Careers at ParcelBox', 'CAREERS', TRUE, 3),
('franchise', 'Franchise Opportunities', 'FRANCHISE', TRUE, 4);

-- Seed: Hero banner
INSERT INTO hero_banners (title, subtitle, cta_text, cta_url, display_order, is_active) VALUES
('Fast & Reliable International Courier', 'Ship parcels to 50+ countries from Guntur with real-time tracking and competitive rates.', 'Get a Quote', '/pricing', 1, TRUE),
('Express Delivery to USA, UK & Australia', 'Guaranteed express delivery in 3-7 days. Fully insured and trackable.', 'Book Pickup', '/portal/book-pickup', 2, TRUE);

-- Seed: Zone pricing
INSERT INTO zone_pricing (zone_name, zone_code, fuel_surcharge_percent, description) VALUES
('Zone A - South Asia', 'ZONE_A', 8.00, 'South Asian countries - lower surcharge'),
('Zone B - Middle East', 'ZONE_B', 10.00, 'Middle East countries'),
('Zone C - Europe', 'ZONE_C', 12.00, 'European countries'),
('Zone D - Americas', 'ZONE_D', 12.00, 'North & South America'),
('Zone E - Oceania', 'ZONE_E', 14.00, 'Australia, New Zealand');

-- Seed: Sample coupon
INSERT INTO coupons (code, description, discount_type, discount_value, max_discount_amount, min_order_amount, usage_limit, valid_until, is_active) VALUES
('WELCOME10', 'Welcome offer - 10% off on first shipment', 'PERCENTAGE', 10.00, 500.00, 500.00, 1000, DATE_ADD(NOW(), INTERVAL 1 YEAR), TRUE),
('FLAT200', 'Flat Rs.200 off on orders above Rs.2000', 'FLAT', 200.00, 200.00, 2000.00, 500, DATE_ADD(NOW(), INTERVAL 6 MONTH), TRUE);

-- Seed: Courier partner API configs (disabled by default)
INSERT INTO courier_partner_configs (courier_partner_id, test_mode, supports_label_gen, supports_tracking_sync, supports_cancellation, is_enabled)
SELECT id, TRUE, TRUE, TRUE, TRUE, FALSE FROM courier_partners;

-- Additional settings for new modules
INSERT INTO settings (setting_key, setting_value, setting_group, description, is_public) VALUES
('razorpay_key_id', '', 'PAYMENT', 'Razorpay Key ID', FALSE),
('razorpay_key_secret', '', 'PAYMENT', 'Razorpay Key Secret', FALSE),
('stripe_publishable_key', '', 'PAYMENT', 'Stripe Publishable Key', FALSE),
('stripe_secret_key', '', 'PAYMENT', 'Stripe Secret Key', FALSE),
('sms_provider', 'disabled', 'NOTIFICATIONS', 'SMS provider (twilio/msg91/disabled)', FALSE),
('whatsapp_provider', 'disabled', 'NOTIFICATIONS', 'WhatsApp provider', FALSE),
('s3_bucket_name', 'parcelbox-storage', 'STORAGE', 'S3/MinIO bucket name', FALSE),
('insurance_rate_percent', '2', 'PRICING', 'Insurance rate as % of declared value', TRUE),
('volumetric_divisor', '5000', 'PRICING', 'Volumetric weight divisor', TRUE),
('max_package_weight_kg', '70', 'SHIPPING', 'Max package weight in KG', TRUE),
('enable_coupon_system', 'true', 'FEATURES', 'Enable coupon system', FALSE),
('enable_payment_gateway', 'false', 'FEATURES', 'Enable online payment gateway', FALSE),
('maintenance_mode', 'false', 'SYSTEM', 'Put site in maintenance mode', FALSE),
('google_analytics_id', '', 'SEO', 'Google Analytics ID', FALSE),
('facebook_pixel_id', '', 'SEO', 'Facebook Pixel ID', FALSE)
ON DUPLICATE KEY UPDATE setting_key = setting_key;
