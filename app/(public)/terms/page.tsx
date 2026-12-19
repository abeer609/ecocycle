import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/public/legal-page";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that govern use of the EcoCycle smart waste collection and recycling platform.",
};

const sections: LegalSection[] = [
  {
    heading: "Acceptance of these terms",
    paragraphs: [
      `These Terms & Conditions govern your access to and use of the ${APP_NAME} platform, including its public website, customer dashboard, operator dashboard, admin dashboard, and related services.`,
      "By creating an account or using the platform, you agree to these terms. If you do not agree, please do not use the service.",
    ],
  },
  {
    heading: "Accounts and user roles",
    bullets: [
      "You must provide accurate registration information and keep your account credentials secure.",
      "Public registration creates customer accounts only. Customers cannot assign themselves admin or operator roles.",
      "Operator accounts are created and managed by administrators. Administrators may update, deactivate, or restrict accounts in line with platform rules.",
      "You are responsible for activity carried out through your account. Notify us immediately if you suspect unauthorized access.",
    ],
  },
  {
    heading: "Requesting a collection",
    bullets: [
      "Customers can request collection only for active waste categories and active service areas.",
      "You must provide an accurate pickup address, contact details, and a truthful description of the waste and estimated quantities.",
      "Only waste categories and materials described by the platform may be scheduled. Hazardous, illegal, or misrepresented materials may cause a request to be rejected or cancelled.",
      "Submitting a request does not guarantee acceptance. An administrator reviews each request and may approve, assign an operator, or reject it with a reason.",
    ],
  },
  {
    heading: "Pricing, fees, and payment",
    bullets: [
      "The estimated fee shown on a request is calculated from estimated weights and the category unit prices saved with that request.",
      "After collection, the final fee is calculated by the backend from the actual weights recorded for each category and the same saved unit prices. Operators cannot edit unit prices or enter an arbitrary final amount.",
      "Payments are processed through a third-party payment gateway. A request becomes paid only after server-side verification of the payment.",
      "A failed or cancelled payment does not mark a request as paid, and customers may retry payment while the request remains payable.",
      "The platform prevents more than one successful payment from being recorded for the same collection request.",
    ],
  },
  {
    heading: "Cancellations, rejections, and reassignment",
    bullets: [
      "Customers or administrators may cancel a request while it is in requested, approved, or scheduled status.",
      "Once collection has started, a request can no longer be cancelled directly.",
      "Administrators may reject a request and save a rejection reason, or reassign an operator before collection begins.",
      "Operators schedule pickups, record actual collected weights, and record recycling results only for requests assigned to them.",
    ],
  },
  {
    heading: "Recycling and processing records",
    bullets: [
      "After payment, operators record recyclable and non-recyclable weights for each category. The two recorded shares must equal the actual collected weight for that category.",
      "Where applicable, an active recycling center is selected and processing notes may be saved.",
      "A request can be marked completed once every selected waste category has been processed.",
      "Recycling records are visible to customers and administrators as part of the platform's accountability features.",
    ],
  },
  {
    heading: "Acceptable use",
    bullets: [
      "Do not misuse the platform, attempt to access another user's account or requests, or bypass authentication and role restrictions.",
      "Do not submit false collection requests, spam the service, interfere with operators or administrators, or upload malicious or unlawful content.",
      "Do not attempt to scrape, overload, or disrupt the platform or its APIs.",
    ],
  },
  {
    heading: "Third-party services",
    paragraphs: [
      "The platform relies on third-party services for authentication, image hosting, payment processing, and optional AI-assisted guidance. Your use of those features may also be subject to the relevant provider's terms. AI-generated guidance is general information only and must not be treated as a collection record, payment confirmation, or platform statistic.",
    ],
  },
  {
    heading: "Limitation of liability",
    paragraphs: [
      "The platform is provided on an as-available basis. To the extent permitted by applicable law, EcoCycle is not liable for indirect or consequential losses arising from use of the platform, service interruptions, or third-party gateway failures. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    heading: "Changes and contact",
    paragraphs: [
      "We may update these terms as the platform and its features evolve. Updated terms will be posted on this page with a revised date. Continued use after an update means you accept the revised terms.",
      "Questions about these terms can be sent to hello@ecocycle.com or +880 1700 001000.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      description="These terms describe the rules for using EcoCycle to request, manage, pay for, and process waste collection services."
      lastUpdated="December 19, 2026"
      sections={sections}
    />
  );
}
