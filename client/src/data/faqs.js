import { policyConfig as policy } from './policies.js';

const faqs = [
  {
    question: 'Where does ALLAVANCHY ship?',
    answer: `ALLAVANCHY ships domestically and internationally to ${policy.internationalRegions}. Shipping charges are shown at checkout. See our Shipping Policy for full details.`,
  },
  {
    question: 'How long does delivery take?',
    answer: `Orders are processed within ${policy.processingTime} and you will receive tracking details once your order ships. International delivery usually takes ${policy.internationalDelivery}, depending on the destination and customs clearance. Pre-orders and limited releases ship once stock is ready.`,
  },
  {
    question: 'Can I return an item?',
    answer: `Yes. You have ${policy.returnWindow} from the date you received your item to request a return. Items must be unused, unworn, and in their original packaging with all tags attached. Email ${policy.supportEmail} with your order number to start a return. See our Return Policy for full details.`,
  },
  {
    question: 'How do I choose my size?',
    answer:
      'Each product page includes available sizing. For tailored pieces, choose your usual size for a precise fit or size up for a relaxed silhouette.',
  },
  {
    question: 'Will sold-out pieces return?',
    answer:
      'Some core styles may be restocked. Limited drops are produced in smaller runs and may not return once sold out.',
  },
  {
    question: 'How should I care for ALLAVANCHY pieces?',
    answer:
      'Follow the care label inside each garment. Tailored and silk pieces should be professionally cleaned to preserve shape and finish.',
  },
];

export default faqs;
