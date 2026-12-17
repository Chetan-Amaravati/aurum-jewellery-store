import { useParams } from 'react-router-dom'

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    paragraphs: ['Aurum collects account, order and support information only to provide and improve the store.', 'Payment card details are processed by the payment provider and are not stored by Aurum.', 'For privacy requests, contact concierge@aurumjewels.in.'],
  },
  terms: {
    title: 'Terms of Service',
    paragraphs: ['By using Aurum, you agree to provide accurate account and order information.', 'Product availability, pricing and fulfilment are subject to confirmation.', 'Questions or disputes may be directed to concierge@aurumjewels.in.'],
  },
  shipping: {
    title: 'Shipping Policy',
    paragraphs: ['Orders are prepared after payment confirmation and shipped to the supplied delivery address.', 'Delivery estimates vary by location and carrier.', 'Contact customer care for courier and tracking questions.'],
  },
  returns: {
    title: 'Returns and Refunds',
    paragraphs: ['Eligibility for returns depends on the product, hygienic restrictions and applicable certification requirements.', 'Damaged or incorrect items should be reported promptly with order details and photos.', 'Approved refunds are processed using the original payment method.'],
  },
  contact: {
    title: 'Contact Aurum',
    paragraphs: ['Email: concierge@aurumjewels.in', 'Address: Basaveshwaranagar, Bengaluru', 'Customer-care hours and response estimates should be confirmed in-store or by email.'],
  },
}

export default function PolicyPage() {
  const { policy } = useParams()
  const content = POLICIES[policy] || POLICIES.privacy
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-4xl text-maroon">{content.title}</h1>
      <div className="mt-6 space-y-4 text-neutral-700">
        {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
    </section>
  )
}
