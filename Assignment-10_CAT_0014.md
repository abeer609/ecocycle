# **Assignment-10_CAT_0014**

# **1\. Project Overview**

Build a complete **Smart Waste Collection & Recycling Platform** that helps households and businesses request waste collection services and allows a waste management company to manage collection, waste sorting, and recycling activities.

The platform should make waste collection easier, encourage recycling, and help reduce improper waste disposal.

The application must support exactly THREE types of users.

### **1\. Admin:** The Admin manages the complete platform.

### **2\. Operator:** The Operator manages assigned waste collection requests.

### **3\. Customer:** The Customer uses the platform to request waste collection services.

---

# **2\. Layout & Page Structure**

## **2.1 Navbar Requirements**

Create a modern, professional, responsive navigation bar.

The navbar must include:

- Website logo and brand name.
- Home.
- About Us.
- Services.
- Categories
- Login button.
- Register button.

### **Authentication-Based Navbar**

When a user is logged out:

- Show Login and Register buttons.
- Allow access to public pages.

When a user is logged in:

- Hide Login and Register buttons.
- Show a Dashboard link.
- Show user profile information.
- Show a profile dropdown with Profile and Logout options.

The Dashboard link must redirect according to the logged-in user's role.

## **2.2 Footer Requirements**

Create a complete website footer containing:

- Website logo.
- Short description of the platform.
- Quick navigation links.
- Waste category links.
- Contact information.
- Email address and phone number.
- Social media links.
- Privacy Policy.
- Terms and Conditions.
- Copyright information.

# **3\. Authentication System**

Use Better Auth for authentication and MongoDB for storing user information.

## **3.1 Registration and Login**

Customers must be able to register using:

- Full Name.
- Email Address.
- Password.
- Phone Number.

Requirements:

- Validate all required fields.
- Email must be unique.
- Securely store passwords.
- Implement login using email and password.
- Implement login using google
- Display appropriate success and error messages.

**Important Role Restrictions:**

- Public registration must only create Customer accounts.
- Customers must not be able to select Admin or Operator roles.
- Admin accounts should be created through a secure initial setup.
- Only Admin can create Operator accounts.
- Users must not be able to change their own roles.

## **3.2 Authentication and Role-Based Access Control**

Implement role-based authorization for all three users.

Requirements:

- Protect all dashboard pages.
- Protect all private backend API endpoints.
- Customers cannot access Admin or Operator dashboards.
- Operators cannot access Admin dashboards.
- Admin can access administrative pages.
- Unauthenticated users must be redirected to Login.
- Redirect authenticated users to their respective dashboards.

Redirect rules:

- Customer → /dashboard
- Operator → /operator/dashboard
- Admin → /admin/dashboard

Use Better Auth with a compatible JWT integration.

The frontend must send the authentication token to Express using:

Authorization: Bearer \<token\>

The Express backend must verify the token before processing protected requests.

---

# **4\. Public Website Requirements**

The public website should explain the platform's services, waste collection process, and environmental benefits. All public content should be accessible without login.

## **4.1 Home Page**

Create an attractive homepage for the Smart Waste Collection & Recycling Platform.

### **Section 1: Hero Section**

Include:

- An attractive heading.
- A short description.
- A relevant waste management banner image.
- A Request Waste Pickup button.
- An Explore Services button.

Button functionality:

- Request Waste Pickup → Login/Register or Customer request page.
- Explore Services → Services page.

### **Section 2: Dynamic Waste Categories**

Display active waste categories from MongoDB.

Each category card must contain:

- Category image.
- Category name.
- Short description.
- Learn More option.

Only active categories should be displayed.

### **Section 3: Why Choose Us?**

Display the benefits of using the platform.

### **Section 4: How It Works**

Display the complete collection process using simple illustrations.

1. Submit a collection request.
2. Admin approves the request.
3. Operator collects the waste.
4. Customer pays the collection fee.
5. Waste is sorted and recycled.

\*\* or you can illustrations using own ideas

### **Section 5: Recycling Awareness**

Display environmental awareness content.

### **Section 6: Create any two additional section**

## **4.2 Our Services Page**

**Route:** /services

Display the waste management services offered by the platform.

Requirements:

- Display services using attractive cards.
- Show service descriptions.
- Display relevant images or icons.
- Fetch available waste categories dynamically from MongoDB where applicable.
- Provide a Request Pickup button.

Do not create a separate service management system. Waste categories created by the Admin should be used to display available collection services.

## **4.3 Waste Categories Page**

**Route:** /waste-categories

Display all active waste categories available for collection.

Each category must show:

- Category name.
- Image.
- Description.
- Examples of accepted waste.
- Collection price per kilogram, where available.

Requirements:

- Fetch categories from the backend.
- Display only active categories.
- Provide a category details section or modal.
- Provide a Request Pickup button.

The category information must come from the same collection used by the Admin dashboard.

Do not hardcode category information on the frontend.

---

# **5\. Dashboard Requirements**

# **5.1 Customer Dashboard**

**Route:** /dashboard

The Customer dashboard allows users to request waste collection, track requests, make payments, and view their collection history.

## **A. Dashboard Overview**

Display summary cards:

- Total Requests.
- Pending Requests.
- Scheduled Pickups.
- Completed Collections.
- Total Waste Collected.
- Total Amount Paid.

Also display:

- Recent collection requests.
- Request status overview.

All statistics must be calculated using the logged-in Customer's own records.

## **B. Request Waste Collection**

**Route:** /dashboard/request-pickup

Customers must be able to create a new waste collection request.

Use a simple multi-section form.

### **Step 1: Select Waste Categories**

Display all active categories created by Admin.

Customers can select multiple waste categories in one request.

### **Step 2: Enter Estimated Waste Quantity**

For each selected category, collect:

- Estimated weight in kilograms.
- Optional description.
- Optional waste image.

The estimated weight is only for initial pricing and planning. The actual weight will be recorded by the Operator after collection.

### **Step 3: Pickup Information**

Collect:

- Pickup address.
- City or area.
- Preferred pickup date.
- Preferred time slot.
- Additional instructions (optional).

The selected area must be an active service area managed by Admin.

### **Step 4: Review Request**

Display:

- Selected categories.
- Estimated quantities.
- Unit price.
- Estimated collection fee.
- Pickup address.
- Preferred date and time.

Calculate the estimated fee using the current Admin-defined pricing.

### **Step 5: Submit Request**

After submission:

- Create a unique request number.
- Save Customer information.
- Save selected categories and estimated quantities.
- Save the applicable unit prices.
- Save pickup information.
- Set request status to REQUESTED.
- Set payment status to UNPAID.

Display a confirmation message. The request must now appear in the Admin dashboard.

**Important:** Customers cannot assign Operators or approve their own requests.

## **C. My Collection Requests**

**Route:** /dashboard/requests

Display all collection requests created by the logged-in Customer.

Requirements:

- Search by request number.
- Filter by request status.
- View request details.
- Sort by request date.
- Display appropriate status badges.

### **Request Details**

**Route:** /dashboard/requests/\[id\]

Display:

- Request number.
- Waste categories.
- Estimated weight.
- Actual collected weight.
- Pickup address.
- Scheduled pickup date.
- Assigned Operator information.
- Estimated collection fee.
- Final collection fee.
- Payment status.
- Collection status.
- Collection notes.
- Recycling summary.

Display a simple status timeline so Customers can understand the progress. Customers must only access their own requests.

Customers can cancel requests only while their status is REQUESTED, APPROVED, or SCHEDULED. After collection starts, Customers cannot cancel the request directly.

## **D. Payment History**

**Route:** /dashboard/payments

Display:

- Request number.
- Transaction ID.
- Payment amount.
- Payment method.
- Payment date.
- Payment status.

Customers can view their own payment records. Provide a View Details option for each transaction.

## **E. Customer Profile**

**Route:** /dashboard/profile

Customers must be able to:

- View profile information.
- Update profile information.

Email changes are not required.

---

# **5.2 Operator Dashboard**

**Route:** /operator/dashboard

The Operator manages collection requests assigned by Admin. Operators must not be allowed to manage requests belonging to other Operators.

## **A. Dashboard Overview**

Display summary cards:

- Total Assigned Requests.
- New Assigned Requests.
- Scheduled Pickups.
- Collected Requests.
- Completed Requests.

Display simple charts:

- collection statistics.
- Waste category distribution.
- Total collected waste weight.

## **B. My Assigned Requests**

**Route:** /operator/requests

Display all requests assigned to the logged-in Operator.

Each request must display:

- Request number.
- Customer name.
- Pickup address.
- Preferred pickup date.
- Waste categories.
- Estimated weight.
- Current status.

Operators must only see their own assigned requests.

## **C. Pickup Scheduling and Waste Collection**

**Route:** /operator/requests/\[id\]

The Operator must be able to manage an assigned request.

### **Step 1: View Request Information**

Display:

- Customer information.
- Pickup address.
- Selected waste categories.
- Estimated quantities.
- Customer instructions.
- Preferred pickup date.

### **Step 2: Confirm Pickup Schedule**

The Operator must be able to:

- Select a confirmed pickup date.
- Select a pickup time slot.
- Save the schedule.

After confirming the schedule, the request status becomes SCHEDULED.

### **Step 3: Record Waste Collection**

After collecting the waste, the Operator must record actual weight for each selected category.

Requirements:

- Record actual weight.
- Upload collection proof image (optional).
- Add collection notes (optional).
- Save collection date.

After successful submission, the request status becomes COLLECTED.

## **D. Final Fee Calculation**

After recording actual waste quantities, the system must calculate the final collection fee.

Requirements:

- Calculate the final fee on the backend.
- Use the actual collected weight.
- Use the saved unit price for each category.
- Save the final amount in the collection request.
- Make the final amount visible to the Customer.

Formula:

Final Fee \= Sum of (Actual Weight × Saved Price per KG)

After confirming the final amount, request status becomes AWAITING_PAYMENT.

The Operator must not manually change the unit prices or enter an arbitrary final amount.

## **E. Waste Sorting and Recycling**

**Route:** /operator/recycling

After successful payment, the Operator must record how the collected waste was processed. For each waste category, record:

- Actual collected weight.
- Recyclable weight.
- Non-recyclable weight.
- Selected recycling center (optional).
- Processing notes.

Example:

Collected Plastic: 20 kg.

- Recyclable: 15 kg.
- Non-recyclable: 5 kg.

Validation:

Recyclable Weight \+ Non-Recyclable Weight \= Actual Collected Weight

Requirements:

- Record recyclable and non-recyclable quantities.
- Select an active recycling center where applicable.
- Save recycling information.
- Update processing status.
- Display the recycling information to Admin and Customer.

Use only two processing statuses:

- PENDING
- PROCESSED

When all waste categories in a request have been processed, the Operator can mark the request as COMPLETED.

No complicated batch management, automated transportation, or external recycling center integration is required.

---

# **5.3 Admin Dashboard**

**Route:** /admin/dashboard

## **A. Dashboard Overview**

Display summary cards:

- Total Customers.
- Total Operators.
- Total Collection Requests.
- Pending Requests.
- Scheduled Pickups.
- Completed Requests.
- Total Waste Collected.
- Total Recycled Waste.
- Total Revenue.

Add suitable charts:

- Monthly Collection Requests.
- Monthly Revenue.
- Waste Category Distribution.
- Recycled vs Non-Recycled Waste.
- Collection Request Status Distribution.

## **B. Manage Waste Categories**

**Route:** /admin/categories

Admin must be able to perform CRUD operations.

### **Create**

Collect:

- Category name.
- Description.
- Category image.
- Price per kg
- Active or inactive status.

### **Read**

- View all categories.
- View category details.

### **Update**

- Edit category information.
- Update category images.
- Change active status.

### **Delete**

- Delete unused categories.
- Deactivate categories already used in collection records.

Inactive categories must not appear in new Customer requests. Existing collection requests must retain their saved category information.

## **C. Manage Operators**

**Route:** /admin/operators

Admin must be able to create and manage Operator accounts.

### **Create**

Collect:

- Full name.
- Email.
- Phone number.
- Temporary password.

### **Read**

- View all Operators.
- View Operator details.
- View assigned collection requests.
- View collection statistics.

### **Update**

- Update Operator information.
- Activate or deactivate Operator accounts.

### **Delete**

- Delete unused Operator accounts.
- Deactivate Operators who have existing collection records.

Only Admin can create Operator accounts.

## **D. Manage Collection Areas**

**Route:** /admin/areas

Admin must be able to:

- Create service areas.
- View all service areas.
- Update area information.
- Activate or deactivate areas.
- Delete unused areas.

Each area must contain:

- Area name.
- City or district.
- Short description.
- Active or inactive status.

Customers can only request collection from active service areas.

## **E. Manage Collection Requests**

**Route:** /admin/requests

Admin must be able to:

- View all collection requests.
- Search by request number.
- Search by Customer name.
- Filter by request status.
- Filter by payment status.
- View request details.

### **Approve and Assign Operator**

Admin must be able to:

- Review Customer requests.
- Select an active Operator.
- Assign the Operator.
- Approve the request.
- Notify the Customer and Operator.

After approval, request status becomes APPROVED.

### **Reject Request**

Admin can reject a request before collection starts.

Requirements:

- Enter a rejection reason.
- Save the rejection reason.
- Change status to REJECTED.
- Notify the Customer.

Admin can reassign an Operator before collection starts if necessary.

Admin must not delete requests that contain collection or payment records.

---

# **6\. Collection and Payment Workflow**

This section ensures that all three dashboards work together correctly.

## **6.1 Complete Business Workflow**

### **Step 1: Customer Creates Request**

Customer:

- Selects waste categories.
- Enters estimated quantities.
- Provides pickup address.
- Selects preferred pickup date.
- Submits the request.

System:

- Generates a unique request number.
- Saves Customer information.
- Saves selected categories.
- Saves estimated quantities.
- Saves current unit prices.
- Calculates estimated collection fee.
- Sets request status to REQUESTED.
- Sets payment status to UNPAID.

### **Step 2: Admin Reviews Request**

Admin:

- Views the new request.
- Reviews Customer information.
- Approves or rejects the request.
- Assigns an Operator.

System:

- Saves assigned Operator.
- Changes status to APPROVED.
- Notifies Customer and Operator.

### **Step 3: Operator Schedules Pickup**

Operator:

- Views assigned request.
- Confirms pickup date and time.

System:

- Saves confirmed schedule.
- Changes status to SCHEDULED.
- Notifies Customer.

### **Step 4: Operator Collects Waste**

Operator:

- Collects the waste.
- Records actual weight for each category.
- Uploads collection proof if available.
- Saves collection notes.

System:

- Saves actual quantities.
- Changes status to COLLECTED.

### **Step 5: System Calculates Final Fee**

Backend:

- Reads actual collected quantities.
- Reads saved unit prices.
- Calculates final collection fee.
- Saves the final amount.

System:

- Changes request status to AWAITING_PAYMENT.
- Notifies Customer.

### **Step 6: Customer Makes Payment**

Customer:

- Views final collection fee.
- Clicks Pay Now.
- Proceeds to the payment gateway.

Backend:

- Creates a payment session.
- Handles gateway response.
- Verifies payment with the gateway.
- Saves the transaction.

After successful verification:

- Payment status becomes PAID.
- Request status becomes PAID.
- Customer receives a notification.

### **Step 7: Operator Records Recycling**

Operator:

- Opens the paid collection request.
- Records recyclable quantities.
- Records non-recyclable quantities.
- Selects a recycling center where applicable.
- Saves recycling information.

System:

- Validates the quantities.
- Saves recycling records.
- Updates processing status.

### **Step 8: Complete Collection**

After all selected waste categories have been processed:

- Operator marks the request as completed.
- Request status becomes COMPLETED.
- Customer receives a completion notification.
- Recycling information becomes visible to Customer and Admin.

## **6.2 Payment Integration**

Integrate ONE payment gateway:

- SSLCommerz.
- Stripe.

Requirements:

- Create payment sessions from the Express backend.
- Redirect Customers to the payment gateway.
- Handle successful payments.
- Handle failed payments.
- Handle cancelled payments.
- Verify payment responses using the gateway's server-side verification mechanism.
- Store transaction records in MongoDB.
- Show payment results to Customers.

**Important Payment Rules:**

- Never trust the frontend success page to confirm payment.
- Only verified payments can become PAID.
- Prevent the same transaction from being processed multiple times.
- A failed payment must not mark the request as paid.
- Allow Customers to retry failed or cancelled payments.
- Never create multiple successful payments for the same collection request.

## **6.3 Request and Payment Status Management**

Use the following request statuses consistently.

| Status           | Meaning                                   |
| ---------------- | ----------------------------------------- |
| REQUESTED        | Customer submitted a request              |
| APPROVED         | Admin approved and assigned an Operator   |
| REJECTED         | Admin rejected the request                |
| SCHEDULED        | Operator confirmed pickup schedule        |
| COLLECTED        | Operator recorded actual waste quantities |
| AWAITING_PAYMENT | Final collection fee is ready             |
| PAID             | Payment was successfully verified         |
| COMPLETED        | Waste processing is finished              |
| CANCELLED        | Request was cancelled before collection   |

Normal workflow:

REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED

Alternative statuses:

- REJECTED: Admin rejects a request.
- CANCELLED: Customer or Admin cancels a request before collection.

Use a separate payment status:

- UNPAID
- PENDING
- PAID
- FAILED

**Important:**

Request status and payment status are different.

For example:

A request can have status AWAITING_PAYMENT and payment status UNPAID.

After successful payment, the request status becomes PAID and payment status becomes PAID.

Do not mix these two fields.

---

# **7\. AI Integration (Mandatory)**

Implement an AI-powered Waste Management Assistant using Gemini API or another suitable AI service.

## **7.1 AI Chatbot**

Create a chatbot interface that helps Customers understand waste management and recycling.

The AI assistant should be able to:

- Explain different waste categories.
- Suggest suitable waste categories based on user descriptions.
- Explain how plastic, paper, glass, and metal are recycled.
- Explain which waste types the platform accepts.
- Guide Customers through the collection request process.
- Explain the platform's collection process.
- Provide waste reduction tips.
- Answer general recycling-related questions.

## **7.2 Backend Requirements**

- Configure the AI API on the Express backend.
- Create a dedicated AI API endpoint.
- Keep the API key in environment variables.
- Create a suitable system instruction for the AI assistant.
- Handle API errors.
- Handle loading and response states.

## **7.3 Frontend Requirements**

- Create a chatbot interface.
- Display user messages.
- Display AI responses.
- Show a loading indicator.
- Display appropriate error messages.
- Allow users to send multiple messages.

**Important:**

The AI must not invent collection records, payment information, or platform statistics.

For this assignment, a general recycling assistant is sufficient. AI image classification, image generation, and advanced AI automation are optional and not required.

---

# **8\. Additional Requirements**

These requirements are submission expectations and are not separately graded.

## **8.1 Loading States**

Implement appropriate loading states for:

- Initial application loading.
- Dashboard data loading.
- Table data loading.
- Form submission.
- Image upload.
- Payment processing.
- AI responses.

Use skeleton loaders or suitable loading animations.

## **8.2 Error Pages**

Create:

- Custom 404 page.
- Custom 500 error page.
- Unauthorized access page.
- Access denied page.

Display clear and user-friendly error messages.

## **8.3 In-App Notifications**

Implement basic in-app notifications.

Examples:

- New collection request.
- Request approved.
- Request rejected.
- Pickup scheduled.
- Waste collected.
- Payment completed.
- Recycling completed.

Store notifications in MongoDB and associate each notification with the correct user.

Real-time WebSocket notifications are not required. Fetching notifications through normal APIs is sufficient.

## **8.4 Image Upload**

Use Cloudinary or another suitable image hosting service.

Support image uploads for:

- Waste category images.
- Customer profile images.
- Operator profile images.
- Waste images.
- Collection proof images.

Image upload should be optional except for waste category images.

Validate image file type and size.

## **8.5 Form Validation**

Use proper validation for:

- Registration.
- Login.
- Collection requests.
- Category creation.
- Pricing management.
- Operator creation.
- Recycling records.
- Payment information.

Validate data on both frontend and backend.

## **8.6 Responsive Design**

All pages must work properly on:

- Mobile.
- Tablet.
- Desktop.

Avoid horizontal scrolling and broken layouts.

---

# **9\. Challenge Requirements**

## **Challenge 1: Advanced Search, Sorting, Filtering and Pagination**

Implement advanced search functionality for relevant Admin and Operator pages.

## **Challenge 2: Advanced JWT Verification and Resource Ownership**

Implement secure JWT verification and role-based middleware in Express.

## **Challenge 3: Advanced MongoDB Aggregation**

Implement advanced MongoDB aggregation pipelines for the dashboard.

Requirements:

- Total collected waste by category.
- Total recyclable and non-recyclable waste.
- Monthly waste collection statistics.
- Monthly revenue.
- Area-wise collection statistics.
- Recycling center performance.
- Collection request status distribution.

All statistics must be generated from actual database records.

## **Challenge 4: Advanced Payment and Processing Validation**

Implement additional validation for payment and recycling operations.

Requirements:

- Prevent duplicate successful payments.
- Prevent duplicate transaction processing.
- Verify transaction details with the payment gateway.
- Validate actual collected quantities.

---

# **10\. Tech Stack**

## **Frontend**

- Next.js (App Router).
- TypeScript or JavaScript.
- ShadCN UI / DaisyUI / HeroUI.
- Tailwind CSS.
- Framer Motion / Motion.

## **Authentication and Authorization**

- Better Auth.
- MongoDB Adapter.
- JWT integration.
- Role-Based Access Control.

## **Backend**

- Node.js.
- Express.js.
- TypeScript or JavaScript.
- MongoDB.
- Mongoose.

## **Payment Gateway**

Choose ONE:

- SSLCommerz.
- Stripe.

## **AI Integration**

- Google Gemini API or another suitable AI API.

## **Additional Tools**

- Cloudinary for image uploads.
- Recharts for charts.
- React Hook Form and Zod for validation (optional).
- Git and GitHub.

---

# **11\. UI Design Requirements**

## **General UI Requirements**

**Unique Design:** Create a unique and professional website related to environmental protection, waste management, and recycling.

Requirements:

- Maintain consistent heading fonts, sizes, and colors.
- Keep paragraph spacing balanced.
- Use readable font sizes.
- Maintain uniform image sizes.
- Use consistent button styles.
- Ensure proper spacing and alignment.
- Use equal-sized cards in similar sections.
- Use suitable icons and illustrations.
- Implement subtle animations.
- Use the latest X logo instead of the old Twitter bird if X is included.

## **Dashboard UI Requirements**

- Responsive sidebar.
- Consistent color theme.
- Full-width dashboard content.
- Summary cards.
- Charts and graphs.
- Tables with pagination.
- Search and filter controls.
- User profile section.
- Notification interface.
- Confirmation dialogs for destructive actions.

## **Responsiveness**

The entire application must work properly on:

- Mobile devices.
- Tablets.
- Desktop screens.

---

# **1\. Final Submission Requirements**

Must submit:

1. Live frontend URL.
2. Live backend URL.
3. GitHub repository URL.
4. Admin demo credentials.
5. Operator demo credentials.
6. Customer demo credentials.
