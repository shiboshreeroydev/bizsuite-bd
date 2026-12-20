/* BizSuite BD — App Registry & module schemas.
   Exact keys / English / Bangla names as specified by Shiboshree Roy.
   UMD: works in browser (window.BizRegistry) and Node (module.exports) for tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BizRegistry = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const f = (k, label, type, o) => Object.assign({ k, label, type: type || 'text' }, o || {});
  const req = { req: true };
  const D = (k) => f(k || 'date', 'Date', 'date');
  const M = (k, label, o) => f(k, label, 'money', o);
  const N = (k, label, o) => f(k, label, 'number', o);
  const S = (k, label, options, o) => f(k, label, 'select', Object.assign({ options }, o || {}));
  const ST = (options) => f('status', 'Status', 'status', { options });
  const PH = () => f('phone', 'Phone', 'phone');
  const NOTE = () => f('note', 'Note', 'textarea');
  const PAY = () => S('method', 'Payment Method', ['Cash', 'Card', 'bKash', 'Nagad', 'Rocket', 'Bank', 'Due/Credit']);
  // entity: id,label,bn,kind(income|expense|neutral),amountField,fields,extra{due,date,title}
  const e = (id, label, bn, kind, amount, fields, extra) =>
    Object.assign({ id, label, bn, kind, amount: amount || null, fields }, extra || {});
  const saleFields = (partyLabel) => [
    D(), f('party', partyLabel || 'Customer', 'text', req), f('items', 'Items', 'textarea'),
    M('subtotal', 'Subtotal (৳)'), M('discount', 'Discount (৳)'), M('vat', 'VAT/Tax (৳)'),
    M('total', 'Total (৳)', { computed: true }), M('paid', 'Paid (৳)'),
    M('due', 'Due (৳)', { computed: true }), PAY(),
    ST(['Completed', 'Partial', 'Due', 'Returned', 'Cancelled']), NOTE()];
  const purchaseFields = () => [
    D(), f('party', 'Supplier', 'text', req), f('items', 'Items', 'textarea'),
    M('subtotal', 'Subtotal (৳)'), M('discount', 'Discount (৳)'), M('vat', 'VAT/Tax (৳)'),
    M('total', 'Total (৳)', { computed: true }), M('paid', 'Paid (৳)'),
    M('due', 'Due (৳)', { computed: true }), PAY(),
    ST(['Received', 'Partial', 'Due', 'Returned', 'Cancelled']), NOTE()];
  const expenseFields = (cats) => [
    D(), f('title', 'Expense Title', 'text', req),
    S('category', 'Category', cats || ['General', 'Transport', 'Utility', 'Rent', 'Salary', 'Other']),
    M('amount', 'Amount (৳)', req), PAY(), ST(['Paid', 'Pending']), NOTE()];
  const partyFields = (extra) => [
    f('name', 'Name', 'text', req), PH(), f('address', 'Address'), f('email', 'Email'),
    M('openingDue', 'Opening Due (৳)'), ST(['Active', 'Inactive']), NOTE()].concat(extra || []);
  const productFields = (extra) => [
    f('name', 'Product Name', 'text', req), f('sku', 'SKU / Barcode'),
    f('category', 'Category'), f('unit', 'Unit'),
    M('cost', 'Cost Price (৳)'), M('price', 'Sale Price (৳)'),
    N('stock', 'Stock Qty'), N('lowStock', 'Low-stock Level'),
    ST(['Active', 'Inactive']), NOTE()].concat(extra || []);

  const REGISTRY = [
    { key: 'construction', en: 'Construction & Contracting', bn: 'কনস্ট্রাকশন ও ঠিকাদারি', icon: '🏗️',
      desc: 'Projects, BOQ estimates, materials, labour, site expenses, client bills & payments.',
      entities: [
        e('projects', 'Projects', 'প্রজেক্ট', 'neutral', 'budget', [
          f('name', 'Project Name', 'text', req), f('client', 'Client', 'text', req), PH(),
          f('site', 'Site / Location'), D('startDate'), D('endDate'),
          M('budget', 'Budget (৳)'), N('progress', 'Progress %'),
          ST(['Planned', 'Running', 'On Hold', 'Completed', 'Cancelled']), NOTE()], { title: 'name' }),
        e('boq', 'BOQ / Estimates', 'বিওকিউ / এস্টিমেট', 'neutral', 'total', [
          D(), f('project', 'Project', 'text', req), f('item', 'Work Item', 'text', req),
          f('unit', 'Unit'), N('qty', 'Quantity'), M('rate', 'Rate (৳)'),
          M('total', 'Total (৳)', { computed: true, from: ['qty', 'rate'] }),
          ST(['Draft', 'Approved', 'Revised']), NOTE()], { title: 'item' }),
        e('materials', 'Materials', 'মালামাল', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('labour', 'Labour & Contractors', 'শ্রমিক ও ঠিকাদার', 'expense', 'amount', [
          D(), f('name', 'Name / Contractor', 'text', req), PH(),
          S('type', 'Type', ['Daily Labour', 'Mason', 'Electrician', 'Plumber', 'Contractor', 'Supervisor', 'Other']),
          N('workers', 'Workers'), M('rate', 'Daily Rate (৳)'), N('days', 'Days'),
          M('amount', 'Amount (৳)', { computed: true, from: ['workers', 'rate', 'days'] }),
          M('advance', 'Advance (৳)'), ST(['Present', 'Absent', 'Paid', 'Due']), NOTE()], { title: 'name' }),
        e('siteExpenses', 'Site Expenses', 'সাইট খরচ', 'expense', 'amount',
          expenseFields(['Materials', 'Labour', 'Transport', 'Equipment', 'Food', 'Utility', 'Other'])),
        e('clientBills', 'Client Bills', 'ক্লায়েন্ট বিল', 'income', 'total', saleFields('Client'), { due: 'due' }),
        e('payments', 'Payments', 'পেমেন্ট', 'income', 'amount', [
          D(), f('party', 'Received From', 'text', req), f('project', 'Project'),
          M('amount', 'Amount (৳)', req), PAY(), ST(['Received', 'Pending']), NOTE()]),
      ] },
    { key: 'retail_pos', en: 'Retail Shop & POS', bn: 'দোকান ও পিওএস', icon: '🛒',
      desc: 'Fast POS billing, products & stock, purchases, customers, suppliers, dues & expenses.',
      entities: [
        e('products', 'Products', 'পণ্য', 'neutral', 'price', productFields(), { title: 'name' }),
        e('sales', 'POS Sales', 'বিক্রয়', 'income', 'total', saleFields('Customer'), { due: 'due' }),
        e('purchases', 'Purchases', 'ক্রয়', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('customers', 'Customers', 'ক্রেতা', 'neutral', 'openingDue', partyFields(), { title: 'name', due: 'openingDue' }),
        e('suppliers', 'Suppliers', 'সরবরাহকারী', 'neutral', 'openingDue', partyFields(), { title: 'name', due: 'openingDue' }),
        e('expenses', 'Expenses', 'খরচ', 'expense', 'amount', expenseFields()),
      ] },
    { key: 'wholesale', en: 'Wholesale & Distribution', bn: 'পাইকারি ও ডিস্ট্রিবিউশন', icon: '📦',
      desc: 'Dealers with price tiers & credit limits, bulk orders, challans, stock and due collection.',
      entities: [
        e('dealers', 'Dealers', 'ডিলার', 'neutral', 'openingDue', partyFields([
          S('tier', 'Price Tier', ['Dealer', 'Sub-Dealer', 'Retailer', 'Corporate']),
          M('creditLimit', 'Credit Limit (৳)'), f('area', 'Area / Route')]), { title: 'name', due: 'openingDue' }),
        e('orders', 'Orders', 'অর্ডার', 'income', 'total', saleFields('Dealer'), { due: 'due' }),
        e('challans', 'Delivery Challans', 'ডেলিভারি চালান', 'neutral', 'total', [
          D(), f('challanNo', 'Challan No', 'text', req), f('party', 'Dealer', 'text', req),
          f('items', 'Items', 'textarea'), M('total', 'Value (৳)'),
          f('vehicle', 'Vehicle'), f('driver', 'Driver'),
          ST(['Pending', 'Dispatched', 'Delivered', 'Returned']), NOTE()]),
        e('products', 'Products / Stock', 'পণ্য / স্টক', 'neutral', 'price', productFields(), { title: 'name' }),
        e('purchases', 'Purchases', 'ক্রয়', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('collections', 'Due Collections', 'বকেয়া আদায়', 'income', 'amount', [
          D(), f('party', 'Dealer', 'text', req), M('amount', 'Collected (৳)', req),
          PAY(), f('collector', 'Collected By'), ST(['Collected', 'Pending']), NOTE()]),
      ] },
    { key: 'pharmacy', en: 'Pharmacy Management', bn: 'ফার্মেসি ম্যানেজমেন্ট', icon: '💊',
      desc: 'Medicines with generic/company/batch/expiry, sales, purchases and expiry alerts.',
      entities: [
        e('medicines', 'Medicines', 'ওষুধ', 'neutral', 'price', [
          f('name', 'Medicine Name', 'text', req), f('generic', 'Generic Name'),
          f('company', 'Company'), f('strength', 'Strength'), f('unit', 'Unit (strip/pcs)'),
          f('batch', 'Batch No'), D('expiry'),
          M('cost', 'Cost Price (৳)'), M('price', 'Sale Price (৳)'),
          N('stock', 'Stock Qty'), N('lowStock', 'Low-stock Level'),
          ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('sales', 'Sales', 'বিক্রয়', 'income', 'total', saleFields('Customer / Patient'), { due: 'due' }),
        e('purchases', 'Purchases', 'ক্রয়', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('suppliers', 'Suppliers', 'সরবরাহকারী', 'neutral', 'openingDue', partyFields(), { title: 'name', due: 'openingDue' }),
        e('expenses', 'Expenses', 'খরচ', 'expense', 'amount', expenseFields()),
      ] },
    { key: 'farm', en: 'Farm & Murgi Suite (Poultry, Fish, Dairy, Crop)', bn: 'ফার্ম ও মুরগি ম্যানেজমেন্ট', icon: '🐔',
      desc: 'Poultry batches, fish ponds, dairy & milk, crop plots, feed stock and farm accounts.',
      entities: [
        e('poultry', 'Poultry Batches', 'মুরগির ব্যাচ', 'neutral', 'saleAmount', [
          f('batch', 'Batch Name', 'text', req), D('startDate'),
          S('type', 'Type', ['Broiler', 'Layer', 'Sonali', 'Duck', 'Other']),
          N('birds', 'Birds Placed'), N('mortality', 'Mortality'), N('feedKg', 'Feed Used (kg)'),
          N('eggs', 'Eggs Collected'), N('avgWeight', 'Avg Weight (kg)'),
          M('cost', 'Total Cost (৳)'), M('saleAmount', 'Sale Amount (৳)'),
          ST(['Running', 'Sold', 'Closed']), NOTE()], { title: 'batch' }),
        e('fish', 'Fish Ponds', 'মাছের পুকুর', 'neutral', 'saleAmount', [
          f('pond', 'Pond Name', 'text', req), f('species', 'Species'),
          N('fingerlings', 'Fingerlings'), N('feedKg', 'Feed Used (kg)'),
          M('cost', 'Total Cost (৳)'), M('saleAmount', 'Sale Amount (৳)'),
          ST(['Running', 'Harvested', 'Closed']), NOTE()], { title: 'pond' }),
        e('dairy', 'Dairy Animals & Milk', 'গরু ও দুধ', 'income', 'milkSale', [
          D(), f('animal', 'Animal / Tag', 'text', req),
          S('type', 'Type', ['Cow', 'Buffalo', 'Goat', 'Other']),
          N('milkLitre', 'Milk (litre)'), M('milkSale', 'Milk Sale (৳)'),
          M('feedCost', 'Feed Cost (৳)'), ST(['Milking', 'Dry', 'Pregnant', 'Sold']), NOTE()], { title: 'animal' }),
        e('crops', 'Crop Plots', 'ফসলের জমি', 'neutral', 'saleAmount', [
          f('plot', 'Plot Name', 'text', req), f('crop', 'Crop', 'text', req),
          f('area', 'Area (decimal/acre)'), D('plantDate'), D('harvestDate'),
          M('cost', 'Total Cost (৳)'), M('saleAmount', 'Sale Amount (৳)'),
          ST(['Planted', 'Growing', 'Harvested', 'Sold']), NOTE()], { title: 'plot' }),
        e('feedStock', 'Feed Stock', 'খাবার স্টক', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('expenses', 'Farm Expenses', 'ফার্ম খরচ', 'expense', 'amount',
          expenseFields(['Feed', 'Medicine', 'Labour', 'Electricity', 'Transport', 'Other'])),
        e('sales', 'Farm Sales', 'ফার্ম বিক্রয়', 'income', 'total', saleFields('Buyer'), { due: 'due' }),
      ] },
    { key: 'school', en: 'School, Coaching & Madrasa', bn: 'স্কুল, কোচিং ও মাদ্রাসা', icon: '🎓',
      desc: 'Students, classes, teachers, attendance, fees, exams & results, notices and payroll.',
      entities: [
        e('students', 'Students', 'শিক্ষার্থী', 'neutral', null, [
          f('name', 'Student Name', 'text', req), f('roll', 'Roll / ID'),
          f('className', 'Class', 'text', req), f('section', 'Section'),
          f('guardian', 'Guardian'), PH(), D('admissionDate'),
          ST(['Active', 'Inactive', 'Passed Out', 'Dropped']), NOTE()], { title: 'name' }),
        e('classes', 'Classes / Sections', 'শ্রেণি / শাখা', 'neutral', 'monthlyFee', [
          f('name', 'Class Name', 'text', req), f('section', 'Section'),
          f('teacher', 'Class Teacher'), N('capacity', 'Capacity'),
          M('monthlyFee', 'Monthly Fee (৳)'), ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('teachers', 'Teachers', 'শিক্ষক', 'neutral', 'salary', [
          f('name', 'Teacher Name', 'text', req), PH(), f('subject', 'Subject'),
          f('qualification', 'Qualification'), M('salary', 'Monthly Salary (৳)'),
          ST(['Active', 'On Leave', 'Inactive']), NOTE()], { title: 'name' }),
        e('attendance', 'Attendance', 'হাজিরা', 'neutral', null, [
          D(), f('className', 'Class', 'text', req), N('present', 'Present'),
          N('absent', 'Absent'), N('leave', 'On Leave'), NOTE()], { title: 'className' }),
        e('fees', 'Fees', 'ফি', 'income', 'total', [
          D(), f('student', 'Student', 'text', req), f('className', 'Class'),
          S('feeType', 'Fee Type', ['Monthly', 'Admission', 'Exam', 'Session', 'Other']),
          f('month', 'Month'), M('subtotal', 'Fee Amount (৳)'), M('discount', 'Waiver/Discount (৳)'),
          M('vat', 'Fine/Extra (৳)'), M('total', 'Total (৳)', { computed: true }),
          M('paid', 'Paid (৳)'), M('due', 'Due (৳)', { computed: true }), PAY(),
          ST(['Paid', 'Partial', 'Due']), NOTE()], { title: 'student', due: 'due' }),
        e('exams', 'Exams & Results', 'পরীক্ষা ও ফলাফল', 'neutral', null, [
          D(), f('exam', 'Exam Name', 'text', req), f('className', 'Class'),
          f('student', 'Student'), f('subject', 'Subject'),
          N('marks', 'Marks Obtained'), N('fullMarks', 'Full Marks'),
          f('grade', 'Grade'), ST(['Published', 'Draft']), NOTE()], { title: 'exam' }),
        e('notices', 'Notices', 'নোটিশ', 'neutral', null, [
          D(), f('title', 'Notice Title', 'text', req), f('body', 'Details', 'textarea'),
          S('audience', 'Audience', ['All', 'Students', 'Teachers', 'Guardians']),
          ST(['Published', 'Draft']), NOTE()]),
        e('payroll', 'Payroll', 'বেতন', 'expense', 'amount', [
          D(), f('name', 'Staff Name', 'text', req), f('month', 'Month'),
          M('amount', 'Salary Paid (৳)', req), M('advance', 'Advance (৳)'),
          PAY(), ST(['Paid', 'Pending']), NOTE()], { title: 'name' }),
      ] },
    { key: 'manufacturing', en: 'Manufacturing & Garments', bn: 'ম্যানুফ্যাকচারিং ও গার্মেন্টস', icon: '🏭',
      desc: 'Buyer & production orders, raw materials, finished goods, workers, wages and shipments.',
      entities: [
        e('buyerOrders', 'Buyer Orders', 'বায়ার অর্ডার', 'income', 'total', saleFields('Buyer'), { due: 'due' }),
        e('production', 'Production Orders', 'প্রোডাকশন অর্ডার', 'neutral', null, [
          D(), f('orderNo', 'Order / Style No', 'text', req), f('item', 'Item'),
          N('qty', 'Order Qty'), N('doneQty', 'Completed Qty'), D('deliveryDate'),
          ST(['Cutting', 'Sewing', 'Finishing', 'QC', 'Packed', 'Shipped', 'Cancelled']), NOTE()], { title: 'orderNo' }),
        e('rawMaterials', 'Raw Materials', 'কাঁচামাল', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('finishedGoods', 'Finished Goods', 'তৈরি পণ্য', 'neutral', 'price', productFields(), { title: 'name' }),
        e('workers', 'Workers & Wages', 'শ্রমিক ও মজুরি', 'expense', 'amount', [
          D(), f('name', 'Worker Name', 'text', req), PH(),
          S('section', 'Section', ['Cutting', 'Sewing', 'Finishing', 'QC', 'Packing', 'Other']),
          M('amount', 'Wage/Salary (৳)', req), M('advance', 'Advance (৳)'),
          PAY(), ST(['Paid', 'Pending']), NOTE()], { title: 'name' }),
        e('shipments', 'Shipments', 'শিপমেন্ট', 'neutral', 'value', [
          D(), f('shipmentNo', 'Shipment No', 'text', req), f('buyer', 'Buyer'),
          f('destination', 'Destination'), N('cartons', 'Cartons'), M('value', 'Value (৳)'),
          ST(['Preparing', 'Shipped', 'Delivered', 'Delayed']), NOTE()], { title: 'shipmentNo' }),
      ] },
    { key: 'restaurant', en: 'Restaurant & Food', bn: 'রেস্টুরেন্ট ও ফুড', icon: '🍽️',
      desc: 'Menu, tables, dine-in/takeaway/delivery orders with kitchen status, ingredients & expenses.',
      entities: [
        e('menu', 'Menu Items', 'মেনু', 'neutral', 'price', [
          f('name', 'Item Name', 'text', req), f('category', 'Category'),
          M('cost', 'Cost (৳)'), M('price', 'Price (৳)'),
          ST(['Available', 'Unavailable']), NOTE()], { title: 'name' }),
        e('tables', 'Tables', 'টেবিল', 'neutral', null, [
          f('name', 'Table Name/No', 'text', req), N('seats', 'Seats'),
          ST(['Free', 'Occupied', 'Reserved', 'Cleaning']), NOTE()], { title: 'name' }),
        e('orders', 'Orders', 'অর্ডার', 'income', 'total', [
          D(), f('party', 'Customer', 'text', req), PH(),
          S('orderType', 'Order Type', ['Dine-in', 'Takeaway', 'Delivery']),
          f('table', 'Table'), f('items', 'Items', 'textarea'),
          M('subtotal', 'Subtotal (৳)'), M('discount', 'Discount (৳)'), M('vat', 'VAT (৳)'),
          M('total', 'Total (৳)', { computed: true }), M('paid', 'Paid (৳)'),
          M('due', 'Due (৳)', { computed: true }), PAY(),
          ST(['Pending', 'Cooking', 'Ready', 'Served', 'Delivered', 'Cancelled']), NOTE()], { due: 'due' }),
        e('ingredients', 'Ingredients', 'উপকরণ', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('expenses', 'Daily Expenses', 'দৈনিক খরচ', 'expense', 'amount',
          expenseFields(['Ingredients', 'Gas', 'Electricity', 'Salary', 'Rent', 'Other'])),
      ] },
    { key: 'rental', en: 'Rental & Real Estate', bn: 'ভাড়া ও রিয়েল এস্টেট', icon: '🏠',
      desc: 'Properties, units, tenants, leases, monthly rent collection, dues and maintenance.',
      entities: [
        e('properties', 'Properties', 'সম্পত্তি', 'neutral', null, [
          f('name', 'Property Name', 'text', req), f('address', 'Address'),
          S('type', 'Type', ['Residential', 'Commercial', 'Mixed', 'Land']),
          f('owner', 'Owner'), ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('units', 'Units', 'ইউনিট', 'neutral', 'rent', [
          f('name', 'Unit / Flat No', 'text', req), f('property', 'Property'),
          f('floor', 'Floor'), M('rent', 'Monthly Rent (৳)'), M('advance', 'Advance (৳)'),
          ST(['Vacant', 'Occupied', 'Maintenance']), NOTE()], { title: 'name' }),
        e('tenants', 'Tenants', 'ভাড়াটিয়া', 'neutral', 'openingDue', partyFields([
          f('nid', 'NID (optional)'), f('unit', 'Unit')]), { title: 'name', due: 'openingDue' }),
        e('leases', 'Leases', 'চুক্তি', 'neutral', 'rent', [
          f('tenant', 'Tenant', 'text', req), f('unit', 'Unit', 'text', req),
          D('startDate'), D('endDate'), M('rent', 'Monthly Rent (৳)'),
          M('advance', 'Advance (৳)'), ST(['Active', 'Expired', 'Terminated']), NOTE()], { title: 'tenant' }),
        e('rentCollection', 'Rent Collection', 'ভাড়া আদায়', 'income', 'total', [
          D(), f('party', 'Tenant', 'text', req), f('unit', 'Unit'), f('month', 'Month'),
          M('subtotal', 'Rent (৳)'), M('discount', 'Discount (৳)'), M('vat', 'Utility/Extra (৳)'),
          M('total', 'Total (৳)', { computed: true }), M('paid', 'Paid (৳)'),
          M('due', 'Due (৳)', { computed: true }), PAY(),
          ST(['Paid', 'Partial', 'Due']), NOTE()], { due: 'due' }),
        e('maintenance', 'Maintenance', 'রক্ষণাবেক্ষণ', 'expense', 'amount', [
          D(), f('title', 'Issue / Work', 'text', req), f('unit', 'Unit'),
          M('amount', 'Cost (৳)'), ST(['Pending', 'In Progress', 'Done']), NOTE()]),
      ] },
    { key: 'clinic', en: 'Clinic & Diagnostic Lab', bn: 'ক্লিনিক ও ডায়াগনস্টিক ল্যাব', icon: '🏥',
      desc: 'Patients, appointments, doctors, diagnostic tests, lab reports and billing.',
      entities: [
        e('patients', 'Patients', 'রোগী', 'neutral', null, [
          f('name', 'Patient Name', 'text', req), PH(), N('age', 'Age'),
          S('gender', 'Gender', ['Male', 'Female', 'Other']), f('address', 'Address'),
          ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('appointments', 'Appointments', 'অ্যাপয়েন্টমেন্ট', 'neutral', 'fee', [
          D(), f('patient', 'Patient', 'text', req), f('doctor', 'Doctor'),
          f('time', 'Time'), M('fee', 'Visit Fee (৳)'),
          ST(['Booked', 'Waiting', 'Done', 'Cancelled', 'No Show']), NOTE()], { title: 'patient' }),
        e('doctors', 'Doctors', 'ডাক্তার', 'neutral', 'fee', [
          f('name', 'Doctor Name', 'text', req), f('specialty', 'Specialty'),
          PH(), f('schedule', 'Schedule'), M('fee', 'Visit Fee (৳)'),
          ST(['Active', 'On Leave', 'Inactive']), NOTE()], { title: 'name' }),
        e('tests', 'Diagnostic Tests', 'ডায়াগনস্টিক টেস্ট', 'neutral', 'price', [
          f('name', 'Test Name', 'text', req), f('code', 'Test Code'),
          f('category', 'Category'), M('price', 'Price (৳)'),
          f('deliveryTime', 'Delivery Time'), ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('labReports', 'Lab Reports', 'ল্যাব রিপোর্ট', 'neutral', null, [
          D(), f('patient', 'Patient', 'text', req), f('test', 'Test'),
          f('result', 'Result Summary', 'textarea'), D('deliveryDate'),
          ST(['Sample Collected', 'Processing', 'Ready', 'Delivered']), NOTE()], { title: 'patient' }),
        e('billing', 'Billing', 'বিলিং', 'income', 'total', saleFields('Patient'), { due: 'due' }),
      ] },
    { key: 'transport', en: 'Transport & Logistics', bn: 'পরিবহন ও লজিস্টিকস', icon: '🚚',
      desc: 'Vehicles, drivers, trips, consignments, fuel & maintenance, client invoices and dues.',
      entities: [
        e('vehicles', 'Vehicles', 'যানবাহন', 'neutral', null, [
          f('name', 'Vehicle Name', 'text', req), f('regNo', 'Registration No'),
          S('type', 'Type', ['Truck', 'Pickup', 'Covered Van', 'Microbus', 'Car', 'Bus', 'Other']),
          D('fitnessExpiry'), D('taxExpiry'),
          ST(['Available', 'On Trip', 'Maintenance', 'Inactive']), NOTE()], { title: 'name' }),
        e('drivers', 'Drivers', 'চালক', 'neutral', 'salary', [
          f('name', 'Driver Name', 'text', req), PH(), f('licence', 'Licence No'),
          M('salary', 'Monthly Salary (৳)'), ST(['Active', 'On Leave', 'Inactive']), NOTE()], { title: 'name' }),
        e('trips', 'Trips / Bookings', 'ট্রিপ / বুকিং', 'income', 'fare', [
          D(), f('client', 'Client', 'text', req), PH(), f('vehicle', 'Vehicle'),
          f('driver', 'Driver'), f('from', 'From'), f('to', 'To'),
          M('fare', 'Fare (৳)'), M('advance', 'Advance (৳)'),
          ST(['Booked', 'Running', 'Completed', 'Cancelled']), NOTE()], { title: 'client' }),
        e('consignments', 'Consignments', 'কনসাইনমেন্ট', 'neutral', 'charge', [
          D(), f('trackingNo', 'Tracking No', 'text', req), f('sender', 'Sender'),
          f('receiver', 'Receiver'), PH(), f('destination', 'Destination'),
          M('charge', 'Charge (৳)'),
          ST(['Received', 'In Transit', 'Out for Delivery', 'Delivered', 'Returned']), NOTE()], { title: 'trackingNo' }),
        e('fuelMaintenance', 'Fuel & Maintenance', 'জ্বালানি ও রক্ষণাবেক্ষণ', 'expense', 'amount', [
          D(), f('vehicle', 'Vehicle', 'text', req),
          S('category', 'Category', ['Fuel', 'Repair', 'Tyre', 'Servicing', 'Tax/Fitness', 'Other']),
          N('litre', 'Fuel (litre)'), M('amount', 'Amount (৳)', req),
          ST(['Paid', 'Pending']), NOTE()], { title: 'vehicle' }),
        e('invoices', 'Client Invoices', 'ক্লায়েন্ট ইনভয়েস', 'income', 'total', saleFields('Client'), { due: 'due' }),
      ] },
    { key: 'service', en: 'Service, Repair & Salon', bn: 'সার্ভিস, রিপেয়ার ও সেলুন', icon: '🛠️',
      desc: 'Service catalog, appointments, repair job cards, parts, billing and staff commission.',
      entities: [
        e('services', 'Services & Prices', 'সার্ভিস ও মূল্য', 'neutral', 'price', [
          f('name', 'Service Name', 'text', req), f('category', 'Category'),
          M('price', 'Price (৳)'), f('duration', 'Duration'),
          ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('appointments', 'Appointments', 'অ্যাপয়েন্টমেন্ট', 'neutral', null, [
          D(), f('customer', 'Customer', 'text', req), PH(), f('service', 'Service'),
          f('staff', 'Staff'), f('time', 'Time'),
          ST(['Booked', 'In Service', 'Done', 'Cancelled', 'No Show']), NOTE()], { title: 'customer' }),
        e('jobCards', 'Repair Job Cards', 'রিপেয়ার জব কার্ড', 'neutral', 'estimate', [
          D(), f('jobNo', 'Job No', 'text', req), f('customer', 'Customer', 'text', req), PH(),
          f('device', 'Device / Item'), f('problem', 'Problem', 'textarea'),
          M('estimate', 'Estimate (৳)'), M('advance', 'Advance (৳)'), D('deliveryDate'),
          ST(['Received', 'Checking', 'In Progress', 'Ready', 'Delivered', 'Cancelled']), NOTE()], { title: 'jobNo' }),
        e('parts', 'Parts Used', 'পার্টস', 'expense', 'total', purchaseFields(), { due: 'due' }),
        e('billing', 'Billing', 'বিলিং', 'income', 'total', saleFields('Customer'), { due: 'due' }),
        e('commission', 'Staff Commission', 'স্টাফ কমিশন', 'expense', 'amount', [
          D(), f('name', 'Staff Name', 'text', req), M('salesAmount', 'Sales Amount (৳)'),
          N('percent', 'Commission %'),
          M('amount', 'Commission (৳)', { computed: true, from: ['salesAmount', 'percent'], percent: true }),
          ST(['Paid', 'Pending']), NOTE()], { title: 'name' }),
      ] },
    { key: 'ngo', en: 'NGO & Microfinance', bn: 'এনজিও ও ক্ষুদ্রঋণ', icon: '🤝',
      desc: 'Members, groups, savings, loans with installments, collections, overdue and field officers.',
      entities: [
        e('members', 'Members', 'সদস্য', 'neutral', null, [
          f('name', 'Member Name', 'text', req), PH(), f('group', 'Group'),
          f('village', 'Village/Area'), D('joinDate'),
          ST(['Active', 'Inactive', 'Closed']), NOTE()], { title: 'name' }),
        e('groups', 'Groups', 'গ্রুপ', 'neutral', null, [
          f('name', 'Group Name', 'text', req), f('area', 'Area'),
          f('officer', 'Field Officer'), f('meetingDay', 'Meeting Day'),
          N('members', 'Members'), ST(['Active', 'Inactive']), NOTE()], { title: 'name' }),
        e('savings', 'Savings', 'সঞ্চয়', 'income', 'amount', [
          D(), f('member', 'Member', 'text', req),
          S('type', 'Type', ['Deposit', 'Withdrawal']),
          M('amount', 'Amount (৳)', req), M('balance', 'Balance After (৳)'),
          PAY(), ST(['Completed', 'Pending']), NOTE()], { title: 'member' }),
        e('loans', 'Loans', 'ঋণ', 'neutral', 'principal', [
          D(), f('member', 'Member', 'text', req), f('group', 'Group'),
          S('purpose', 'Purpose', ['Business', 'Agriculture', 'Livestock', 'Housing', 'Education', 'Other']),
          M('principal', 'Loan Amount (৳)', req), N('installments', 'Installments'),
          M('installmentAmount', 'Installment Amount (৳)'),
          N('paidInstallments', 'Paid Installments'),
          M('outstanding', 'Outstanding (৳)'), D('nextDueDate'),
          ST(['Running', 'Completed', 'Overdue', 'Defaulted']), NOTE()], { title: 'member', due: 'outstanding' }),
        e('collections', 'Collections', 'আদায়', 'income', 'amount', [
          D(), f('member', 'Member', 'text', req),
          S('type', 'Type', ['Loan Installment', 'Savings', 'Other']),
          M('amount', 'Collected (৳)', req), f('officer', 'Collected By'),
          PAY(), ST(['Collected', 'Pending']), NOTE()], { title: 'member' }),
        e('officers', 'Field Officers', 'মাঠ কর্মী', 'neutral', 'salary', [
          f('name', 'Officer Name', 'text', req), PH(), f('area', 'Area'),
          M('salary', 'Monthly Salary (৳)'), ST(['Active', 'On Leave', 'Inactive']), NOTE()], { title: 'name' }),
      ] },
    { key: 'hotel', en: 'Hotel & Guest House', bn: 'হোটেল ও গেস্ট হাউস', icon: '🏨',
      desc: 'Rooms, bookings, check-in/out, housekeeping, guests and billing.',
      entities: [
        e('rooms', 'Rooms', 'রুম', 'neutral', 'rate', [
          f('name', 'Room No/Name', 'text', req),
          S('type', 'Type', ['Single', 'Double', 'Twin', 'Family', 'Deluxe', 'Suite']),
          N('capacity', 'Capacity'), M('rate', 'Nightly Rate (৳)'),
          ST(['Available', 'Occupied', 'Reserved', 'Cleaning', 'Maintenance']), NOTE()], { title: 'name' }),
        e('bookings', 'Bookings', 'বুকিং', 'neutral', 'total', [
          f('guest', 'Guest Name', 'text', req), PH(), f('room', 'Room'),
          D('checkIn'), D('checkOut'), N('nights', 'Nights'), N('guests', 'Guests'),
          M('rate', 'Nightly Rate (৳)'),
          M('total', 'Total (৳)', { computed: true, from: ['nights', 'rate'] }),
          M('advance', 'Advance (৳)'),
          ST(['Booked', 'Checked In', 'Checked Out', 'Cancelled', 'No Show']), NOTE()],
          { title: 'guest', date: 'checkIn' }),
        e('checkinout', 'Check-in / Check-out', 'চেক-ইন / চেক-আউট', 'neutral', null, [
          D(), f('guest', 'Guest', 'text', req), f('room', 'Room'),
          S('type', 'Type', ['Check-in', 'Check-out']), f('time', 'Time'),
          f('idProof', 'ID Proof (type/no)'), NOTE()], { title: 'guest' }),
        e('housekeeping', 'Housekeeping', 'হাউসকিপিং', 'neutral', null, [
          D(), f('room', 'Room', 'text', req), f('staff', 'Staff'),
          ST(['Pending', 'Cleaning', 'Clean', 'Inspection']), NOTE()], { title: 'room' }),
        e('guests', 'Guests', 'অতিথি', 'neutral', null, partyFields([
          f('idProof', 'ID Proof (type/no)')]), { title: 'name' }),
        e('billing', 'Billing', 'বিলিং', 'income', 'total', saleFields('Guest'), { due: 'due' }),
      ] },
    { key: 'ecommerce', en: 'E-commerce & Online Orders', bn: 'ই-কমার্স ও অনলাইন অর্ডার', icon: '🌐',
      desc: 'Products, online order pipeline, customers, courier/delivery, COD payments and returns.',
      entities: [
        e('products', 'Products', 'পণ্য', 'neutral', 'price', productFields(), { title: 'name' }),
        e('orders', 'Online Orders', 'অনলাইন অর্ডার', 'income', 'total', [
          D(), f('orderNo', 'Order No', 'text', req), f('party', 'Customer', 'text', req), PH(),
          f('address', 'Delivery Address'), f('items', 'Items', 'textarea'),
          M('subtotal', 'Subtotal (৳)'), M('discount', 'Discount (৳)'),
          M('vat', 'Delivery Charge (৳)'),
          M('total', 'Total (৳)', { computed: true }), M('paid', 'Paid (৳)'),
          M('due', 'Due / COD (৳)', { computed: true }),
          S('method', 'Payment Method', ['COD', 'bKash', 'Nagad', 'Rocket', 'Card', 'Bank']),
          f('courier', 'Courier'),
          ST(['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Returned', 'Cancelled']), NOTE()],
          { title: 'orderNo', due: 'due' }),
        e('customers', 'Customers', 'ক্রেতা', 'neutral', 'openingDue', partyFields(), { title: 'name', due: 'openingDue' }),
        e('courier', 'Courier / Delivery', 'কুরিয়ার / ডেলিভারি', 'expense', 'amount', [
          D(), f('orderNo', 'Order No', 'text', req), f('courier', 'Courier Company'),
          f('trackingNo', 'Tracking No'), M('amount', 'Courier Charge (৳)'),
          ST(['Booked', 'Picked Up', 'In Transit', 'Delivered', 'Returned']), NOTE()], { title: 'orderNo' }),
        e('returns', 'Returns', 'রিটার্ন', 'expense', 'amount', [
          D(), f('orderNo', 'Order No', 'text', req), f('customer', 'Customer'),
          f('reason', 'Reason'), M('amount', 'Refund (৳)'),
          ST(['Requested', 'Received', 'Refunded', 'Rejected']), NOTE()], { title: 'orderNo' }),
      ] },
  ];
  return { REGISTRY, version: 1 };
});
