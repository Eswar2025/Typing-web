import { button, el, image, replayAnimation, showHint, svg } from './dom.js';
import { getStageStar, isStageOpen, stageNumber } from './scoring.js';
import { createStar, describeStar } from './starsView.js';

const WIDTH = 540;
const HEIGHT = 88;
/** One winding piece of path per stage, each ending at that stage's chest. */
const PIECES = [
  'M0 46 C26 14 58 14 90 32',
  'M90 32 C140 80 210 -14 270 34',
  'M270 34 C330 82 400 -12 450 32',
];

/** The three stages of a level as chests on a small treasure path. */
export function createStageTrail({ chapters, chapter, topicIndex, progress, onRestart, onOpenStage }) {
  const trail = el('ol', 'stops');
  const path = svg('svg', {
    class: 'stops__path',
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  const pathHolder = el('li', 'stops__holder');
  pathHolder.setAttribute('role', 'presentation');
  pathHolder.appendChild(path);
  trail.appendChild(pathHolder);

  chapter.topics.forEach((topic, index) => {
    const star = getStageStar(progress, topic.id);
    const open = isStageOpen(chapters, chapter, index, progress);
    path.appendChild(svg('path', { class: open ? 'stops__walked' : 'stops__ahead', d: PIECES[index] }));

    const item = el('li', `stop stop--${star > 0 ? 'passed' : open ? 'open' : 'locked'}`);
    const stop = button('stop__button', '', () => {
      if (index === topicIndex) onRestart();
      else if (open) onOpenStage(index);
      else {
        replayAnimation(item, 'is-refused');
        showHint(item, `Pass ${stageNumber(chapter, index - 1)} first`);
      }
    });
    const text = `${stageNumber(chapter, index)} ${topic.label}`;
    const name = el('span', 'stop__name', text);
    if (open) name.appendChild(createStar(star));
    stop.append(image(`assets/chest-${star > 0 ? 'open' : 'closed'}.webp`), name);
    stop.setAttribute('aria-label', `${text}, ${open ? describeStar(star) : 'locked'}`);
    if (index === topicIndex) stop.setAttribute('aria-current', 'step');
    if (!open) stop.setAttribute('aria-disabled', 'true');
    item.appendChild(stop);
    trail.appendChild(item);
  });
  return trail;
}
