/* ============================================================
   FeatureMap — the board, with pointers to what it does.

   The CUAV convention: the product cut out on a plain ground, a dot on
   each feature, and a hairline running out to a caption in the margin.
   It names features rather than ports on purpose — see content.ts.

   SERVER COMPONENT, no JS. Every caption is a real list item in the
   exported HTML, so a crawler reads the features as text rather than as
   pixels in a picture.

   ONE LIST, TWO LAYOUTS. On desktop the <li>s are lifted out of flow and
   placed in the two margins at their point's height; on a phone they fall
   back into a plain list under the board. With motion on, FcMotion turns
   that phone layout into a STEPPER: the board pins, one dot lights at a
   time and its caption shows under the board. No caption is written twice.

   THE GEOMETRY. The stage is STAGE_ASPECT wide, the board fills its
   height and is centred, and the margins start at LABEL_EDGE from either
   side. A leader runs from its dot to the margin, and its length has to be
   stated in STAGE widths while the dot is positioned in BOARD
   coordinates — so the stage is a size container and the leader is sized
   in cqw. Change any constant here and the leaders follow.
   ============================================================ */

import Image from 'next/image';
import type { CSSProperties } from 'react';
import { FEATURES } from './content';
import styles from './fc.module.css';

/* public/images/fc/fc-top-cut.webp */
const BOARD = { src: '/images/fc/fc-top-cut.webp', w: 1119, h: 1823 };
const BOARD_ASPECT = BOARD.w / BOARD.h;

const STAGE_ASPECT = 1.9;
/* The board's width and left edge as fractions of the stage width. */
const BOARD_W = BOARD_ASPECT / STAGE_ASPECT;
const BOARD_X = (1 - BOARD_W) / 2;
/* Where the captions begin, measured in from each side of the stage, and
   the air left between a leader's end and its caption. */
const LABEL_EDGE = 0.27;
const GAP = 0.012;

export function FeatureMap() {
  return (
    <div
      className={styles.stage}
      data-m="fstage"
      style={
        {
          '--stage-aspect': STAGE_ASPECT,
          '--board-w': `${BOARD_W * 100}%`,
          '--board-x': `${BOARD_X * 100}%`,
          '--label-edge': `${LABEL_EDGE * 100}%`,
        } as CSSProperties
      }
    >
      <div className={styles.board} data-m="fboard">
        <Image
          src={BOARD.src}
          alt="The DroneAnatomy flight controller from above: a large unified connector at the top, the enclosed flight core in the middle and rows of latching peripheral ports below."
          width={BOARD.w}
          height={BOARD.h}
          className={styles.boardImg}
          sizes="(max-width: 899px) 70vw, 32vw"
        />

        {FEATURES.map((f) => {
          /* The dot's x across the whole stage, then the run from there to
             the near edge of its caption column. */
          const sx = BOARD_X + f.bx * BOARD_W;
          const len = f.side === 'left' ? sx - LABEL_EDGE - GAP : 1 - LABEL_EDGE - GAP - sx;
          return (
            <span
              key={f.title}
              aria-hidden="true"
              data-m="fdot"
              className={`${styles.dot} ${f.side === 'left' ? styles.toLeft : styles.toRight}`}
              style={
                {
                  left: `${f.bx * 100}%`,
                  top: `${f.by * 100}%`,
                  '--len': len,
                } as CSSProperties
              }
            />
          );
        })}
      </div>

      <ul className={styles.labels}>
        {FEATURES.map((f) => (
          <li
            key={f.title}
            data-m="flabel"
            data-side={f.side}
            className={`${styles.label} ${f.side === 'left' ? styles.labelLeft : styles.labelRight}`}
            style={{ top: `${f.by * 100}%` }}
          >
            <h3 className={styles.labelTitle}>{f.title}</h3>
            <p className={styles.labelBody} data-m="flabel-body">{f.body}</p>
          </li>
        ))}
      </ul>

      {/* Phones only, and only once FcMotion has turned the stage into a
          stepper: how far through the five you are. */}
      <span className={styles.stepProgress} aria-hidden="true">
        <span className={styles.stepProgressBar} data-m="fprogress" />
      </span>
    </div>
  );
}
