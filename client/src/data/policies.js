// Shipping and return policy content. Every figure that may change lives in
// policyConfig so the policy pages and the FAQ always quote the same numbers.

export const policyConfig = {
  brand: 'allavanchy',
  supportEmail: 'allavanchycustomersupport@gmail.com',
  lastUpdated: 'December 2026',

  // Returns and refunds
  returnWindow: 'seven days',
  damageReportWindow: '48 hours',
  refundProcessing: '5–10 business days',
  lateRefundAfter: '10 business days',

  // Shipping
  processingTime: '1–3 business days',
  highVolumeExtraTime: '2–4 business days',
  internationalRegions: 'selected countries',
  internationalDelivery: '7–14 business days',
  trackingActivation: '24 hours',
  lostParcelAfter: '7 business days',
};

const c = policyConfig;

export const returnPolicy = {
  path: '/return-policy',
  eyebrow: 'Policies',
  title: 'Return and Refund Policy',
  intro: `Thank you for shopping with ${c.brand}. We want you to be completely satisfied with your purchase. If you are not entirely happy with your order, we are here to help.`,
  sections: [
    {
      heading: 'Return Window',
      paragraphs: [
        `You have ${c.returnWindow} from the date you received your item to request a return. To be eligible for a return:`,
      ],
      bullets: [
        { text: 'The item must be unused, unworn, and in the same condition that you received it.' },
        { text: 'The item must be in its original packaging with all tags, manuals, and accessories intact.' },
        { text: 'You must provide the receipt, order number, or proof of purchase.' },
      ],
    },
    {
      heading: 'How to Initiate a Return',
      paragraphs: ['To start a return, follow these steps:'],
      bullets: [
        {
          label: 'Contact Us',
          text: `Email our support team at ${c.supportEmail} with your order number, the item(s) you wish to return, and the reason for the return.`,
        },
        {
          label: 'Receive Authorization',
          text: 'If your return is accepted, we will send you a Return Merchandise Authorization (RMA) number and instructions on how and where to send your package.',
        },
        {
          label: 'Ship the Item',
          text: 'Pack the item securely and ship it to the provided return address. Items sent back to us without first requesting a return will not be accepted.',
        },
      ],
    },
    {
      heading: 'Return Shipping Costs',
      bullets: [
        {
          label: 'Change of Mind',
          text: 'If you are returning an item because you changed your mind or ordered the wrong size/variant, you will be responsible for paying your own shipping costs for returning the item. Original shipping costs are non-refundable.',
        },
        {
          label: 'Damaged, Defective, or Incorrect Items',
          text: `If you received a damaged, defective, or wrong item, ${c.brand} will cover the return shipping costs and provide a prepaid shipping label.`,
        },
      ],
    },
    {
      heading: 'Damaged or Defective Items',
      paragraphs: [
        `Please inspect your order upon delivery and contact us within ${c.damageReportWindow} if the item is defective, damaged, or if you receive the wrong item, so we can evaluate the issue and make it right via a replacement or full refund.`,
      ],
    },
    {
      heading: 'Exchanges',
      paragraphs: [
        'The fastest way to ensure you get what you want is to return the item you have for a refund, and once the return is accepted, place a separate order for the new item.',
      ],
    },
    {
      heading: 'Refunds',
      paragraphs: [
        'Once we receive and inspect your returned item, we will notify you via email regarding the approval or rejection of your refund.',
      ],
      bullets: [
        {
          label: 'Approved Refunds',
          text: `For security reasons, approved refunds will only be issued back to the original account or payment method used during the initial purchase. Your refund will be processed within ${c.refundProcessing}. Please note that your bank or credit card provider may take additional time to post the refund to your account.`,
        },
        {
          label: 'Partial Refunds',
          text: 'In certain situations, only partial refunds may be granted (e.g., items returned with obvious signs of use, missing parts not due to our error, or items returned outside the standard return window at our discretion).',
        },
      ],
    },
    {
      heading: 'Late or Missing Refunds',
      paragraphs: [`If you haven’t received a refund after ${c.lateRefundAfter}:`],
      bullets: [
        { text: 'Check your bank account or payment statement again.' },
        { text: 'Contact your credit card company or bank, as processing times vary.' },
        {
          text: `If you’ve done both and still have not received your refund, please contact us at ${c.supportEmail}.`,
        },
      ],
    },
    {
      heading: 'Pre-Orders',
      bullets: [
        {
          label: 'Before you pay',
          text: `No payment is taken when you place a pre-order. You may cancel it at any time before paying by emailing ${c.supportEmail} with your order number, and you will not be charged.`,
        },
        {
          label: 'After you pay',
          text: 'Once you have paid for a pre-order, it is treated like any other order and this policy applies in full, with the return window counted from the date you receive your item.',
        },
      ],
    },
    {
      heading: 'Contact Us',
      paragraphs: [
        'If you have any questions about our Return and Refund Policy, please contact us:',
        `Email: ${c.supportEmail}`,
      ],
    },
  ],
};

export const privacyPolicy = {
  path: '/privacy-policy',
  eyebrow: 'Policies',
  title: 'Privacy Policy',
  intro:
    'ALLAVANCHY respects your privacy and is committed to protecting the personal information you share when browsing our collections, creating an account, or purchasing from our online store at allavanchy.com. This Privacy Policy explains what personal data we collect, how we use and safeguard it, and the rights you hold regarding your information. For the purposes of applicable data protection legislation, including South Africa’s Protection of Personal Information Act (POPIA) and the Electronic Communications and Transactions Act (ECTA), ALLAVANCHY acts as the responsible party.',
  sections: [
    {
      heading: '1. Information We Collect',
      paragraphs: [
        'We collect only the personal information reasonably necessary to operate our storefront, fulfill your orders, and provide customer support. Specifically, we collect:',
      ],
      bullets: [
        {
          label: 'Identity and contact details',
          text: 'Your full name, email address, phone number, billing address, and shipping address.',
        },
        {
          label: 'Account information',
          text: 'If you create an account, we store your encrypted login credentials, order history, saved wishlist items, and product preferences.',
        },
        {
          label: 'Transaction information',
          text: 'When you make a purchase, we record order totals, currency, partial payment identifiers, and fulfillment status. Full payment card numbers are processed directly by our third-party payment gateway and are never stored on our servers.',
        },
        {
          label: 'Communications',
          text: 'Records of messages you send through our website contact form, email, or messaging channels.',
        },
        {
          label: 'Technical data',
          text: 'Your IP address, browser type, device identifiers, pages viewed, and cookie preferences.',
        },
      ],
    },
    {
      heading: '2. How We Use Your Information',
      paragraphs: [
        'We process this personal information strictly for defined, lawful purposes grounded in contractual performance, legal obligations, legitimate business interests, or your explicit consent.',
      ],
      bullets: [
        {
          text: 'Your contact, address, and order details are used to fulfill and deliver purchases, manage your account and wishlist, and handle customer service or return requests.',
        },
        {
          text: 'Technical and transaction metadata are processed under our legitimate interest and legal obligations to prevent fraud and maintain website security.',
        },
        {
          text: 'Invoices and financial records are retained to comply with statutory tax and accounting obligations, such as SARS and VAT requirements.',
        },
        {
          text: 'Where you have opted in, we use your name, email address, and purchase preferences to send marketing updates and new collection announcements, always providing an easy opt-out mechanism.',
        },
      ],
    },
    {
      heading: '3. Cookies',
      paragraphs: [
        'Our website uses cookies and similar browser technologies to keep your shopping cart and wishlist functioning, remember your preferences, and analyze site performance. Strictly necessary cookies enable essential features like cart persistence, account authentication, and checkout security, whereas analytics and marketing cookies are used to improve navigation and measure campaigns subject to your consent.',
        'You can manage or disable non-essential cookies at any time through your browser settings or our website’s cookie preference banner.',
      ],
    },
    {
      heading: '4. Sharing Your Information',
      paragraphs: [
        'ALLAVANCHY never sells or rents your personal information to third parties. We share your data only with trusted service providers acting as operators under binding confidentiality and data-protection agreements, including cloud hosting and database infrastructure providers, PCI-DSS-compliant payment gateways, courier and logistics partners, and customer support tools. We may also disclose information to legal or regulatory authorities when required by law, court order, or valid regulatory request.',
        'Because some of our cloud hosting, database, or payment infrastructure providers operate servers outside South Africa, any cross-border data transfers are protected by laws or binding contractual safeguards ensuring an adequate level of protection comparable to POPIA Section 72.',
      ],
    },
    {
      heading: '5. Security and Retention',
      paragraphs: [
        'We protect your personal information using appropriate technical and organizational safeguards, including HTTPS/TLS encryption in transit, encryption at rest, role-based access controls, and regular security updates. In the unlikely event of a security compromise affecting your data, we will notify the Information Regulator and affected individuals as soon as reasonably possible in accordance with POPIA Section 22.',
        'We retain personal information only as long as needed to fulfill its original purpose, maintain your active account, or meet statutory financial retention periods, which are typically five years.',
      ],
    },
    {
      heading: '6. Your Rights',
      paragraphs: [
        'Under applicable privacy laws such as POPIA and the GDPR, you have the right to request access to the personal information we hold about you and to request the correction or deletion of inaccurate or unnecessary records. You may also object to the processing of your data on reasonable grounds, opt out of direct marketing, or withdraw previously granted consent at any time.',
        `You can exercise any of your privacy rights by emailing ${c.supportEmail}. We will verify your identity and respond within 30 days.`,
        'If you are dissatisfied with how we handle your personal data, you have the right to lodge a complaint with the Information Regulator of South Africa via their website or at POPIAComplaints@inforegulator.org.za.',
      ],
    },
    {
      heading: '7. Children and Policy Updates',
      paragraphs: [
        'Our store is intended for adults and does not knowingly collect data from individuals under 18 without parental consent. Any future updates to this policy will be posted on our website with a revised effective date.',
      ],
    },
    {
      heading: '8. Contact Us',
      paragraphs: ['For any enquiries about this Privacy Policy, please contact us:', `Email: ${c.supportEmail}`],
    },
  ],
};

export const shippingPolicy = {
  path: '/shipping-policy',
  eyebrow: 'Policies',
  title: 'Shipping Policy',
  intro: `Thank you for shopping with ${c.brand}. All orders are processed and dispatched according to the terms below.`,
  sections: [
    {
      heading: '1. Order Processing Time',
      bullets: [
        {
          label: 'Standard Orders',
          text: `All orders are processed within ${c.processingTime} (excluding weekends and public holidays) after receiving your order confirmation email. You will receive a separate notification with tracking details once your order has shipped.`,
        },
        {
          label: 'Pre-Orders',
          text: 'If your order includes a pre-order item, your order will be dispatched once production is complete and stock becomes available. Estimated dispatch windows are listed on the respective product page and in your reservation confirmation email.',
        },
        {
          label: 'High-Volume Periods',
          text: `During new collection launches, seasonal sales, or holidays, processing times may extend by an additional ${c.highVolumeExtraTime}.`,
        },
      ],
    },
    {
      heading: '2. Domestic Shipping Rates & Delivery Estimates',
      paragraphs: ['Shipping charges for your order are shown at checkout before you pay.'],
    },
    {
      heading: '3. International Shipping',
      paragraphs: [`We offer international shipping to ${c.internationalRegions}.`],
      bullets: [
        {
          label: 'Estimated Delivery Time',
          text: `${c.internationalDelivery}, depending on the destination country and customs clearance.`,
        },
        {
          label: 'Shipping Rates',
          text: 'Shown at checkout based on package weight, dimensions, and destination.',
        },
        {
          label: 'Customs, Duties, and Taxes',
          text: `Your order may be subject to import duties, value-added tax (VAT), and customs fees levied once a shipment reaches your destination country. ${c.brand} is not responsible for these charges; all customs duties and taxes are the responsibility of the customer.`,
        },
      ],
    },
    {
      heading: '4. Shipment Confirmation & Order Tracking',
      paragraphs: [
        `Once your order has shipped, you will receive an email confirmation containing your tracking number(s) and a direct link to track your parcel. Tracking details may take up to ${c.trackingActivation} to become active after dispatch.`,
      ],
    },
    {
      heading: '5. Delivery & Address Accuracy',
      bullets: [
        {
          label: 'Signature Requirement',
          text: 'For security purposes, high-value orders may require a signature upon delivery.',
        },
        {
          label: 'Address Changes',
          text: `Please ensure your shipping address is accurate before completing your purchase. If you need to update your delivery address, contact us immediately at ${c.supportEmail}. Once an order has been handed over to the courier, address changes cannot be guaranteed and may incur re-routing fees.`,
        },
        {
          label: 'Failed Deliveries',
          text: 'If a package is returned to us due to an incorrect address provided at checkout or repeated failed delivery attempts, the customer will be responsible for re-shipping costs.',
        },
      ],
    },
    {
      heading: '6. Damaged or Lost Packages',
      bullets: [
        {
          label: 'Damaged in Transit',
          text: `If your order arrives damaged, please photograph the outer packaging and the item(s) immediately and contact us within ${c.damageReportWindow} of delivery at ${c.supportEmail} with your order number.`,
        },
        {
          label: 'Lost Shipments',
          text: `If your tracking status shows no movement for more than ${c.lostParcelAfter} or indicates delivered without receipt, please reach out to our support team so we can lodge an investigation with the courier.`,
        },
      ],
    },
    {
      heading: '7. Pre-Order Terms',
      paragraphs: [
        'While we are preparing our stock, items may be available to pre-order. The following applies to pre-orders:',
      ],
      bullets: [
        {
          label: 'Reserving',
          text: 'Placing a pre-order secures your items. No payment is taken at this stage, and you will receive an email confirming your reservation.',
        },
        {
          label: 'Price',
          text: 'The prices, shipping, and taxes shown when you place your pre-order are the amounts you will pay.',
        },
        {
          label: 'Payment',
          text: 'When your order is ready, we will email you a link to pay. Sign in to your account, open My Orders, and choose Pay Now. Your order is processed and dispatched only once payment has been received.',
        },
        {
          label: 'Unpaid Pre-Orders',
          text: 'If we do not receive payment after sending your payment link, we may contact you and, if we still hear nothing, release your reservation.',
        },
        {
          label: 'Cancelling',
          text: `You may cancel a pre-order at any time before paying by emailing ${c.supportEmail} with your order number. You will not be charged.`,
        },
        {
          label: 'Timing',
          text: 'Estimated dispatch windows are shown on the site and in your confirmation email. They are estimates and may change as production progresses; we will keep you informed.',
        },
      ],
    },
    {
      heading: '8. Contact Us',
      paragraphs: ['If you have any questions about your shipment or our shipping options, please contact us:'],
      bullets: [{ label: 'Email', text: c.supportEmail }],
    },
  ],
};
