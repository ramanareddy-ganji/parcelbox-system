import apiClient from './apiClient'

// Auth API
export const authApi = {
  register: (data: any) => apiClient.post('/auth/register', data),
  login: (data: any) => apiClient.post('/auth/login', data),
  refresh: (token: string) => apiClient.post(`/auth/refresh?token=${token}`),
  logout: (userId: number) => apiClient.post(`/auth/logout?userId=${userId}`),
}

// Public API
export const publicApi = {
  getCountries: () => apiClient.get('/public/countries'),
  getPopularCountries: () => apiClient.get('/public/countries/popular'),
  getTestimonials: () => apiClient.get('/public/testimonials'),
  getFaqs: () => apiClient.get('/public/faqs'),
  getSettings: () => apiClient.get('/public/settings'),
  getCourierPartners: () => apiClient.get('/public/courier-partners'),
  submitContact: (data: any) => apiClient.post('/public/contact', data),
  getQuote: (data: any) => apiClient.post('/public/quote', data),
  // CMS
  getPages: () => apiClient.get('/public/cms/pages'),
  getPageBySlug: (slug: string) => apiClient.get(`/public/cms/pages/${slug}`),
  getBlogPosts: (page = 0, size = 10, category?: string) =>
    apiClient.get(`/public/cms/blog?page=${page}&size=${size}${category ? `&category=${category}` : ''}`),
  getBlogPost: (slug: string) => apiClient.get(`/public/cms/blog/${slug}`),
  getBanners: () => apiClient.get('/public/cms/banners'),
}

// Tracking API
export const trackingApi = {
  track: (shipmentNumber: string) => apiClient.get(`/tracking/${shipmentNumber}`),
}

// Pickup API
export const pickupApi = {
  getAll: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/pickups?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),
  getToday: () => apiClient.get('/pickups/today'),
  getCustomer: (customerId: number, page = 0, size = 10) =>
    apiClient.get(`/pickups/customer/${customerId}?page=${page}&size=${size}`),
  get: (id: number) => apiClient.get(`/pickups/${id}`),
  confirm: (id: number) => apiClient.put(`/pickups/${id}/confirm`),
  assignDriver: (id: number, driverId: number) =>
    apiClient.put(`/pickups/${id}/assign-driver?driverId=${driverId}`),
  reschedule: (id: number, newDate: string, timeSlot?: string) =>
    apiClient.put(`/pickups/${id}/reschedule?newDate=${newDate}${timeSlot ? `&timeSlot=${timeSlot}` : ''}`),
  cancel: (id: number, reason?: string) =>
    apiClient.put(`/pickups/${id}/cancel${reason ? `?reason=${encodeURIComponent(reason)}` : ''}`),
  complete: (id: number) => apiClient.put(`/pickups/${id}/complete`),
}

// Payment API
export const paymentApi = {
  initiate: (customerId: number, shipmentId: number | null, amount: number, method: string) =>
    apiClient.post(`/payments/initiate?customerId=${customerId}&amount=${amount}&method=${method}${shipmentId ? `&shipmentId=${shipmentId}` : ''}`),
  confirm: (paymentReference: string, gatewayPaymentId?: string, gatewaySignature?: string, gatewayOrderId?: string) =>
    apiClient.post(`/payments/confirm?paymentReference=${paymentReference}${gatewayPaymentId ? `&gatewayPaymentId=${gatewayPaymentId}` : ''}${gatewaySignature ? `&gatewaySignature=${gatewaySignature}` : ''}${gatewayOrderId ? `&gatewayOrderId=${gatewayOrderId}` : ''}`),
  cash: (customerId: number, shipmentId: number | null, amount: number, notes?: string) =>
    apiClient.post(`/payments/cash?customerId=${customerId}&amount=${amount}${shipmentId ? `&shipmentId=${shipmentId}` : ''}${notes ? `&notes=${encodeURIComponent(notes)}` : ''}`),
  refund: (id: number, refundAmount: number, reason?: string) =>
    apiClient.post(`/payments/${id}/refund?refundAmount=${refundAmount}${reason ? `&reason=${encodeURIComponent(reason)}` : ''}`),
  getCustomerPayments: (customerId: number, page = 0, size = 20) =>
    apiClient.get(`/payments/customer/${customerId}?page=${page}&size=${size}`),
  getAll: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/payments?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),
}

// Customer API
export const customerApi = {
  getShipments: (customerId: number, page = 0, size = 10) =>
    apiClient.get(`/customer/${customerId}/shipments?page=${page}&size=${size}`),
  createShipment: (data: any) => apiClient.post('/customer/shipments', data),
  getShipment: (id: number) => apiClient.get(`/customer/shipments/${id}`),
  getQuote: (data: any) => apiClient.post('/customer/quote', data),
  bookPickup: (data: any) => apiClient.post('/customer/pickup', data),
  updateProfile: (userId: number, data: { firstName: string; lastName: string; phone?: string; companyName?: string }) =>
    apiClient.put(`/customer/profile/${userId}`, data),
}

// Notification API
export const notificationApi = {
  getUserNotifications: (userId: number, page = 0, size = 20) =>
    apiClient.get(`/notifications/user/${userId}?page=${page}&size=${size}`),
  markRead: (id: number) => apiClient.put(`/notifications/${id}/read`),
  markAllRead: (userId: number) => apiClient.put(`/notifications/user/${userId}/read-all`),
  getLogs: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/notifications/logs?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),
}

// Admin API
export const adminApi = {
  // Dashboard
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getAnalytics: (from?: string, to?: string) =>
    apiClient.get(`/admin/reports/analytics${from ? `?from=${from}` : ''}${to ? `${from ? '&' : '?'}to=${to}` : ''}`),

  // Shipments
  getShipments: (page = 0, size = 20, search?: string) =>
    apiClient.get(`/admin/shipments?page=${page}&size=${size}${search ? `&search=${search}` : ''}`),
  updateShipmentStatus: (id: number, status: string, location?: string, description?: string, pickupPersonName?: string, pickupPersonPhone?: string) =>
    apiClient.put(`/admin/shipments/${id}/status?status=${status}${location ? `&location=${encodeURIComponent(location)}` : ''}${description ? `&description=${encodeURIComponent(description)}` : ''}${pickupPersonName ? `&pickupPersonName=${encodeURIComponent(pickupPersonName)}` : ''}${pickupPersonPhone ? `&pickupPersonPhone=${encodeURIComponent(pickupPersonPhone)}` : ''}`),
  deleteShipment: (id: number) => apiClient.delete(`/admin/shipments/${id}`),

  // Customers
  getCustomers: (page = 0, size = 20, search?: string) =>
    apiClient.get(`/admin/customers?page=${page}&size=${size}${search ? `&search=${search}` : ''}`),

  // Pickups
  getPickups: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/pickups?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),

  // Payments
  getPayments: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/payments?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),

  // Messages
  getMessages: (page = 0, size = 20) => apiClient.get(`/admin/contact-messages?page=${page}&size=${size}`),
  markMessageRead: (id: number) => apiClient.put(`/admin/contact-messages/${id}/read`),

  // Testimonials
  getTestimonials: (page = 0, size = 20) => apiClient.get(`/admin/testimonials?page=${page}&size=${size}`),
  approveTestimonial: (id: number) => apiClient.put(`/admin/testimonials/${id}/approve`),

  // Coupons
  getCoupons: (page = 0, size = 20) => apiClient.get(`/admin/coupons?page=${page}&size=${size}`),
  saveCoupon: (data: any) => apiClient.post('/admin/coupons', data),
  deleteCoupon: (id: number) => apiClient.delete(`/admin/coupons/${id}`),

  // Courier Partners
  getCourierPartners: (page = 0, size = 20) => apiClient.get(`/admin/courier-partners?page=${page}&size=${size}`),
  saveCourierPartner: (data: any) => apiClient.post('/admin/courier-partners', data),
  getPartnerConfig: (id: number) => apiClient.get(`/admin/courier-partners/${id}/config`),
  savePartnerConfig: (id: number, data: any) => apiClient.post(`/admin/courier-partners/${id}/config`, data),
  syncTracking: (shipmentId: number) => apiClient.post(`/admin/courier-partners/sync-tracking/${shipmentId}`),

  // Employees
  getEmployees: (page = 0, size = 20, department?: string) =>
    apiClient.get(`/admin/employees?page=${page}&size=${size}${department ? `&department=${department}` : ''}`),
  saveEmployee: (data: any) => apiClient.post('/admin/employees', data),
  deleteEmployee: (id: number) => apiClient.delete(`/admin/employees/${id}`),

  // Drivers
  getDrivers: (page = 0, size = 20) => apiClient.get(`/admin/drivers?page=${page}&size=${size}`),
  getAvailableDrivers: () => apiClient.get('/admin/drivers/available'),
  saveDriver: (data: any) => apiClient.post('/admin/drivers', data),

  // Branches
  getBranches: () => apiClient.get('/admin/branches'),
  saveBranch: (data: any) => apiClient.post('/admin/branches', data),

  // CMS
  getCmsPages: (page = 0, size = 20) => apiClient.get(`/admin/cms/pages?page=${page}&size=${size}`),
  saveCmsPage: (data: any) => apiClient.post('/admin/cms/pages', data),
  deleteCmsPage: (id: number) => apiClient.delete(`/admin/cms/pages/${id}`),
  getBlogPosts: (page = 0, size = 20) => apiClient.get(`/admin/cms/blog?page=${page}&size=${size}`),
  saveBlogPost: (data: any) => apiClient.post('/admin/cms/blog', data),
  deleteBlogPost: (id: number) => apiClient.delete(`/admin/cms/blog/${id}`),
  getBanners: () => apiClient.get('/admin/cms/banners'),
  saveBanner: (data: any) => apiClient.post('/admin/cms/banners', data),
  deleteBanner: (id: number) => apiClient.delete(`/admin/cms/banners/${id}`),

  // Reports
  downloadShipmentsExcel: (from?: string, to?: string) =>
    apiClient.get(`/admin/reports/shipments/excel${from ? `?from=${from}` : ''}${to ? `${from ? '&' : '?'}to=${to}` : ''}`, { responseType: 'blob' }),
  downloadPaymentsExcel: (from?: string, to?: string) =>
    apiClient.get(`/admin/reports/payments/excel${from ? `?from=${from}` : ''}${to ? `${from ? '&' : '?'}to=${to}` : ''}`, { responseType: 'blob' }),

  // Notification logs
  getNotificationLogs: (page = 0, size = 20, status?: string) =>
    apiClient.get(`/notifications/logs?page=${page}&size=${size}${status ? `&status=${status}` : ''}`),
  getNotificationTemplates: () => apiClient.get('/admin/notification-templates'),

  // Countries (admin CRUD)
  getCountries: () => apiClient.get('/admin/countries'),
  saveCountry: (data: any) => apiClient.post('/admin/countries', data),
  deleteCountry: (id: number) => apiClient.delete(`/admin/countries/${id}`),

  // Pricing (admin CRUD)
  getPricingList: () => apiClient.get('/admin/pricing'),
  savePricing: (data: any) => apiClient.post('/admin/pricing', data),
  deletePricing: (id: number) => apiClient.delete(`/admin/pricing/${id}`),

  // Settings
  getAllSettings: () => apiClient.get('/admin/settings'),
  saveSetting: (id: number, value: string) =>
    apiClient.put(`/admin/settings/${id}?value=${encodeURIComponent(value)}`),
}
