/* ============================================================
   FLIGHT CONTROLLER — everything the page says, in one file.

   Same rule as the P10 Pro's spec.ts: the page states no fact of its own.
   Copy changes happen here, and the page, the structured data and
   llms.txt all read from it.

   NO SPEC TABLE, on purpose. There is no published sheet for this board
   yet, and a table of guessed numbers on our own domain is worse than no
   table. The diagram names FEATURES, not ports — which connector carries
   what is deliberately not drawn, because that is the part a customer
   integration changes.

   DRAFT COPY. The feature captions were written from the photographs
   (what is visibly there: one large connector, an enclosed core, side
   indicators, latching connectors, a two-piece housing). Engineering
   should confirm each line before it is promoted anywhere else.
   ============================================================ */

export const FC = {
  /* No model name has been given. Every place the page names the board
     reads this, so naming it later is a one-line change. */
  name: 'Flight Controller',
  longName: 'DroneAnatomy Flight Controller',
  /* PLACEHOLDER — the giant word behind the floating board in the hero.
     Not a real model name; swap for the product's name when it has one.
     Short names (four to six characters) fill the width best. */
  mark: 'DA-FC',
  path: '/flight-controller',
  summary:
    'A flight controller designed and built in India, supplied with the documentation and engineering support to take your aircraft through DGCA type certification, and adapted to your airframe.',
};

/* ---- the feature diagram -------------------------------------------

   bx / by are the feature's position ON THE BOARD PHOTO, as fractions of
   public/images/fc/fc-top-cut.webp (1119 x 1823). Measured off the image,
   so re-measure if that file is regenerated with a different crop.

   side is which column the label sits in on desktop. Labels sit at the
   same height as their point, so every leader is a straight horizontal
   line; keep points on one side far enough apart vertically that two
   labels do not overlap (about 0.2 of the board's height). */
export type Feature = {
  title: string;
  body: string;
  bx: number;
  by: number;
  side: 'left' | 'right';
};

export const FEATURES: Feature[] = [
  {
    title: 'Unified connector',
    body: 'Power, motors and peripherals come through one harness. Fitting or swapping the controller means one plug, not twenty.',
    bx: 0.5,
    by: 0.075,
    side: 'left',
  },
  {
    title: 'Enclosed flight core',
    body: 'Processor and sensors sit in a sealed module of their own, held at four points above the I/O board.',
    bx: 0.62,
    by: 0.36,
    side: 'right',
  },
  {
    title: 'Status indicators',
    body: 'Readable from either side of the board, so the aircraft’s state shows without opening a canopy.',
    bx: 0.13,
    by: 0.49,
    side: 'left',
  },
  {
    title: 'Latching peripheral ports',
    body: 'Locking connectors for GNSS, telemetry, payloads and sensors that stay seated under vibration.',
    bx: 0.8,
    by: 0.83,
    side: 'right',
  },
  {
    title: 'Two-piece housing',
    body: 'The electronics are fully enclosed, with dust, handling and cable strain kept on the outside.',
    bx: 0.075,
    by: 0.86,
    side: 'left',
  },
];

/* ---- made in India -------------------------------------------------- */

export const INDIA_POINTS = [
  {
    title: 'Designed here',
    body: 'Hardware and firmware come from our own engineering team, so every behaviour on the board has an owner you can talk to.',
  },
  {
    title: 'Built here',
    body: 'Assembled and tested in India, with the sourcing written down. Type certification asks where the parts come from, so you will need that record.',
  },
  {
    title: 'Supported here',
    body: 'Engineers in Ghaziabad, in your time zone. A question about your integration reaches the people who wrote the firmware.',
  },
];

/* ---- type certification -------------------------------------------

   "Help, but not limited to" — the list is what we lead with, and the
   closing line says it is not the whole offer. */
export const CERT_SERVICES = [
  {
    title: 'DGCA / QCI paperwork',
    body: 'The controller’s part of the type certification file, prepared and kept in the format the certifying body expects.',
  },
  {
    title: 'Test reports',
    body: 'Bench and flight test evidence for the controller and for the integrated aircraft.',
  },
  {
    title: 'Airframe integration',
    body: 'Mounting, wiring, tuning and first flights on your aircraft, done with your team.',
  },
  {
    title: 'Custom firmware',
    body: 'Flight modes, failsafes, payload logic and parameters written for your mission.',
  },
  {
    title: 'Custom boards',
    body: 'A board revised to your size, I/O and power needs, and built on the same proven core.',
  },
  {
    title: 'Custom connectors',
    body: 'A pinout and harness made for your aircraft, so the unified connector fits your wiring.',
  },
];

/* ---- customisation: how an engagement runs ------------------------- */

export const STEPS = [
  {
    title: 'Brief',
    body: 'Tell us the aircraft, the payload, the mission and the category you are certifying in.',
  },
  {
    title: 'Adapt',
    body: 'We change the firmware, the board or the harness, whichever the brief needs, and agree the scope in writing.',
  },
  {
    title: 'Validate',
    body: 'Bench tests, then flights on your airframe. Every result is written up as a report you keep.',
  },
  {
    title: 'Certify',
    body: 'We support the submission with documents, answers and retests until the certificate is issued.',
  },
];
