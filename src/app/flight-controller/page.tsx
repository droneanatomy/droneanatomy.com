/* ============================================================
   /flight-controller — the made-in-India flight controller, and the
   type certification work that comes with it.

   The page is an argument in five beats, each on the ground the site
   already uses for that kind of beat:

     hero          dark, a photograph, the one claim
     the board     cream, the CUAV-style feature diagram, pinned and
                   annotated as you scroll
     made in India dark, why it matters that it is made here
     certification cream, what we do for you, as a list
     customised    dark, how an engagement runs, in four steps

   then a plain contact section (FcContact) on cream. Not the homepage's
   video enquiry section, by request; it opens the same enquiry form.

   SIZED TO A SCREEN. Every section is meant to fit one desktop viewport:
   section heads are two columns (title left, lede right) rather than a
   tall stack, and titles are set at the site's section scale, not its
   hero scale.

   MOTION lives in FcMotion, which wraps the page. Everything here is
   server-rendered and fully visible without it; the data-m attributes
   are only hooks it looks for. See FcMotion for what each one does.

   Cream sections carry data-chrome="ink" so the header turns dark while
   they are behind it — see useChromeTone.
   ============================================================ */

import Image from 'next/image';
import { pageMeta, SITE_NAME, SITE_URL } from '@/app/site';
import { FcContact } from './FcContact';
import { FcMotion } from './FcMotion';
import { FeatureMap } from './FeatureMap';
import { FC, INDIA_POINTS, CERT_SERVICES, STEPS } from './content';
import styles from './fc.module.css';

export const metadata = pageMeta({
  path: FC.path,
  title: 'Made in India Flight Controller',
  description: FC.summary,
});

/* Same guard as P10Facts: JSON in a <script> ends at the first
   "</script>" whatever JSON thinks. */
function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

/* One section head, two columns. The title on the left, the lede
   on the right — which is what uses the right half of the measure. */
function Head({ id, title, lede }: { id: string; title: string; lede: string }) {
  return (
    <header className={styles.head}>
      <div>
        <h2 id={id} className={styles.title} data-m="split">
          {title}
        </h2>
      </div>
      <p className={styles.lede} data-m="reveal">{lede}</p>
    </header>
  );
}

export default function FlightControllerPage() {
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: FC.longName,
    brand: { '@type': 'Brand', name: SITE_NAME },
    category: 'UAV flight controller',
    description: FC.summary,
    image: [`${SITE_URL}/images/fc/fc-float.webp`, `${SITE_URL}/images/fc/fc-top-cut.webp`],
    countryOfOrigin: { '@type': 'Country', name: 'India' },
    url: `${SITE_URL}${FC.path}`,
  };

  return (
    <FcMotion className={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(product)} />

      {/* ---- hero ---------------------------------------------------- */}
      {/* THE BOARD, FLOATING. On cream, because a grounded shadow needs a
          light floor to land on. Four layers, back to front: the light
          from the top left, the product's name set huge, the shadow on
          the floor, the board itself with a sheen that passes over it.
          The bob and the sheen are CSS (they run forever and need no
          scroll); FcMotion adds the entrance and the scroll drift. */}
      <section className={styles.hero} data-chrome="ink" aria-labelledby="fc-title" data-m="hero">
        <div className={styles.heroLight} aria-hidden="true" />

        <div className={styles.heroStage}>
          <p className={styles.heroMark} aria-hidden="true" data-m="hero-name">
            {FC.mark}
          </p>

          <div className={styles.heroFloatWrap} data-m="hero-float">
            <div className={styles.heroShadow} aria-hidden="true" />
            <div className={styles.heroFloat}>
              <Image
                src="/images/fc/fc-float.webp"
                alt="The DroneAnatomy flight controller at an angle: the enclosed flight core, rows of latching ports and the unified connector."
                width={2086}
                height={1644}
                priority
                sizes="(max-width: 899px) 86vw, 48vw"
                className={styles.heroBoard}
              />
              <div className={styles.heroSheen} aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* The page's h1 is kept for search engines and screen readers but
            not shown: the giant name behind the board is the visible title. */}
        <h1 id="fc-title" className="visually-hidden">
          {FC.longName}: a flight controller made in India
        </h1>

        {/* One short line, centred along the foot of the frame. */}
        <div className={styles.heroInner} data-m="hero-copy">
          <p className={styles.heroSub} data-m="up">
            Designed and built in India. Ready for type certification, adapted to your airframe.
          </p>
        </div>

        {/* NOXR's scroll cue, in the same corner (bottom left, on the
            header's gutter), worded for where it takes you: the board. */}
        <a href="#board" className={styles.scrollCue} data-m="up">
          <span className={styles.scrollCueRing} aria-hidden="true">
            &darr;
          </span>
          <span>See the board</span>
        </a>
      </section>

      {/* ---- the board ------------------------------------------------ */}
      <section
        id="board"
        className={`${styles.section} ${styles.cream} ${styles.boardSection}`}
        data-chrome="ink"
        data-m="board"
        aria-labelledby="fc-board"
      >
        <div className={styles.inner}>
          <Head
            id="fc-board"
            title="One board, one connector to the airframe."
            lede="Everything the aircraft needs is in a single enclosed unit. Wiring that would otherwise run to a dozen loose plugs comes through one harness, which is faster to install, harder to get wrong and easier to describe in a certification file."
          />
          <FeatureMap />
        </div>
      </section>

      {/* ---- made in India -------------------------------------------- */}
      <section className={`${styles.section} ${styles.dark} ${styles.india}`} aria-labelledby="fc-india">
        {/* India, very faint, set large and off to one side behind the
            words. The outline follows the Survey of India boundary (Natural
            Earth's India-view dataset), never a hand-drawn shape. */}
        <div className={styles.indiaMap} aria-hidden="true" data-m="india-map" />
        <div className={styles.inner}>
          <Head
            id="fc-india"
            title="Indigenous where it counts."
            lede="Certification looks harder at the flight controller than at any other part of the aircraft. It decides how the aircraft flies, how it fails and what it records. Ours is made here, so every answer about it comes from here too."
          />

          <div className={styles.split}>
            <ul className={styles.points} data-m="group">
              {INDIA_POINTS.map((p) => (
                <li key={p.title} className={styles.point}>
                  <div>
                    <h3 className={styles.pointTitle}>{p.title}</h3>
                    <p className={styles.pointBody}>{p.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className={styles.photo} data-m="parallax">
              <Image
                src="/images/fc/fc-angle.webp"
                alt="The flight controller at an angle, showing the unified connector and the enclosed core."
                width={1600}
                height={1200}
                sizes="(max-width: 899px) 100vw, 45vw"
                className={styles.photoImg}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---- type certification ---------------------------------------- */}
      <section className={`${styles.section} ${styles.cream}`} data-chrome="ink" aria-labelledby="fc-cert">
        <div className={styles.inner}>
          <Head
            id="fc-cert"
            title="We help you get certified, not just airborne."
            lede="Type certification covers the whole aircraft, and much of the evidence it asks for comes from the flight controller. We prepare that part of the file and work through the rest of the process with you."
          />

          <ul className={styles.grid} data-m="group">
            {CERT_SERVICES.map((s) => (
              <li key={s.title} className={styles.cell}>
                <h3 className={styles.cellTitle}>{s.title}</h3>
                <p className={styles.cellBody}>{s.body}</p>
              </li>
            ))}
          </ul>

          <p className={styles.more} data-m="up">
            And more besides. If your programme needs something that is not listed here,{' '}
            <a href="/contact" className={styles.inlineLink}>ask us</a>.
          </p>
        </div>
      </section>

      {/* ---- customised ------------------------------------------------ */}
      {/* The desk photograph is the whole section. The board sits in the
          middle band of the frame, so the words go above it (the head) and
          below it (the steps), each over its own dark fall-off; the board
          itself is left clear. On a phone the photo drops into the flow
          between the two instead. */}
      <section className={`${styles.section} ${styles.dark} ${styles.desk}`} aria-labelledby="fc-custom" data-m="desk">
        <div className={`${styles.inner} ${styles.deskInner}`}>
          <Head
            id="fc-custom"
            title="Built around your aircraft."
            lede="No two airframes wire the same way. We adapt the controller to yours, whether that means firmware, a board revision or a harness, and we write down every change for the certification file."
          />

          <div className={styles.deskBg} aria-hidden="true">
            <div className={styles.deskBgInner} data-m="desk-bg">
              <Image
                src="/images/fc/fc-desk.webp"
                alt=""
                fill
                sizes="100vw"
                className={styles.deskImg}
              />
            </div>
          </div>

          <ol className={`${styles.steps} ${styles.deskSteps}`} data-m="group">
            {STEPS.map((s) => (
              <li key={s.title} className={styles.step}>
                <h3 className={styles.cellTitle}>{s.title}</h3>
                <p className={styles.cellBody}>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FcContact />
    </FcMotion>
  );
}
