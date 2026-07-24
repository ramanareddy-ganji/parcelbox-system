import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { customerApi, publicApi } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'
import { toast } from 'react-toastify'
import {
  Package, Truck, MapPin, Calendar, CheckCircle,
  Shield, AlertTriangle, CheckCircle2,
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface BookingForm {
  destinationCountryId: string
  serviceType: 'EXPRESS' | 'ECONOMY' | 'STANDARD'
  estimatedValue: string
  specialInstructions: string
  addInsurance: boolean
  insuranceCoverageAmount: string
  pickupDate: string
  recipientName: string
  recipientPhone: string
  recipientEmail: string
  recipientAddress: string
  recipientCity: string
  recipientState: string
  recipientPostalCode: string
}

// Per-category weight state (outside react-hook-form — controlled locally)
interface CategoryWeight {
  checked: boolean
  weight: string // kg, free-text input
}

// ─── Data ─────────────────────────────────────────────────────────────────────

interface CategoryDef {
  value: string
  label: string
  icon: string
}

const SHIPMENT_CATEGORIES: CategoryDef[] = [
  { value: 'documents',   label: 'Documents',            icon: '📄' },
  { value: 'food',        label: 'Food Items',           icon: '🍫' },
  { value: 'clothing',    label: 'Clothing & Apparel',   icon: '👕' },
  { value: 'electronics', label: 'Electronics',          icon: '🔌' },
  { value: 'kitchen',     label: 'Kitchen Items',        icon: '🍳' },
  { value: 'medicines',   label: 'Medicines',            icon: '💊' },
  { value: 'cosmetics',   label: 'Cosmetics',            icon: '💄' },
  { value: 'homedecor',   label: 'Home Decor',           icon: '🏠' },
  { value: 'toys',        label: 'Toys',                 icon: '🧸' },
  { value: 'gifts',       label: 'Gifts',                icon: '🎁' },
  { value: 'other',       label: 'Other',                icon: '📦' },
]

const SERVICE_TYPES = [
  { value: 'EXPRESS',  label: 'Express',  desc: '2–4 business days' },
  { value: 'STANDARD', label: 'Standard', desc: '5–8 business days' },
  { value: 'ECONOMY',  label: 'Economy',  desc: '10–15 business days' },
]

// ─── Helper components ────────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  )
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
      <AlertTriangle size={11} />
      {message}
    </p>
  )
}

function SectionHeading({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <h2 className="font-bold text-gray-800 mb-5 flex items-center gap-2 text-base">
      <span className="w-7 h-7 rounded-lg bg-primary-100 flex items-center justify-center">
        <Icon size={15} className="text-primary-600" />
      </span>
      {children}
    </h2>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

const buildInitialCategoryState = (): Record<string, CategoryWeight> =>
  Object.fromEntries(
    SHIPMENT_CATEGORIES.map(c => [c.value, { checked: false, weight: '' }])
  )

export default function BookPickupPage() {
  const { user } = useAuth()
  const [submitted, setSubmitted] = useState(false)
  const [createdShipment, setCreatedShipment] = useState<any>(null)

  // Category checklist state
  const [categoryState, setCategoryState] = useState<Record<string, CategoryWeight>>(
    buildInitialCategoryState
  )
  const [categoriesError, setCategoriesError] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch, reset } = useForm<BookingForm>({
    defaultValues: {
      serviceType: 'ECONOMY',
      addInsurance: false,
    },
  })

  const { data: countries } = useQuery({
    queryKey: ['public-countries'],
    queryFn: () => publicApi.getCountries().then(r => r.data.data),
  })

  const mutation = useMutation({
    mutationFn: (data: any) => customerApi.createShipment(data),
    onSuccess: (res) => {
      setCreatedShipment(res.data?.data)
      setSubmitted(true)
      toast.success('Pickup booked successfully!')
    },
    onError: () => toast.error('Something went wrong. Please try again.'),
  })

  const addInsurance = watch('addInsurance')

  // Derived: selected categories + total weight
  const selectedCategories = useMemo(
    () => SHIPMENT_CATEGORIES.filter(c => categoryState[c.value]?.checked),
    [categoryState]
  )

  const totalWeight = useMemo(() => {
    return selectedCategories.reduce((sum, c) => {
      const w = parseFloat(categoryState[c.value]?.weight || '0')
      return sum + (isNaN(w) ? 0 : w)
    }, 0)
  }, [selectedCategories, categoryState])

  // Handlers
  const toggleCategory = (value: string) => {
    setCategoriesError(false)
    setCategoryState(prev => ({
      ...prev,
      [value]: { ...prev[value], checked: !prev[value].checked },
    }))
  }

  const setCategoryWeight = (value: string, weight: string) => {
    setCategoryState(prev => ({
      ...prev,
      [value]: { ...prev[value], weight },
    }))
  }

  const resetForm = () => {
    reset()
    setCategoryState(buildInitialCategoryState())
    setCategoriesError(false)
    setSubmitted(false)
    setCreatedShipment(null)
  }

  const onSubmit = (form: BookingForm) => {
    // Validate: at least one category must be checked
    if (selectedCategories.length === 0) {
      setCategoriesError(true)
      return
    }

    // Build description from selected categories
    const description = selectedCategories
      .map(c => {
        const w = categoryState[c.value].weight
        return w ? `${c.label} (${w} kg)` : c.label
      })
      .join(', ')

    // Build parcelType from first selected (backend compat)
    const parcelType = selectedCategories[0].value

    mutation.mutate({
      customerId: user!.customerId,
      destinationCountryId: Number(form.destinationCountryId),
      serviceType: form.serviceType,
      parcelType,
      description,
      weight: totalWeight > 0 ? totalWeight : undefined,
      declaredValue: form.estimatedValue ? Number(form.estimatedValue) : undefined,
      insuranceRequired: form.addInsurance,
      insuranceCoverageAmount:
        form.addInsurance && form.insuranceCoverageAmount
          ? Number(form.insuranceCoverageAmount)
          : undefined,
      pickupDate: form.pickupDate || undefined,
      specialInstructions: form.specialInstructions || undefined,
      recipientName: form.recipientName,
      recipientPhone: form.recipientPhone,
      recipientEmail: form.recipientEmail || undefined,
      recipientAddress: form.recipientAddress,
      recipientCity: form.recipientCity,
      recipientState: form.recipientState || undefined,
      recipientPostalCode: form.recipientPostalCode || undefined,
    })
  }

  // ── Success screen ────────────────────────────────────────────────────────
  if (submitted && createdShipment) {
    return (
      <div className="page-transition max-w-lg mx-auto text-center py-16">
        <div className="card">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle size={36} className="text-green-600" />
            </div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Pickup Booked!</h2>
          <p className="text-gray-500 text-sm mb-4">Your shipment has been created successfully.</p>
          <div className="bg-gray-50 rounded-xl px-6 py-4 mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Shipment #</span>
              <span className="font-mono font-bold text-primary-700">{createdShipment.shipmentNumber}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Destination</span>
              <span className="font-medium">
                {createdShipment.destinationCountryFlag} {createdShipment.destinationCountry}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Service</span>
              <span className="font-medium">{createdShipment.serviceType}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Est. Delivery</span>
              <span className="font-medium">{createdShipment.estimatedDelivery}</span>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <button onClick={resetForm} className="btn-primary text-sm">Book Another</button>
            <a href={`/track/${createdShipment.shipmentNumber}`} className="btn-secondary text-sm">
              Track Shipment
            </a>
          </div>
        </div>
      </div>
    )
  }

  // ── Main form ─────────────────────────────────────────────────────────────
  return (
    <div className="page-transition">
      <h1 className="text-2xl font-black text-gray-900 mb-1">Book Pickup</h1>
      <p className="text-gray-500 mb-6 text-sm">Schedule a pickup for your international shipment</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>

        {/* ── Section 1: Destination & Service ─────────────────────────────── */}
        <div className="card">
          <SectionHeading icon={Truck}>Destination &amp; Service</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel required>Destination Country</FieldLabel>
              <select
                {...register('destinationCountryId', { required: 'Select a destination country' })}
                className={`input-field ${errors.destinationCountryId ? 'border-red-400' : ''}`}
              >
                <option value="">Select country…</option>
                {(countries || []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.flagEmoji} {c.name}</option>
                ))}
              </select>
              <FieldError message={errors.destinationCountryId?.message} />
            </div>
            <div>
              <FieldLabel required>Service Type</FieldLabel>
              <div className="grid grid-cols-3 gap-2">
                {SERVICE_TYPES.map(s => (
                  <label
                    key={s.value}
                    className={`cursor-pointer border rounded-xl p-2.5 text-center transition-all ${
                      watch('serviceType') === s.value
                        ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-400'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <input type="radio" value={s.value} {...register('serviceType')} className="hidden" />
                    <div className="text-sm font-semibold text-gray-800">{s.label}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{s.desc}</div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Section 2: Parcel Details ─────────────────────────────────────── */}
        <div className="card">
          <SectionHeading icon={Package}>Parcel Details</SectionHeading>

          {/* Helper text */}
          <p className="flex items-start gap-1.5 text-xs text-gray-400 mb-5">
            <CheckCircle2 size={13} className="text-green-500 flex-shrink-0 mt-0.5" />
            Professional packing is included. Our team will inspect and pack your items during pickup.
          </p>

          {/* Category checklist */}
          <div className="mb-1">
            <p className="text-sm font-medium text-gray-700 mb-3">
              What are you sending?
              <span className="text-red-500 ml-0.5">*</span>
              <span className="text-xs font-normal text-gray-400 ml-2">Select all that apply</span>
            </p>

            <div className="rounded-xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
              {SHIPMENT_CATEGORIES.map((cat) => {
                const state = categoryState[cat.value]
                const isChecked = state.checked
                const isDoc = cat.value === 'documents'

                return (
                  <div
                    key={cat.value}
                    className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                      isChecked ? 'bg-primary-50/60' : 'bg-white hover:bg-gray-50'
                    }`}
                  >
                    {/* Checkbox + label */}
                    <label className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCategory(cat.value)}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 flex-shrink-0 cursor-pointer"
                      />
                      <span className="text-base leading-none">{cat.icon}</span>
                      <span
                        className={`text-sm truncate ${
                          isChecked ? 'text-gray-900 font-medium' : 'text-gray-600'
                        }`}
                      >
                        {cat.label}
                      </span>
                    </label>

                    {/* Weight input — only shown when checked; hidden for Documents */}
                    {!isDoc && (
                      <div className="flex-shrink-0 w-32">
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          value={state.weight}
                          onChange={e => setCategoryWeight(cat.value, e.target.value)}
                          disabled={!isChecked}
                          placeholder="kg"
                          aria-label={`Weight for ${cat.label}`}
                          className={`w-full px-3 py-2 text-sm rounded-lg border outline-none transition-all
                            ${isChecked
                              ? 'border-gray-300 bg-white text-gray-900 focus:border-primary-400 focus:ring-2 focus:ring-primary-400/20'
                              : 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                            }`}
                        />
                      </div>
                    )}

                    {/* Spacer for Documents row so layout stays aligned */}
                    {isDoc && <div className="flex-shrink-0 w-32" />}
                  </div>
                )
              })}
            </div>

            {categoriesError && (
              <FieldError message="Please select at least one category" />
            )}
          </div>

          {/* Total weight summary — shown only when at least one weighted category is checked */}
          {totalWeight > 0 && (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 px-4 py-3">
              <span className="text-sm text-gray-500">Total Approximate Weight</span>
              <span className="text-sm font-bold text-gray-900 tabular-nums">
                {totalWeight.toFixed(2)} kg
              </span>
            </div>
          )}

          {/* Estimated Total Value */}
          <div className="mt-5">
            <FieldLabel required>Estimated Total Value (₹)</FieldLabel>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="e.g. 5000"
              {...register('estimatedValue', {
                required: 'Estimated value is required for customs declaration',
                min: { value: 0.01, message: 'Must be greater than zero' },
              })}
              className={`input-field ${errors.estimatedValue ? 'border-red-400' : ''}`}
            />
            <p className="text-xs text-gray-400 mt-1">
              Used for customs declaration. Enter the approximate total value of all items.
            </p>
            <FieldError message={errors.estimatedValue?.message} />
          </div>

          {/* Insurance */}
          <div className="mt-5 space-y-3">
            <label className="flex items-center gap-3 cursor-pointer select-none group">
              <input
                type="checkbox"
                {...register('addInsurance')}
                className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
              />
              <span className="text-sm text-gray-700 group-hover:text-gray-900 flex items-center gap-1.5">
                <Shield size={14} className="text-primary-500" />
                <span className="font-medium">Add Insurance</span>
                <span className="text-gray-400 ml-1">— Protect against loss or damage</span>
              </span>
            </label>

            {addInsurance && (
              <div className="ml-7 animate-slide-down">
                <FieldLabel required>Insurance Coverage Amount (₹)</FieldLabel>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 10000"
                  {...register('insuranceCoverageAmount', {
                    required: 'Coverage amount is required when insurance is selected',
                    min: { value: 0.01, message: 'Must be greater than zero' },
                  })}
                  className={`input-field max-w-xs ${errors.insuranceCoverageAmount ? 'border-red-400' : ''}`}
                />
                <FieldError message={errors.insuranceCoverageAmount?.message} />
              </div>
            )}
          </div>

          {/* Special Instructions */}
          <div className="mt-5">
            <FieldLabel>Special Instructions</FieldLabel>
            <textarea
              rows={3}
              placeholder="e.g. Handle with care. Keep upright. Do not expose to sunlight."
              {...register('specialInstructions')}
              className="input-field resize-none leading-relaxed"
            />
          </div>
        </div>

        {/* ── Section 3: Pickup Date ────────────────────────────────────────── */}
        <div className="card">
          <SectionHeading icon={Calendar}>Pickup Date</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel>Preferred Pickup Date</FieldLabel>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                {...register('pickupDate')}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* ── Section 4: Recipient Details ─────────────────────────────────── */}
        <div className="card">
          <SectionHeading icon={MapPin}>Recipient Details</SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel required>Full Name</FieldLabel>
              <input
                type="text"
                placeholder="Recipient's full name"
                {...register('recipientName', { required: 'Recipient name is required' })}
                className={`input-field ${errors.recipientName ? 'border-red-400' : ''}`}
              />
              <FieldError message={errors.recipientName?.message} />
            </div>
            <div>
              <FieldLabel required>Phone</FieldLabel>
              <input
                type="tel"
                placeholder="+1 555 000 0000"
                {...register('recipientPhone', { required: 'Phone is required' })}
                className={`input-field ${errors.recipientPhone ? 'border-red-400' : ''}`}
              />
              <FieldError message={errors.recipientPhone?.message} />
            </div>
            <div>
              <FieldLabel>Email</FieldLabel>
              <input
                type="email"
                placeholder="recipient@email.com"
                {...register('recipientEmail')}
                className="input-field"
              />
            </div>
            <div>
              <FieldLabel required>City</FieldLabel>
              <input
                type="text"
                placeholder="City"
                {...register('recipientCity', { required: 'City is required' })}
                className={`input-field ${errors.recipientCity ? 'border-red-400' : ''}`}
              />
              <FieldError message={errors.recipientCity?.message} />
            </div>
            <div className="md:col-span-2">
              <FieldLabel required>Street Address</FieldLabel>
              <input
                type="text"
                placeholder="Street address, house no."
                {...register('recipientAddress', { required: 'Address is required' })}
                className={`input-field ${errors.recipientAddress ? 'border-red-400' : ''}`}
              />
              <FieldError message={errors.recipientAddress?.message} />
            </div>
            <div>
              <FieldLabel>State / Province</FieldLabel>
              <input
                type="text"
                placeholder="State"
                {...register('recipientState')}
                className="input-field"
              />
            </div>
            <div>
              <FieldLabel>Postal Code</FieldLabel>
              <input
                type="text"
                placeholder="ZIP / Postal"
                {...register('recipientPostalCode')}
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* ── Submit ────────────────────────────────────────────────────────── */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="btn-primary px-10 py-3 text-base"
          >
            {mutation.isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <Truck size={18} />
                Book Pickup
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
