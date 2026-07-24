-- V2__seed_data.sql
-- ParcelBox Seed Data

-- Roles
INSERT INTO roles (name, description) VALUES
('ROLE_ADMIN', 'System Administrator'),
('ROLE_MANAGER', 'Operations Manager'),
('ROLE_CUSTOMER', 'Customer');

-- Seed users: run the app once, then update passwords via the admin UI or API
INSERT INTO users (email, password, first_name, last_name, phone, role_id, is_active, is_email_verified)
VALUES ('admin@parcelbox.com', 'CHANGE_BEFORE_DEPLOY', 'Admin', 'ParcelBox', '9640314444', 1, TRUE, TRUE);

INSERT INTO users (email, password, first_name, last_name, phone, role_id, is_active, is_email_verified)
VALUES ('manager@parcelbox.com', 'CHANGE_BEFORE_DEPLOY', 'Manager', 'ParcelBox', '9640316666', 2, TRUE, TRUE);

-- Countries
INSERT INTO countries (name, code, flag_emoji, continent, delivery_days_min, delivery_days_max, popular, display_order) VALUES
('United States', 'US', '🇺🇸', 'North America', 3, 7, TRUE, 1),
('United Kingdom', 'GB', '🇬🇧', 'Europe', 4, 8, TRUE, 2),
('Canada', 'CA', '🇨🇦', 'North America', 4, 8, TRUE, 3),
('Australia', 'AU', '🇦🇺', 'Oceania', 5, 10, TRUE, 4),
('Germany', 'DE', '🇩🇪', 'Europe', 4, 8, TRUE, 5),
('France', 'FR', '🇫🇷', 'Europe', 4, 8, TRUE, 6),
('Singapore', 'SG', '🇸🇬', 'Asia', 2, 5, TRUE, 7),
('UAE', 'AE', '🇦🇪', 'Asia', 2, 5, TRUE, 8),
('New Zealand', 'NZ', '🇳🇿', 'Oceania', 6, 12, TRUE, 9),
('Japan', 'JP', '🇯🇵', 'Asia', 3, 6, TRUE, 10),
('Italy', 'IT', '🇮🇹', 'Europe', 4, 9, FALSE, 11),
('Netherlands', 'NL', '🇳🇱', 'Europe', 4, 8, FALSE, 12),
('Switzerland', 'CH', '🇨🇭', 'Europe', 4, 8, FALSE, 13),
('Sweden', 'SE', '🇸🇪', 'Europe', 5, 9, FALSE, 14),
('Norway', 'NO', '🇳🇴', 'Europe', 5, 9, FALSE, 15),
('Malaysia', 'MY', '🇲🇾', 'Asia', 2, 5, FALSE, 16),
('Thailand', 'TH', '🇹🇭', 'Asia', 3, 6, FALSE, 17),
('South Korea', 'KR', '🇰🇷', 'Asia', 3, 6, FALSE, 18),
('China', 'CN', '🇨🇳', 'Asia', 3, 7, FALSE, 19),
('Hong Kong', 'HK', '🇭🇰', 'Asia', 2, 4, FALSE, 20);

-- Courier Partners
INSERT INTO courier_partners (name, code, website, tracking_url_template, display_order) VALUES
('FedEx', 'FEDEX', 'https://www.fedex.com', 'https://www.fedex.com/apps/fedextrack/?tracknumbers={tracking_number}', 1),
('DHL', 'DHL', 'https://www.dhl.com', 'https://www.dhl.com/en/express/tracking.html?AWB={tracking_number}', 2),
('UPS', 'UPS', 'https://www.ups.com', 'https://www.ups.com/track?tracknum={tracking_number}', 3),
('Aramex', 'ARAMEX', 'https://www.aramex.com', 'https://www.aramex.com/track-shipping?ShipmentNumber={tracking_number}', 4),
('Blue Dart', 'BLUEDART', 'https://www.bluedart.com', 'https://www.bluedart.com/tracking?tracknumber={tracking_number}', 5),
('DTDC', 'DTDC', 'https://www.dtdc.in', 'https://tracking.dtdc.com/ctbs-tracking/customerInterface.tr?submitName=showDetails&cnNo={tracking_number}', 6),
('India Post', 'INDIAPOST', 'https://www.indiapost.gov.in', 'https://www.indiapost.gov.in/VAS/Pages/IndiaPostTracking.aspx', 7);

-- Pricing (US, Express)
INSERT INTO pricing (country_id, service_type, parcel_type, weight_min, weight_max, base_price, per_kg_price, fuel_surcharge_percent) VALUES
(1, 'EXPRESS', 'DOCUMENT', 0.0, 0.5, 1500.00, 0.00, 12.00),
(1, 'EXPRESS', 'DOCUMENT', 0.5, 2.0, 1800.00, 600.00, 12.00),
(1, 'EXPRESS', 'PARCEL', 0.0, 1.0, 2000.00, 0.00, 12.00),
(1, 'EXPRESS', 'PARCEL', 1.0, 5.0, 2000.00, 850.00, 12.00),
(1, 'EXPRESS', 'PARCEL', 5.0, 30.0, 2000.00, 750.00, 12.00),
(1, 'ECONOMY', 'DOCUMENT', 0.0, 0.5, 900.00, 0.00, 8.00),
(1, 'ECONOMY', 'DOCUMENT', 0.5, 2.0, 1100.00, 400.00, 8.00),
(1, 'ECONOMY', 'PARCEL', 0.0, 1.0, 1200.00, 0.00, 8.00),
(1, 'ECONOMY', 'PARCEL', 1.0, 5.0, 1200.00, 550.00, 8.00),
(1, 'ECONOMY', 'PARCEL', 5.0, 30.0, 1200.00, 500.00, 8.00),
-- UK
(2, 'EXPRESS', 'DOCUMENT', 0.0, 0.5, 1400.00, 0.00, 12.00),
(2, 'EXPRESS', 'PARCEL', 0.0, 1.0, 1900.00, 0.00, 12.00),
(2, 'EXPRESS', 'PARCEL', 1.0, 5.0, 1900.00, 800.00, 12.00),
(2, 'ECONOMY', 'DOCUMENT', 0.0, 0.5, 850.00, 0.00, 8.00),
(2, 'ECONOMY', 'PARCEL', 0.0, 1.0, 1100.00, 0.00, 8.00),
(2, 'ECONOMY', 'PARCEL', 1.0, 5.0, 1100.00, 500.00, 8.00),
-- Singapore
(7, 'EXPRESS', 'DOCUMENT', 0.0, 0.5, 800.00, 0.00, 10.00),
(7, 'EXPRESS', 'PARCEL', 0.0, 1.0, 1000.00, 0.00, 10.00),
(7, 'EXPRESS', 'PARCEL', 1.0, 5.0, 1000.00, 450.00, 10.00),
(7, 'ECONOMY', 'DOCUMENT', 0.0, 0.5, 500.00, 0.00, 8.00),
(7, 'ECONOMY', 'PARCEL', 0.0, 1.0, 650.00, 0.00, 8.00),
(7, 'ECONOMY', 'PARCEL', 1.0, 5.0, 650.00, 300.00, 8.00);

-- Testimonials
INSERT INTO testimonials (customer_name, company_name, country, rating, message, is_approved, is_featured, display_order) VALUES
('Rajesh Kumar', 'TechExports India', 'USA', 5, 'ParcelBox delivered my documents to New York within 4 days. Exceptional service and real-time tracking made it stress-free!', TRUE, TRUE, 1),
('Priya Sharma', NULL, 'UK', 5, 'I regularly send gifts to my family in London. ParcelBox has been my go-to courier. Always reliable and affordable!', TRUE, TRUE, 2),
('Mohammed Al-Rashid', 'Gulf Trading Co', 'UAE', 5, 'Best international courier service from Guntur. The pickup was on time and package arrived perfectly. Highly recommended!', TRUE, TRUE, 3),
('Sarah Johnson', NULL, 'Australia', 5, 'Used ParcelBox to send Indian spices and clothes to Melbourne. Everything arrived fresh and intact. Amazing service!', TRUE, TRUE, 4),
('Chen Wei', 'SingaTech Pte', 'Singapore', 4, 'Fast, reliable, and great customer support. ParcelBox is the best for sending packages to Singapore.', TRUE, TRUE, 5),
('David Miller', NULL, 'Canada', 5, 'Sent a fragile item to Toronto and it arrived in perfect condition. The packaging advice from the team was very helpful.', TRUE, TRUE, 6);

-- FAQs
INSERT INTO faq (question, answer, category, display_order) VALUES
('What countries does ParcelBox deliver to?', 'ParcelBox delivers to over 50 countries worldwide including USA, UK, Canada, Australia, Germany, France, Singapore, UAE, and many more European and Asian countries.', 'GENERAL', 1),
('How long does international delivery take?', 'Delivery times vary by destination and service type. Express service typically takes 3-7 business days, while Economy service takes 7-14 business days. You can check estimated delivery times during booking.', 'DELIVERY', 2),
('How do I track my shipment?', 'You can track your shipment using the tracking number provided after booking. Enter it on our Track Shipment page or in your customer portal for real-time updates.', 'TRACKING', 3),
('What items are prohibited for international shipping?', 'Prohibited items include dangerous goods, firearms, counterfeit products, perishables, and items restricted by destination country customs. Contact us for a complete list.', 'SHIPPING', 4),
('How is the shipping cost calculated?', 'Shipping cost depends on destination country, package weight/dimensions, service type (Express/Economy), and declared value. Use our Quote Calculator for instant pricing.', 'PRICING', 5),
('Do you provide packaging materials?', 'Yes, we offer free packaging advice and can help with proper packaging. For fragile items, we recommend professional packaging which we can arrange for an additional fee.', 'PACKAGING', 6),
('What is the maximum weight for international parcels?', 'The maximum weight per parcel is 70 kg. For heavier shipments, please contact us for special cargo arrangements.', 'SHIPPING', 7),
('Can I insure my shipment?', 'Yes, we offer shipment insurance based on the declared value of your package. Insurance is available at competitive rates during the booking process.', 'INSURANCE', 8),
('How do I book a pickup?', 'You can book a pickup through our website, mobile app, or by calling us at 9640314444. We offer flexible time slots from Monday to Saturday, 9 AM to 6 PM.', 'BOOKING', 9),
('What payment methods do you accept?', 'We accept cash, UPI, net banking, credit/debit cards, and wallet payments. Payments can be made online through the portal or in person at our office.', 'PAYMENT', 10);

-- Settings
INSERT INTO settings (setting_key, setting_value, setting_group, description, is_public) VALUES
('company_name', 'Parcel Box International Couriers', 'COMPANY', 'Company name', TRUE),
('company_tagline', 'The Best Way For Your International Courier Needs', 'COMPANY', 'Company tagline', TRUE),
('company_address', '9-11-677, 11th Lane Extension, Syamalanagar, Guntur - 522006', 'COMPANY', 'Company address', TRUE),
('company_phone1', '9640314444', 'COMPANY', 'Primary phone', TRUE),
('company_phone2', '9640316666', 'COMPANY', 'Secondary phone', TRUE),
('company_email', 'parcelboxcourier@gmail.com', 'COMPANY', 'Company email', TRUE),
('company_whatsapp', '919640314444', 'COMPANY', 'WhatsApp number with country code', TRUE),
('google_maps_url', 'https://maps.google.com', 'COMPANY', 'Google Maps embed URL', TRUE),
('working_hours', 'Monday - Saturday: 9:00 AM - 6:00 PM', 'COMPANY', 'Working hours', TRUE),
('max_file_size_mb', '10', 'SYSTEM', 'Max upload file size in MB', FALSE),
('shipment_number_prefix', 'PBX', 'SYSTEM', 'Shipment number prefix', FALSE),
('enable_email_notifications', 'true', 'NOTIFICATIONS', 'Enable email notifications', FALSE),
('enable_sms_notifications', 'false', 'NOTIFICATIONS', 'Enable SMS notifications', FALSE),
('default_currency', 'INR', 'PRICING', 'Default currency', TRUE),
('gst_rate', '18', 'PRICING', 'GST rate percentage', TRUE),
('countries_served_count', '50', 'STATS', 'Number of countries served', TRUE),
('happy_customers_count', '25000', 'STATS', 'Number of happy customers', TRUE),
('parcels_delivered_count', '100000', 'STATS', 'Number of parcels delivered', TRUE),
('years_experience', '10', 'STATS', 'Years of experience', TRUE);
