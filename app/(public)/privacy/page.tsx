import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/public/legal-page";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How EcoCycle collects, uses, and protects personal information across the platform.",
};

const sections: LegalSection[] = [
  {
    heading: "Overview",
    paragraphs: [
      `${APP_NAME} operates a smart waste collection and recycling platform for customers, operators, and administrators. This Privacy Policy explains what information we collect, why we collect it, and how it is handled when you use our website, dashboards, and related services.`,
      "By creating an account or using the platform, you acknowledge the practices described in this policy.",
    ],
  },
  {
    heading: "Information we collect",
    bullets: [
      "Account information you provide during registration, such as your full name, email address, phone number, password, and optional profile image.",
      "Collection request details, including selected waste categories, estimated and actual weights, pickup addresses, service areas, preferred dates and time slots, instructions, and optional waste or collection-proof images.",
      "Payment records associated with your requests, such as transaction references, amount, payment method, payment status, and gateway response data. We do not store full card numbers or card security codes.",
      "Authentication and session information managed through our authentication provider to keep your account secure.",
      "Basic technical and usage information needed to operate and protect the service, such as error logs and request metadata.",
    ],
  },
  {
    heading: "How we use information",
    bullets: [
      "To create and secure user accounts and route each role to the appropriate dashboard.",
      "To process collection requests, assign operators, record pickup schedules, calculate fees, and record recycling outcomes.",
      "To process payments through our payment gateway provider and maintain accurate payment history.",
      "To send in-app notifications about request approvals, scheduling, collection, payments, and completion.",
      "To maintain platform safety, prevent fraud or unauthorized access, and improve reliability.",
      "To comply with legal obligations and enforce our Terms & Conditions.",
    ],
  },
  {
    heading: "Payments",
    paragraphs: [
      "Online payments are processed through a third-party payment gateway. When you choose to pay, you are directed to the gateway's hosted payment flow. We receive transaction status and reference information from the gateway so we can update your payment history and collection request status.",
      "We do not collect or store payment card details on our servers.",
    ],
  },
  {
    heading: "How information is shared",
    bullets: [
      "Assigned operators receive the pickup and category details needed to schedule and complete your collection.",
      "Administrators can view and manage requests, categories, service areas, operators, and payment status as part of operating the platform.",
      "Recycling centers may receive processing information needed to document recyclable and non-recyclable materials.",
      "Trusted service providers support hosting, authentication, image storage, payments, and platform communication under appropriate safeguards.",
      "We may disclose information when required by law or to protect the rights, safety, and security of users and the platform.",
    ],
  },
  {
    heading: "Data retention and security",
    paragraphs: [
      "We retain account and collection records for as long as needed to provide the service, maintain financial and recycling records, resolve disputes, and meet legal requirements.",
      "Passwords are securely hashed by our authentication system, access to backend APIs is protected by role-based authentication, and data is stored in a managed MongoDB database. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    heading: "Your choices",
    paragraphs: [
      "You can review and update your profile information from your dashboard, except for your email address where account verification rules apply. You can sign out at any time from your browser or device.",
      "To request access, correction, or deletion of your account information, contact us using the details below. We may retain certain records where required for legal, payment, or recycling accountability purposes.",
    ],
  },
  {
    heading: "Contact us",
    paragraphs: [
      "If you have questions about this Privacy Policy or how your information is handled, contact EcoCycle at hello@ecocycle.com or +880 1700 001000.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="This policy describes how EcoCycle handles personal information collected through its website, dashboards, and collection services."
      lastUpdated="December 19, 2026"
      sections={sections}
    />
  );
}
