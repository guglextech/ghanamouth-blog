# Result Checker Distribution Platform
### USSD | Web Application | Backoffice | Mobile Money Integration

**Project Type:** Digital Voucher / Result Checker Distribution System  
**Version:** 1.0.0  
**Status:** Implementation Specification  
**Primary Market:** Ghana

---

## 1. Project Overview

The Result Checker Distribution Platform is a centralized digital system designed to facilitate the secure sale, delivery, management, and retrieval of examination result checkers.

The platform allows administrators to upload result checker credentials in bulk as structured Serial Number and PIN pairs. Customers can purchase available checkers through USSD or a web application and receive their purchased credentials through SMS and/or email.

Customers can purchase checkers for themselves or provide another person's phone number as the recipient.

Payments are processed through Mobile Money (MoMo), with automatic customer debiting, payment verification, inventory allocation, and checker delivery.

The system also provides a retrieval mechanism that allows customers to recover previously purchased checkers when their SMS or email is lost or deleted.

The platform consists of three major interfaces:

1. **USSD Application:** For customers using feature phones or smartphones without internet access.
2. **Customer Web Application:** For customers who prefer purchasing and managing checkers online.
3. **Backoffice Administration:** For managing inventory, transactions, users, pricing, reporting, and operational activities.

---

## 2. Project Objectives

The primary objectives are to:

- Digitize the distribution of examination result checkers.
- Provide convenient access through USSD and web channels.
- Support bulk uploading and management of checker inventory.
- Enable customers to purchase checkers using Mobile Money.
- Allow purchases for personal use or third-party recipients.
- Automatically deliver purchased checkers through SMS and email.
- Provide a secure checker retrieval mechanism.
- Maintain accurate transaction and inventory records.
- Provide administrators with real-time operational visibility.

---

## 3. System Architecture

The platform will operate through a centralized backend that connects all customer-facing channels and administrative services.

### Core Components

| Component | Description |
|---|---|
| USSD | Customer purchase and retrieval interface |
| Web Application | Online purchase and customer account management |
| Backoffice | Administrative and operational management |
| Backend API | Central business logic and application services |
| Database | Stores users, inventory, transactions and audit records |
| MoMo Integration | Processes customer payments |
| SMS Gateway | Delivers checker credentials and notifications |
| Email Service | Delivers electronic checker receipts |
| Inventory Engine | Allocates and tracks available checker credentials |

### High-Level Architecture

```text
                 CUSTOMERS
                     |
          +----------+----------+
          |                     |
        USSD                 WEB APP
          |                     |
          +----------+----------+
                     |
                BACKEND API
                     |
       +-------------+-------------+
       |             |             |
    INVENTORY      PAYMENT      NOTIFICATION
     ENGINE         ENGINE        ENGINE
       |             |             |
       |          MOMO API      SMS / EMAIL
       |             |
       +-------------+
                     |
                  DATABASE
                     |
                BACKOFFICE
```

---

## 4. Checker Inventory Management

### 4.1 Bulk Checker Upload

Administrators should be able to upload checker credentials in bulk using an Excel or CSV file.

Each checker must contain the following mandatory fields:

| Field | Description |
|---|---|
| Serial Number | Unique checker serial number |
| PIN | Corresponding checker PIN |
| Examination Type | Examination or checker category |
| Year | Examination year, where applicable |

Example CSV structure:

```csv
serial_number,pin,exam_type,year
1234567890,ABC123XYZ,WASSCE,2025
1234567891,DEF456XYZ,WASSCE,2025
1234567892,GHI789XYZ,WASSCE,2025
```

### 4.2 Upload Processing

The system should:

1. Allow administrators to select and upload a CSV or Excel file.
2. Validate the uploaded file structure.
3. Check for duplicate serial numbers.
4. Validate that each serial number has a corresponding PIN.
5. Identify invalid or incomplete records.
6. Display a preview before final submission.
7. Import valid records into the inventory.
8. Generate an upload summary.

### 4.3 Inventory Status

Each checker must have a defined status:

- **Available:** Uploaded and ready for purchase.
- **Reserved:** Temporarily assigned during a pending purchase.
- **Sold:** Successfully purchased and allocated.
- **Cancelled:** Purchase cancelled and checker safely returned to inventory, where applicable.
- **Quarantined:** Removed from circulation pending investigation.

The same checker must never be allocated to more than one successful transaction.

### 4.4 Inventory Tracking

The backoffice should provide:

- Total checkers uploaded.
- Total available checkers.
- Total sold checkers.
- Total reserved checkers.
- Total quarantined checkers.
- Inventory breakdown by examination type.
- Inventory breakdown by year.
- Upload history and uploader details.

---

## 5. Customer Web Application

The web application will serve as the primary online interface for customers.

### 5.1 Customer Features

- Purchase result checkers.
- Select examination type and year.
- Enter personal or recipient phone number.
- Enter recipient email address, where applicable.
- Pay using Mobile Money.
- Receive checker credentials through SMS and email.
- View purchase history.
- Retrieve previously purchased checkers.
- Download or resend purchase receipts.

### 5.2 Purchase Flow

1. Customer visits the platform.
2. Customer selects the examination type.
3. Customer selects the required quantity.
4. Customer chooses whether the checker is for personal use or another recipient.
5. Customer enters the recipient's phone number and optional email.
6. System displays the total amount payable.
7. Customer initiates Mobile Money payment.
8. Customer authorizes the payment on their MoMo account.
9. Payment gateway confirms successful payment.
10. System allocates available checker credentials.
11. Customer receives the checker through SMS and/or email.
12. Transaction is recorded in the customer's purchase history.

### 5.3 Third-Party Purchases

The platform must support purchasing checkers for other individuals.

The purchaser should be able to provide:

- Recipient's phone number.
- Recipient's email address (optional).
- Recipient's name (optional).

The purchaser's MoMo account will be debited, while the checker credentials will be delivered to the designated recipient.

The purchaser should also receive a transaction confirmation.

---

## 6. USSD Application

The USSD application will provide customers with access to checker purchases without requiring an internet connection.

### 6.1 Main USSD Menu

```text
WELCOME TO RESULT CHECKER

1. Buy Result Checker
2. Retrieve My Checker
3. Check Transaction Status
4. Contact Support

0. Exit
```

### 6.2 Purchase Flow

```text
1. Buy Result Checker

Select Examination:

1. WASSCE
2. BECE
3. Other
0. Back
```

```text
Select Quantity:

1. One Checker
2. Two Checkers
3. Three Checkers
4. Other Quantity
0. Back
```

```text
Who is the checker for?

1. Myself
2. Someone Else
0. Back
```

If the customer selects someone else:

```text
Enter Recipient Phone Number:
```

The system then displays:

```text
Purchase Summary

Product: WASSCE Checker
Quantity: 1
Recipient: 024XXXXXXX
Amount: GHS XX.XX

1. Confirm
2. Cancel
```

After confirmation:

```text
A payment request has been
sent to your MoMo account.

Please authorize payment
to complete your purchase.
```

Upon successful payment:

```text
Payment Successful!

Your result checker has
been sent to 024XXXXXXX.

Transaction ID: XXXXXXXX

Thank you.
```

### 6.3 Checker Retrieval Flow

```text
WELCOME TO RESULT CHECKER

1. Buy Result Checker
2. Retrieve My Checker
```

```text
Enter your transaction ID
or registered phone number:
```

The system should verify the customer's identity before displaying or resending checker credentials.

A successful retrieval should allow delivery through SMS and/or email, subject to the customer's verified contact details.

---

## 7. Mobile Money Payment Integration

The platform must integrate with a reliable Mobile Money payment gateway.

### 7.1 Payment Requirements

- Support available MoMo payment providers.
- Initiate payment requests.
- Generate unique transaction references.
- Verify payment status using server-side confirmation.
- Process payment callbacks/webhooks.
- Prevent duplicate payment processing.
- Maintain payment logs.
- Support transaction status enquiries.
- Reconcile payments against allocated checkers.

### 7.2 Payment Workflow

```text
Customer Initiates Purchase
           |
           v
Generate Transaction ID
           |
           v
Initiate MoMo Payment
           |
           v
Customer Authorizes Payment
           |
           v
Verify Payment Status
           |
       +---+---+
       |       |
    SUCCESS  FAILED
       |       |
       v       v
 Allocate   Update Status
 Checker    Notify Customer
       |
       v
 Deliver Checker
       |
       v
 Update Inventory
       |
       v
 Complete Transaction
```

**Important:** Checker allocation and payment processing must be designed to prevent double sales. Pending transactions should use temporary inventory reservations with an expiry period. Only verified successful payments should result in completed sales.

---

## 8. Checker Delivery and Notifications

The platform should support two primary delivery channels.

### 8.1 SMS Delivery

After a successful purchase, the system automatically sends an SMS to the designated recipient.

Sample SMS:

```text
RESULT CHECKER PURCHASE

Exam: WASSCE
Serial Number: XXXXXXXXXX
PIN: XXXXXXXXXX

Thank you for using
Result Checker Platform.
```

### 8.2 Email Delivery

Where an email address is provided, the system sends an electronic receipt containing:

- Transaction reference.
- Examination type.
- Serial number.
- PIN.
- Purchase date.
- Quantity purchased.
- Amount paid.
- Recipient information.

### 8.3 Delivery Status

Each notification should have a delivery status:

- Pending.
- Sent.
- Delivered, where supported by the provider.
- Failed.

Failed notifications should be eligible for controlled retries and manual resending.

---

## 9. Checker Retrieval and Recovery

One of the key features of the platform is the ability to recover previously purchased checkers.

Customers may lose their SMS, delete their email, change devices, or require their checker credentials again.

### 9.1 Retrieval Options

Customers should be able to retrieve checkers using:

- Transaction ID.
- Registered phone number.
- Verified email address.
- Purchase history through their customer account.

### 9.2 Retrieval Verification

Before releasing checker credentials, the platform must verify ownership.

Possible verification methods:

- OTP sent to the original purchasing phone number.
- Verification through the original recipient's phone number.
- Verified customer account authentication.
- Additional transaction details where necessary.

For third-party purchases, the system should distinguish between the purchaser and the recipient and apply appropriate authorization rules.

### 9.3 Backoffice Retrieval

Authorized administrators should be able to:

- Search for transactions.
- Search by serial number.
- Search by phone number.
- Search by transaction reference.
- View checker allocation records.
- Resend checker details.
- Review notification history.

All administrative retrieval activities must be logged.

---

## 10. Backoffice Administration

The backoffice is the central management interface for administrators and operational teams.

### 10.1 Dashboard

The dashboard should display:

- Total revenue.
- Total transactions.
- Successful transactions.
- Failed transactions.
- Pending transactions.
- Total checkers uploaded.
- Available checker inventory.
- Sold checkers.
- Low-stock notifications.

### 10.2 Checker Management

Administrators should be able to:

- Upload checker inventory.
- View uploaded checker records.
- Search by serial number.
- Filter by examination type and year.
- View inventory status.
- Quarantine invalid or disputed records.
- Monitor available stock.
- Review upload history.

### 10.3 Transaction Management

The backoffice should support:

- Viewing all transactions.
- Searching by transaction ID.
- Searching by customer phone number.
- Searching by recipient phone number.
- Viewing payment status.
- Viewing checker allocation details.
- Reviewing SMS and email delivery status.
- Resending checker credentials.
- Exporting transaction reports.

### 10.4 Customer Management

Administrators should be able to:

- View registered customers.
- Search by phone number.
- View purchase history.
- View transaction history.
- Review checker retrieval requests.
- Identify repeat customers.
- Manage customer support requests.

### 10.5 Pricing Management

Administrators should be able to:

- Create checker products.
- Set prices per examination type.
- Configure prices by examination year.
- Enable or disable products.
- Set minimum and maximum purchase quantities.
- Manage promotional pricing, if required.

### 10.6 Reports and Analytics

The system should provide:

- Daily sales reports.
- Weekly sales reports.
- Monthly sales reports.
- Revenue by examination type.
- Revenue by sales channel (USSD and Web).
- Transaction success and failure reports.
- Checker inventory reports.
- Notification delivery reports.
- Payment reconciliation reports.

Reports should be exportable in CSV and Excel formats.

---

## 11. User Roles and Permissions

The platform should implement role-based access control.

| Role | Permissions |
|---|---|
| Super Administrator | Full system access |
| Inventory Manager | Upload and manage checker inventory |
| Finance Officer | View payments, revenue and reconciliation |
| Operations Officer | View transactions and resend checkers |
| Customer Support | Search transactions and handle retrieval requests |
| Auditor | Read-only access to relevant operational and financial records |

Sensitive actions should require appropriate permissions and be recorded in the audit trail.

---

## 12. Database Design

The system should use a relational database such as PostgreSQL or MySQL.

### Core Database Tables

**1. users**
- id
- full_name
- phone_number
- email
- created_at

**2. products**
- id
- product_name
- examination_type
- examination_year
- price
- status

**3. checker_inventory**
- id
- product_id
- serial_number
- encrypted_pin
- status
- upload_batch_id
- created_at
- sold_at

**4. upload_batches**
- id
- file_name
- uploaded_by
- total_records
- successful_records
- failed_records
- created_at

**5. transactions**
- id
- transaction_reference
- customer_id
- recipient_phone
- recipient_email
- channel
- quantity
- total_amount
- payment_status
- transaction_status
- created_at

**6. transaction_checkers**
- id
- transaction_id
- checker_id
- allocated_at

**7. payments**
- id
- transaction_id
- payment_provider
- provider_reference
- amount
- payment_status
- payment_response
- paid_at

**8. notifications**
- id
- transaction_id
- delivery_channel
- recipient
- notification_status
- provider_reference
- sent_at

**9. retrieval_requests**
- id
- transaction_id
- requester_phone
- verification_status
- retrieval_status
- created_at

**10. audit_logs**
- id
- user_id
- action
- entity_type
- entity_id
- ip_address
- created_at

---

## 13. Security Requirements

Because the platform manages prepaid checker credentials and financial transactions, security must be a core implementation requirement.

The system should implement:

- Encryption of checker PINs at rest.
- HTTPS for all web and API communication.
- Secure administrator authentication.
- Role-based permissions.
- OTP-based customer verification.
- Secure payment callback validation.
- Protection against duplicate transactions.
- Rate limiting on retrieval requests.
- Audit logging for sensitive activities.
- Secure file upload validation.
- Database backup and recovery procedures.
- Protection against unauthorized checker disclosure.

Checker PINs must never be exposed in application logs, analytics, or unrestricted administrative views.

The system should also comply with applicable Ghanaian data protection requirements and payment provider security standards.

---

## 14. Suggested Technology Stack

The following is a proposed implementation stack.

| Layer | Recommended Technology |
|---|---|
| Backend API | Node.js / NestJS |
| Web Application | React / Next.js |
| Backoffice | React / Next.js |
| Database | PostgreSQL |
| Cache and Queues | Redis |
| USSD | USSD Gateway Integration |
| Mobile Money | Hubtel / Paystack / MTN MoMo API |
| SMS | Hubtel / Arkesel |
| Email | SendGrid / Amazon SES |
| File Processing | ExcelJS / CSV Parser |
| Authentication | JWT / OTP |
| Hosting | AWS / DigitalOcean / Cloud Infrastructure |
| API Documentation | Swagger / OpenAPI |

The final provider selection should depend on API availability, commercial terms, settlement arrangements, and integration requirements.

---

## 15. API Structure

The backend should expose REST APIs to support the USSD, web application, and backoffice.

### Customer APIs

```text
POST   /api/v1/products
GET    /api/v1/products
POST   /api/v1/purchases
GET    /api/v1/transactions/:reference
POST   /api/v1/checkers/retrieve
POST   /api/v1/customers/verify-otp
GET    /api/v1/customers/purchases
```

### Payment APIs

```text
POST   /api/v1/payments/initiate
POST   /api/v1/payments/webhook
GET    /api/v1/payments/:reference/status
```

### Inventory APIs

```text
POST   /api/v1/admin/inventory/upload
GET    /api/v1/admin/inventory
GET    /api/v1/admin/inventory/:id
POST   /api/v1/admin/inventory/:id/quarantine
```

### Backoffice APIs

```text
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/transactions
GET    /api/v1/admin/customers
GET    /api/v1/admin/reports/sales
GET    /api/v1/admin/reports/inventory
POST   /api/v1/admin/notifications/resend
GET    /api/v1/admin/audit-logs
```

---

## 16. Non-Functional Requirements

The platform should meet the following requirements:

**Performance**
- Fast response times for customer transactions.
- Efficient bulk inventory processing.
- Asynchronous SMS and email delivery.

**Availability**
- Reliable service availability.
- Automated monitoring and alerting.
- Database backup and disaster recovery.

**Scalability**
- Support increasing checker inventory.
- Support multiple examination categories.
- Support increased transaction volumes.
- Allow additional payment and delivery providers.

**Reliability**
- Prevent duplicate checker allocation.
- Maintain accurate transaction records.
- Support payment reconciliation.
- Recover gracefully from gateway failures.

---

## 17. Implementation Phases

### Phase 1 – Core Platform
- Backend development.
- Database implementation.
- Product and pricing management.
- Bulk checker upload.
- Inventory allocation engine.
- MoMo payment integration.

### Phase 2 – Customer Channels
- Customer web application.
- USSD integration.
- SMS notifications.
- Email notifications.
- Third-party purchases.

### Phase 3 – Backoffice
- Administrative dashboard.
- Transaction management.
- Inventory management.
- Customer management.
- Reports and analytics.
- Checker retrieval and recovery.

### Phase 4 – Testing and Deployment
- Payment integration testing.
- USSD testing.
- Inventory allocation testing.
- Security testing.
- User acceptance testing.
- Production deployment.

---

## 18. Acceptance Criteria

The platform will be considered ready for production when:

1. Administrators can upload checker credentials in bulk.
2. The system validates and prevents duplicate inventory records.
3. Customers can purchase checkers through USSD.
4. Customers can purchase checkers through the web application.
5. Customers can purchase for themselves or third parties.
6. MoMo payments are verified before checker allocation is finalized.
7. Successfully purchased checkers are delivered through SMS and email as applicable.
8. Customers can retrieve lost checker credentials securely.
9. Administrators can search and resend checker details.
10. The backoffice provides transaction, revenue and inventory reporting.
11. All sensitive operations are recorded in audit logs.
12. The system prevents the sale or allocation of the same checker more than once.

---

## 19. Future Enhancements

Potential future improvements include:

- Customer wallet functionality.
- Bulk checker purchases for institutions.
- Agent and reseller management.
- Commission management.
- Discount codes and promotional campaigns.
- Multiple examination body integrations.
- Automated low-stock alerts.
- Advanced sales analytics.
- WhatsApp checker delivery.
- Automated inventory reconciliation.

---

## 20. Conclusion

The Result Checker Distribution Platform will provide a centralized, secure and scalable solution for the distribution of examination result checkers.

By combining USSD, web-based purchasing, automated Mobile Money payments, SMS and email delivery, and a comprehensive administrative backoffice, the platform will simplify checker distribution while improving transaction transparency, inventory control, and customer experience.

The architecture is designed to support future expansion into additional examination categories, distribution channels, payment providers, and third-party sales partnerships.