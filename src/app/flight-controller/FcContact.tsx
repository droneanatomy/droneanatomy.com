'use client';

/* ============================================================
   FcContact — the page's closing section.

   NOT the homepage's EnquirySection. That one runs a full-screen video
   loop behind its words, and this page asked for a plain close: type on
   the cream ground, the same shape as the sections above it.

   It still opens the SAME EnquiryDialog, so an enquiry from here arrives
   through the same form and endpoint as one from anywhere else on the
   site. As there, the button is a real link to /contact that JavaScript
   intercepts, so it works without JS and modified clicks do the expected
   thing.
   ============================================================ */

import { useState } from 'react';
import { EnquiryDialog } from '@/components/enquiry/EnquiryDialog';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import styles from './fc.module.css';

const EMAIL = 'info@droneanatomy.com';
/* The number the careers page already publishes. */
const WHATSAPP = 'https://wa.me/918130589012';

export function FcContact() {
  const [open, setOpen] = useState(false);

  return (
    <section
      className={`${styles.section} ${styles.cream}`}
      data-chrome="ink"
      aria-labelledby="fc-contact"
    >
      <div className={`${styles.inner} ${styles.contactGrid}`}>
        <div>
          <h2 id="fc-contact" className={styles.title} data-m="split">
            Tell us about your aircraft.
          </h2>
          <p className={styles.lede} data-m="up">
            Send us the airframe, the payload and where you are with certification. An engineer
            will reply, not a sales queue.
          </p>

          <div className={styles.heroActions} data-m="up">
            <PrimaryButton
              href="/contact"
              tone="ink"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                setOpen(true);
              }}
            >
              Start an enquiry
            </PrimaryButton>
          </div>
        </div>

        <dl className={styles.direct} data-m="group">
          <div className={styles.directRow}>
            <dt className={styles.num}>Email</dt>
            <dd>
              <a href={`mailto:${EMAIL}`} className={styles.directLink}>
                {EMAIL}
              </a>
            </dd>
          </div>
          <div className={styles.directRow}>
            <dt className={styles.num}>WhatsApp</dt>
            <dd>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={styles.directLink}>
                +91 81305 89012
              </a>
            </dd>
          </div>
          <div className={styles.directRow}>
            <dt className={styles.num}>Visit</dt>
            <dd className={styles.directText}>Sahibabad, Ghaziabad 201005</dd>
          </div>
        </dl>
      </div>

      <EnquiryDialog open={open} onClose={() => setOpen(false)} />
    </section>
  );
}
