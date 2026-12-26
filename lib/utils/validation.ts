import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone must be at least 10 digits"),
  address: z.string().optional().nullable().or(z.literal("")),
  city: z.string().optional().nullable().default("Abu Dhabi"),
  postal_code: z.string().optional().nullable().or(z.literal("")),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const vehicleSchema = z.object({
  customer_id: z.string().uuid("Invalid customer ID"),
  make: z.string().min(2, "Make required"),
  model: z.string().min(2, "Model required"),
  year: z.coerce.number().min(1900).max(2100),
  vin: z.string().length(17, "VIN must be 17 characters"),
  license_plate: z.string().min(3, "License plate must be at least 3 characters"),
  color: z.string().optional().nullable().or(z.literal("")),
  engine_type: z.enum(["Petrol", "Diesel", "Hybrid"]).optional().nullable().default("Petrol"),
  mileage_at_registration: z.coerce.number().optional().nullable().default(0),
  current_mileage: z.coerce.number().optional().nullable().default(0),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const appointmentSchema = z.object({
  customer_id: z.string().uuid("Invalid customer"),
  vehicle_id: z.string().uuid("Invalid vehicle"),
  scheduled_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid date",
  }),
  estimated_duration_minutes: z.coerce.number().min(15).default(60),
  services: z.array(z.string().uuid()).min(1, "At least one service required"),
  technician_assigned: z.string().optional().nullable().or(z.literal("")),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const inventorySchema = z.object({
  name: z.string().min(2, "Name required"),
  sku: z.string().min(3, "SKU required"),
  category: z.string().optional().nullable().or(z.literal("")),
  quantity_in_stock: z.coerce.number().min(0),
  reorder_level: z.coerce.number().min(0).default(5),
  unit_price: z.coerce.number().min(0),
  cost_price: z.coerce.number().min(0).default(0),
  supplier: z.string().optional().nullable().or(z.literal("")),
  supplier_contact: z.string().optional().nullable().or(z.literal("")),
});

// ---- Bookkeeping layer ----

export const expenseSchema = z.object({
  expense_date: z.string().refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
  vendor: z.string().optional().nullable().or(z.literal("")),
  category: z.enum([
    "rent", "salaries", "cogs_parts", "tools", "marketing",
    "utilities", "subscriptions", "bank_fees", "other",
  ]),
  amount: z.coerce.number().min(0, "Amount required"),
  vat_amount: z.coerce.number().min(0).default(0),
  payment_method: z.enum(["cash", "card", "bank_transfer", "pending"]).default("cash"),
  notes: z.string().optional().nullable().or(z.literal("")),
  receipt_url: z.string().optional().nullable().or(z.literal("")),
});

export const vendorSchema = z.object({
  name: z.string().min(2, "Name required"),
  contact_person: z.string().optional().nullable().or(z.literal("")),
  phone: z.string().optional().nullable().or(z.literal("")),
  email: z.string().email("Invalid email").optional().nullable().or(z.literal("")),
  category: z.string().optional().nullable().or(z.literal("")),
  payment_terms: z.string().optional().nullable().or(z.literal("")),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const billSchema = z.object({
  vendor_id: z.string().uuid("Select a vendor").optional().nullable().or(z.literal("")),
  bill_number: z.string().optional().nullable().or(z.literal("")),
  bill_date: z.string().refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
  due_date: z.string().optional().nullable().or(z.literal("")),
  category: z.string().optional().nullable().or(z.literal("")),
  amount: z.coerce.number().min(0, "Amount required"),
  vat_amount: z.coerce.number().min(0).default(0),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const paymentSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount required"),
  payment_date: z.string().refine((v) => !isNaN(Date.parse(v)), { message: "Invalid date" }),
  method: z.enum(["cash", "card", "bank_transfer"]).default("cash"),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const quotationSchema = z.object({
  quotation_number: z.string(),
  issue_date: z.string(),
  valid_until: z.string().optional().nullable(),
  car_make: z.string().min(1, "Car make required"),
  car_model: z.string().min(1, "Car model required"),
  car_year: z.coerce.number().min(1900).max(2100),
  license_plate: z.string().min(2, "License plate required"),
  customer_name: z.string().optional().nullable().or(z.literal("")),
  customer_phone: z.string().optional().nullable().or(z.literal("")),
  items: z.array(z.object({
    description: z.string().min(1, "Description required"),
    quantity: z.coerce.number().min(1),
    unit_price: z.coerce.number().min(0),
    item_type: z.enum(["service", "part", "labor"]),
  })).min(1, "At least one item required"),
  tax_rate: z.coerce.number().default(5),
  discount: z.coerce.number().min(0).default(0),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const diagnosticReportSchema = z.object({
  report_number: z.string(),
  customer_id: z.string().uuid("Invalid customer").optional().nullable().or(z.literal("")),
  vehicle_id: z.string().uuid("Invalid vehicle").optional().nullable().or(z.literal("")),
  lead_engineer: z.string().optional().nullable().or(z.literal("")),
  platform: z.string().optional().nullable().or(z.literal("")),
  status: z.enum(["draft", "confirmed", "verified"]).default("draft"),
  reported_symptom: z.string().optional().nullable().or(z.literal("")),
  occurs_when: z.string().optional().nullable().or(z.literal("")),
  prior_workshops: z.string().optional().nullable().or(z.literal("")),
  brief: z.string().optional().nullable().or(z.literal("")),
  fault_codes: z.array(z.object({
    code: z.string().optional().or(z.literal("")),
    description: z.string().optional().or(z.literal("")),
  })).default([]),
  measurements: z.array(z.object({
    parameter: z.string().optional().or(z.literal("")),
    measured: z.string().optional().or(z.literal("")),
    spec: z.string().optional().or(z.literal("")),
    read: z.string().optional().or(z.literal("")),
  })).default([]),
  root_cause: z.string().optional().nullable().or(z.literal("")),
  required_parts: z.array(z.object({
    name: z.string().optional().or(z.literal("")),
    part_number: z.string().optional().or(z.literal("")),
    price: z.coerce.number().min(0).default(0),
  })).default([]),
  labour_hours: z.coerce.number().min(0).default(0),
  labour_cost: z.coerce.number().min(0).default(0),
  advisory_notes: z.string().optional().nullable().or(z.literal("")),
  before_fuel_trim: z.string().optional().nullable().or(z.literal("")),
  after_fuel_trim: z.string().optional().nullable().or(z.literal("")),
  verification_status: z.string().optional().nullable().or(z.literal("")),
  diagnostic_fee: z.coerce.number().min(0).default(0),
  notes: z.string().optional().nullable().or(z.literal("")),
});

export const invoiceSchema = z.object({
  appointment_id: z.string().uuid().optional().nullable(),
  customer_id: z.string().uuid("Invalid customer"),
  invoice_number: z.string(),
  issue_date: z.string(),
  due_date: z.string().optional().nullable(),
  car_make: z.string().optional().nullable().or(z.literal("")),
  car_model: z.string().optional().nullable().or(z.literal("")),
  car_year: z.coerce.number().min(1900).max(2100).optional().nullable(),
  license_plate: z.string().optional().nullable().or(z.literal("")),
  items: z.array(z.object({
    description: z.string().min(1, "Description required"),
    quantity: z.coerce.number().min(1),
    unit_price: z.coerce.number().min(0),
    cost_price: z.coerce.number().min(0).default(0),
    item_type: z.enum(["service", "part", "labor"]),
  })).min(1, "At least one item required"),
  tax_rate: z.coerce.number().default(5),
  discount: z.coerce.number().min(0).default(0),
  notes: z.string().optional().nullable().or(z.literal("")),
  payment_method: z.enum(["cash", "card", "bank_transfer", "pending"]).default("pending"),
});

// Only status and notes are editable; everything else is what the visitor submitted.
export const inquiryUpdateSchema = z
  .object({
    status: z.enum(["new", "contacted", "booked", "closed"]).optional(),
    notes: z.string().max(5000, "Notes must be 5000 characters or fewer").nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
    message: "Nothing to update",
  });
