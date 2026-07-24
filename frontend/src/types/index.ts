// ParcelBox Enterprise - TypeScript Types & Interfaces

export interface User {
  userId: number
  email: string
  firstName: string
  lastName: string
  phone: string
  role: string
  customerId?: number
  customerCode?: string
}

export interface Shipment {
  id: number
  shipmentNumber: string
  customerId: number
  customerName: string
  customerCode: string
  destinationCountry: string
  destinationCountryCode: string
  destinationCountryFlag: string
  courierPartner?: string
  recipientName: string
  recipientPhone: string
  recipientAddress: string
  recipientCity: string
  serviceType: string
  parcelType: string
  weight: number
  totalPrice?: number
  currency: string
  status: ShipmentStatus
  paymentStatus: PaymentStatus
  pickupDate?: string
  estimatedDelivery?: string
  courierTrackingNumber?: string
  pickupPersonName?: string
  pickupPersonPhone?: string
  createdAt: string
}

export type ShipmentStatus = 'PENDING' | 'PICKUP_SCHEDULED' | 'PICKED_UP' | 'IN_TRANSIT' |
  'CUSTOMS_CLEARANCE' | 'ARRIVED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'RETURNED' | 'CANCELLED'

export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED'

export interface TrackingEvent {
  id: number
  status: ShipmentStatus
  location?: string
  description?: string
  createdAt: string
}

export interface PickupRequest {
  id: number
  requestNumber: string
  customerId: number
  serviceType: string
  parcelType: string
  weight?: number
  pickupDate: string
  pickupTimeSlot?: string
  status: PickupStatus
  driverId?: number
  rescheduleCount?: number
  quotedPrice?: number
  createdAt: string
}

export type PickupStatus = 'PENDING' | 'CONFIRMED' | 'ASSIGNED' | 'COMPLETED' | 'CANCELLED'

export interface Payment {
  id: number
  paymentReference: string
  shipmentId?: number
  customerId: number
  amount: number
  currency: string
  paymentMethod: string
  status: string
  gatewayOrderId?: string
  gatewayPaymentId?: string
  paidAt?: string
  refundAmount?: number
  refundedAt?: string
  notes?: string
  createdAt: string
}

export interface Coupon {
  id: number
  code: string
  description?: string
  discountType: 'PERCENTAGE' | 'FLAT'
  discountValue: number
  maxDiscountAmount?: number
  minOrderAmount?: number
  usageLimit?: number
  usedCount: number
  validFrom?: string
  validUntil?: string
  isActive: boolean
  createdAt: string
}

export interface Employee {
  id: number
  employeeCode: string
  department?: string
  designation?: string
  dateOfJoining?: string
  salary?: number
  isActive: boolean
}

export interface Driver {
  id: number
  driverCode: string
  licenseNumber: string
  phone: string
  vehicleNumber?: string
  status: string
  isActive: boolean
  totalPickups: number
}

export interface Branch {
  id: number
  branchCode: string
  name: string
  address: string
  city: string
  state?: string
  phone?: string
  email?: string
  isHeadquarters: boolean
  isActive: boolean
}

export interface CmsPage {
  id?: number
  slug: string
  title: string
  content?: string
  metaTitle?: string
  metaDescription?: string
  pageType?: string
  isPublished: boolean
  displayOrder?: number
}

export interface BlogPost {
  id?: number
  slug: string
  title: string
  excerpt?: string
  content?: string
  category?: string
  authorName?: string
  isPublished: boolean
  publishedAt?: string
  viewCount?: number
  createdAt?: string
}

export interface HeroBanner {
  id?: number
  title: string
  subtitle?: string
  imageUrl?: string
  ctaText?: string
  ctaUrl?: string
  displayOrder?: number
  isActive: boolean
}

export interface CourierPartner {
  id: number
  name: string
  code: string
  logoUrl?: string
  website?: string
  isActive: boolean
}

export interface CourierPartnerConfig {
  id?: number
  apiKey?: string
  apiSecret?: string
  accountNumber?: string
  apiBaseUrl?: string
  testMode: boolean
  supportsLabelGen: boolean
  supportsTrackingSync: boolean
  isEnabled: boolean
}

export interface Notification {
  id: number
  title: string
  message: string
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'
  category?: string
  isRead: boolean
  createdAt: string
}

export interface NotificationLog {
  id: number
  channel: string
  recipient: string
  subject?: string
  status: string
  errorMessage?: string
  sentAt?: string
  createdAt: string
}

export interface Country {
  id: number
  name: string
  code: string
  flagEmoji?: string
  continent?: string
  deliveryDaysMin: number
  deliveryDaysMax: number
  popular: boolean
  isActive: boolean
}

export interface Pricing {
  id: number
  serviceType: string
  parcelType: string
  weightMin: number
  weightMax: number
  basePrice: number
  perKgPrice: number
  fuelSurchargePercent: number
  taxPercent: number
  isActive: boolean
}

export interface QuoteRequest {
  countryId: number
  serviceType: 'EXPRESS' | 'ECONOMY' | 'STANDARD'
  parcelType: string
  weight: number
  length?: number
  width?: number
  height?: number
  insuranceRequired?: boolean
  declaredValue?: number
}

export interface QuoteResponse {
  countryName: string
  serviceType: string
  chargeableWeight: number
  basePrice: number
  fuelSurcharge: number
  insuranceCharge: number
  taxAmount: number
  totalPrice: number
  currency: string
  estimatedDaysMin: number
  estimatedDaysMax: number
}

export interface PagedResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export interface DashboardStats {
  totalShipments: number
  activeShipments: number
  deliveredShipments: number
  totalCustomers: number
  newCustomersThisMonth: number
  pendingPickups: number
  unreadMessages: number
  revenueThisMonth: number
  totalRevenue: number
  shipmentsByStatus: Record<string, number>
  monthlyData: Array<{ month: string; year: number; count: number; revenue: number }>
}

export interface AnalyticsSummary {
  totalShipments: number
  totalRevenue: number
  totalCustomers: number
  pendingPickups: number
  fromDate: string
  toDate: string
}
