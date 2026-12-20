# BizSuite BD — Modules

15 softwares, each with its own dashboard, modules, ledger, reports and settings. Data is separated per software key.

## 1. Construction & Contracting — কনস্ট্রাকশন ও ঠিকাদারি (`construction`)

Projects, BOQ estimates, materials, labour, site expenses, client bills & payments.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Projects | প্রজেক্ট | neutral | Project Name, Client, Phone, Site / Location, Date, Date, Budget (৳), Progress %, Status, Note |
| BOQ / Estimates | বিওকিউ / এস্টিমেট | neutral | Date, Project, Work Item, Unit, Quantity, Rate (৳), Total (৳), Status, Note |
| Materials | মালামাল | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Labour & Contractors | শ্রমিক ও ঠিকাদার | expense | Date, Name / Contractor, Phone, Type, Workers, Daily Rate (৳), Days, Amount (৳), Advance (৳), Status, Note |
| Site Expenses | সাইট খরচ | expense | Date, Expense Title, Category, Amount (৳), Payment Method, Status, Note |
| Client Bills | ক্লায়েন্ট বিল | income | Date, Client, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Payments | পেমেন্ট | income | Date, Received From, Project, Amount (৳), Payment Method, Status, Note |

## 2. Retail Shop & POS — দোকান ও পিওএস (`retail_pos`)

Fast POS billing, products & stock, purchases, customers, suppliers, dues & expenses.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Products | পণ্য | neutral | Product Name, SKU / Barcode, Category, Unit, Cost Price (৳), Sale Price (৳), Stock Qty, Low-stock Level, Status, Note |
| POS Sales | বিক্রয় | income | Date, Customer, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Purchases | ক্রয় | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Customers | ক্রেতা | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note |
| Suppliers | সরবরাহকারী | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note |
| Expenses | খরচ | expense | Date, Expense Title, Category, Amount (৳), Payment Method, Status, Note |

## 3. Wholesale & Distribution — পাইকারি ও ডিস্ট্রিবিউশন (`wholesale`)

Dealers with price tiers & credit limits, bulk orders, challans, stock and due collection.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Dealers | ডিলার | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note, Price Tier, Credit Limit (৳), Area / Route |
| Orders | অর্ডার | income | Date, Dealer, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Delivery Challans | ডেলিভারি চালান | neutral | Date, Challan No, Dealer, Items, Value (৳), Vehicle, Driver, Status, Note |
| Products / Stock | পণ্য / স্টক | neutral | Product Name, SKU / Barcode, Category, Unit, Cost Price (৳), Sale Price (৳), Stock Qty, Low-stock Level, Status, Note |
| Purchases | ক্রয় | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Due Collections | বকেয়া আদায় | income | Date, Dealer, Collected (৳), Payment Method, Collected By, Status, Note |

## 4. Pharmacy Management — ফার্মেসি ম্যানেজমেন্ট (`pharmacy`)

Medicines with generic/company/batch/expiry, sales, purchases and expiry alerts.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Medicines | ওষুধ | neutral | Medicine Name, Generic Name, Company, Strength, Unit (strip/pcs), Batch No, Date, Cost Price (৳), Sale Price (৳), Stock Qty, Low-stock Level, Status, Note |
| Sales | বিক্রয় | income | Date, Customer / Patient, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Purchases | ক্রয় | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Suppliers | সরবরাহকারী | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note |
| Expenses | খরচ | expense | Date, Expense Title, Category, Amount (৳), Payment Method, Status, Note |

## 5. Farm & Murgi Suite (Poultry, Fish, Dairy, Crop) — ফার্ম ও মুরগি ম্যানেজমেন্ট (`farm`)

Poultry batches, fish ponds, dairy & milk, crop plots, feed stock and farm accounts.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Poultry Batches | মুরগির ব্যাচ | neutral | Batch Name, Date, Type, Birds Placed, Mortality, Feed Used (kg), Eggs Collected, Avg Weight (kg), Total Cost (৳), Sale Amount (৳), Status, Note |
| Fish Ponds | মাছের পুকুর | neutral | Pond Name, Species, Fingerlings, Feed Used (kg), Total Cost (৳), Sale Amount (৳), Status, Note |
| Dairy Animals & Milk | গরু ও দুধ | income | Date, Animal / Tag, Type, Milk (litre), Milk Sale (৳), Feed Cost (৳), Status, Note |
| Crop Plots | ফসলের জমি | neutral | Plot Name, Crop, Area (decimal/acre), Date, Date, Total Cost (৳), Sale Amount (৳), Status, Note |
| Feed Stock | খাবার স্টক | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Farm Expenses | ফার্ম খরচ | expense | Date, Expense Title, Category, Amount (৳), Payment Method, Status, Note |
| Farm Sales | ফার্ম বিক্রয় | income | Date, Buyer, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |

## 6. School, Coaching & Madrasa — স্কুল, কোচিং ও মাদ্রাসা (`school`)

Students, classes, teachers, attendance, fees, exams & results, notices and payroll.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Students | শিক্ষার্থী | neutral | Student Name, Roll / ID, Class, Section, Guardian, Phone, Date, Status, Note |
| Classes / Sections | শ্রেণি / শাখা | neutral | Class Name, Section, Class Teacher, Capacity, Monthly Fee (৳), Status, Note |
| Teachers | শিক্ষক | neutral | Teacher Name, Phone, Subject, Qualification, Monthly Salary (৳), Status, Note |
| Attendance | হাজিরা | neutral | Date, Class, Present, Absent, On Leave, Note |
| Fees | ফি | income | Date, Student, Class, Fee Type, Month, Fee Amount (৳), Waiver/Discount (৳), Fine/Extra (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Exams & Results | পরীক্ষা ও ফলাফল | neutral | Date, Exam Name, Class, Student, Subject, Marks Obtained, Full Marks, Grade, Status, Note |
| Notices | নোটিশ | neutral | Date, Notice Title, Details, Audience, Status, Note |
| Payroll | বেতন | expense | Date, Staff Name, Month, Salary Paid (৳), Advance (৳), Payment Method, Status, Note |

## 7. Manufacturing & Garments — ম্যানুফ্যাকচারিং ও গার্মেন্টস (`manufacturing`)

Buyer & production orders, raw materials, finished goods, workers, wages and shipments.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Buyer Orders | বায়ার অর্ডার | income | Date, Buyer, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Production Orders | প্রোডাকশন অর্ডার | neutral | Date, Order / Style No, Item, Order Qty, Completed Qty, Date, Status, Note |
| Raw Materials | কাঁচামাল | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Finished Goods | তৈরি পণ্য | neutral | Product Name, SKU / Barcode, Category, Unit, Cost Price (৳), Sale Price (৳), Stock Qty, Low-stock Level, Status, Note |
| Workers & Wages | শ্রমিক ও মজুরি | expense | Date, Worker Name, Phone, Section, Wage/Salary (৳), Advance (৳), Payment Method, Status, Note |
| Shipments | শিপমেন্ট | neutral | Date, Shipment No, Buyer, Destination, Cartons, Value (৳), Status, Note |

## 8. Restaurant & Food — রেস্টুরেন্ট ও ফুড (`restaurant`)

Menu, tables, dine-in/takeaway/delivery orders with kitchen status, ingredients & expenses.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Menu Items | মেনু | neutral | Item Name, Category, Cost (৳), Price (৳), Status, Note |
| Tables | টেবিল | neutral | Table Name/No, Seats, Status, Note |
| Orders | অর্ডার | income | Date, Customer, Phone, Order Type, Table, Items, Subtotal (৳), Discount (৳), VAT (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Ingredients | উপকরণ | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Daily Expenses | দৈনিক খরচ | expense | Date, Expense Title, Category, Amount (৳), Payment Method, Status, Note |

## 9. Rental & Real Estate — ভাড়া ও রিয়েল এস্টেট (`rental`)

Properties, units, tenants, leases, monthly rent collection, dues and maintenance.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Properties | সম্পত্তি | neutral | Property Name, Address, Type, Owner, Status, Note |
| Units | ইউনিট | neutral | Unit / Flat No, Property, Floor, Monthly Rent (৳), Advance (৳), Status, Note |
| Tenants | ভাড়াটিয়া | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note, NID (optional), Unit |
| Leases | চুক্তি | neutral | Tenant, Unit, Date, Date, Monthly Rent (৳), Advance (৳), Status, Note |
| Rent Collection | ভাড়া আদায় | income | Date, Tenant, Unit, Month, Rent (৳), Discount (৳), Utility/Extra (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Maintenance | রক্ষণাবেক্ষণ | expense | Date, Issue / Work, Unit, Cost (৳), Status, Note |

## 10. Clinic & Diagnostic Lab — ক্লিনিক ও ডায়াগনস্টিক ল্যাব (`clinic`)

Patients, appointments, doctors, diagnostic tests, lab reports and billing.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Patients | রোগী | neutral | Patient Name, Phone, Age, Gender, Address, Status, Note |
| Appointments | অ্যাপয়েন্টমেন্ট | neutral | Date, Patient, Doctor, Time, Visit Fee (৳), Status, Note |
| Doctors | ডাক্তার | neutral | Doctor Name, Specialty, Phone, Schedule, Visit Fee (৳), Status, Note |
| Diagnostic Tests | ডায়াগনস্টিক টেস্ট | neutral | Test Name, Test Code, Category, Price (৳), Delivery Time, Status, Note |
| Lab Reports | ল্যাব রিপোর্ট | neutral | Date, Patient, Test, Result Summary, Date, Status, Note |
| Billing | বিলিং | income | Date, Patient, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |

## 11. Transport & Logistics — পরিবহন ও লজিস্টিকস (`transport`)

Vehicles, drivers, trips, consignments, fuel & maintenance, client invoices and dues.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Vehicles | যানবাহন | neutral | Vehicle Name, Registration No, Type, Date, Date, Status, Note |
| Drivers | চালক | neutral | Driver Name, Phone, Licence No, Monthly Salary (৳), Status, Note |
| Trips / Bookings | ট্রিপ / বুকিং | income | Date, Client, Phone, Vehicle, Driver, From, To, Fare (৳), Advance (৳), Status, Note |
| Consignments | কনসাইনমেন্ট | neutral | Date, Tracking No, Sender, Receiver, Phone, Destination, Charge (৳), Status, Note |
| Fuel & Maintenance | জ্বালানি ও রক্ষণাবেক্ষণ | expense | Date, Vehicle, Category, Fuel (litre), Amount (৳), Status, Note |
| Client Invoices | ক্লায়েন্ট ইনভয়েস | income | Date, Client, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |

## 12. Service, Repair & Salon — সার্ভিস, রিপেয়ার ও সেলুন (`service`)

Service catalog, appointments, repair job cards, parts, billing and staff commission.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Services & Prices | সার্ভিস ও মূল্য | neutral | Service Name, Category, Price (৳), Duration, Status, Note |
| Appointments | অ্যাপয়েন্টমেন্ট | neutral | Date, Customer, Phone, Service, Staff, Time, Status, Note |
| Repair Job Cards | রিপেয়ার জব কার্ড | neutral | Date, Job No, Customer, Phone, Device / Item, Problem, Estimate (৳), Advance (৳), Date, Status, Note |
| Parts Used | পার্টস | expense | Date, Supplier, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Billing | বিলিং | income | Date, Customer, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |
| Staff Commission | স্টাফ কমিশন | expense | Date, Staff Name, Sales Amount (৳), Commission %, Commission (৳), Status, Note |

## 13. NGO & Microfinance — এনজিও ও ক্ষুদ্রঋণ (`ngo`)

Members, groups, savings, loans with installments, collections, overdue and field officers.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Members | সদস্য | neutral | Member Name, Phone, Group, Village/Area, Date, Status, Note |
| Groups | গ্রুপ | neutral | Group Name, Area, Field Officer, Meeting Day, Members, Status, Note |
| Savings | সঞ্চয় | income | Date, Member, Type, Amount (৳), Balance After (৳), Payment Method, Status, Note |
| Loans | ঋণ | neutral | Date, Member, Group, Purpose, Loan Amount (৳), Installments, Installment Amount (৳), Paid Installments, Outstanding (৳), Date, Status, Note |
| Collections | আদায় | income | Date, Member, Type, Collected (৳), Collected By, Payment Method, Status, Note |
| Field Officers | মাঠ কর্মী | neutral | Officer Name, Phone, Area, Monthly Salary (৳), Status, Note |

## 14. Hotel & Guest House — হোটেল ও গেস্ট হাউস (`hotel`)

Rooms, bookings, check-in/out, housekeeping, guests and billing.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Rooms | রুম | neutral | Room No/Name, Type, Capacity, Nightly Rate (৳), Status, Note |
| Bookings | বুকিং | neutral | Guest Name, Phone, Room, Date, Date, Nights, Guests, Nightly Rate (৳), Total (৳), Advance (৳), Status, Note |
| Check-in / Check-out | চেক-ইন / চেক-আউট | neutral | Date, Guest, Room, Type, Time, ID Proof (type/no), Note |
| Housekeeping | হাউসকিপিং | neutral | Date, Room, Staff, Status, Note |
| Guests | অতিথি | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note, ID Proof (type/no) |
| Billing | বিলিং | income | Date, Guest, Items, Subtotal (৳), Discount (৳), VAT/Tax (৳), Total (৳), Paid (৳), Due (৳), Payment Method, Status, Note |

## 15. E-commerce & Online Orders — ই-কমার্স ও অনলাইন অর্ডার (`ecommerce`)

Products, online order pipeline, customers, courier/delivery, COD payments and returns.

| Module | বাংলা | Type | Fields |
|---|---|---|---|
| Products | পণ্য | neutral | Product Name, SKU / Barcode, Category, Unit, Cost Price (৳), Sale Price (৳), Stock Qty, Low-stock Level, Status, Note |
| Online Orders | অনলাইন অর্ডার | income | Date, Order No, Customer, Phone, Delivery Address, Items, Subtotal (৳), Discount (৳), Delivery Charge (৳), Total (৳), Paid (৳), Due / COD (৳), Payment Method, Courier, Status, Note |
| Customers | ক্রেতা | neutral | Name, Phone, Address, Email, Opening Due (৳), Status, Note |
| Courier / Delivery | কুরিয়ার / ডেলিভারি | expense | Date, Order No, Courier Company, Tracking No, Courier Charge (৳), Status, Note |
| Returns | রিটার্ন | expense | Date, Order No, Customer, Reason, Refund (৳), Status, Note |

## Shared in every software

- Dashboard: computed income, expense, net, due, record counts, alerts (low stock / expiry / overdue / due), recent records
- Full CRUD per module with validation, search, status filter, sorting, detail view, confirm-before-delete
- Income/Expense ledger, date-range reports with CSV export and print view
- Settings: business name, phone, address, currency; JSON export per software; full backup/restore from top bar
- Retail POS additionally has a cart billing screen that reduces stock and blocks overselling
