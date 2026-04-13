import { Modal } from './Modal'

type Kind = 'terms' | 'privacy'

type Props = {
  kind: Kind | null
  onClose: () => void
}

const CONTENT: Record<Kind, { title: string; body: string[] }> = {
  terms: {
    title: 'Terms of Service',
    body: [
      'Welcome to DealersAutoCenter. By creating an account, you agree to these terms. This is placeholder copy — the real document would be drafted by our legal team.',
      'You confirm that you are at least 18 years old, that the information you provide is accurate, and that you will not use the service to harass other members or misrepresent vehicles.',
      'We reserve the right to suspend accounts that violate these terms. We also reserve the right to update this document from time to time; continued use of the service means you accept the updated version.',
      'If any part of this feels wrong for your situation, reply to the email that created your account and a human will get back to you within 2 business days.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    body: [
      'We only collect the information you voluntarily share with us: your name, email, phone number, saved cars, and price-alert preferences. We do not sell this data to third parties.',
      'Your email address is used for the one confirmation email after signup, plus any price alerts you explicitly enable. You can unsubscribe from alerts at any time from the dashboard.',
      'We use industry-standard encryption for data in transit (HTTPS) and at rest. Payment details — if you ever add a card for a deposit — are handled by our PCI-DSS compliant processor and never touch our servers.',
      'Under applicable data-protection laws you can request a copy of your data, ask us to correct it, or ask us to delete it. Email privacy@dealersautocenter.example to make any of those requests.',
    ],
  },
}

export function LegalModal({ kind, onClose }: Props) {
  const content = kind ? CONTENT[kind] : null
  return (
    <Modal
      open={Boolean(kind)}
      onClose={onClose}
      size="lg"
      title={content?.title ?? ''}
      description="Placeholder text — not legally binding."
      footer={
        <button type="button" onClick={onClose} className="btn-primary">
          I understand
        </button>
      }
    >
      <div className="flex flex-col gap-4 text-sm leading-relaxed text-ink-200">
        {content?.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </Modal>
  )
}
