import type { Exercise } from '../types/exercise';
import step1Img from '../assets/step-1.jpg';
import step2Img from '../assets/step-2.jpg';
import step3Img from '../assets/step-3.jpg';
import heroSculptureImg from '../assets/hero-sculpture.jpg';

export const EXERCISES: Exercise[] = [
  {
    id: 'squat',
    name: 'Bodyweight Squat',
    shortName: 'Squat',
    category: 'Lower body',
    tags: ['Lower body', 'Beginner'],
    difficulty: 'Beginner',
    durationMinutes: 4,
    defaultReps: 12,
    targetArea: 'Lower body',
    description:
      'Stand with feet shoulder-width apart, lower your hips with control, and return to standing. Kaivalya tracks knee alignment, hip depth, and rep timing in real time.',
    imageUrl: step1Img,
    tips: ['Keep feet stable', 'Keep knees aligned', 'Move at a controlled pace'],
    steps: [
      { title: '1. Start', description: 'Feet flat, chest upright, weight balanced.' },
      { title: '2. Lower', description: 'Hips back, knees aligned over toes.' },
      { title: '3. Return', description: 'Press through heels to stand tall.' },
    ],
    trackingSupported: true,
  },
  {
    id: 'bridge',
    name: 'Glute Bridge',
    shortName: 'Bridge',
    category: 'Core',
    tags: ['Core', 'Beginner'],
    difficulty: 'Beginner',
    durationMinutes: 5,
    defaultReps: 15,
    targetArea: 'Core & glutes',
    description:
      'Builds hip stability and posterior chain control while lying flat with knees bent. Coming soon with full landmark tracking.',
    imageUrl: step2Img,
    tips: ['Keep shoulders relaxed', 'Press through both heels', 'Pause briefly at the top'],
    steps: [
      { title: '1. Set up', description: 'Lie on your back with knees bent.' },
      { title: '2. Lift', description: 'Raise hips until torso forms a smooth line.' },
      { title: '3. Lower', description: 'Roll slowly back to the mat.' },
    ],
    trackingSupported: false,
  },
  {
    id: 'straight-leg-raise',
    name: 'Straight Leg Raise',
    shortName: 'Straight Leg Raise',
    category: 'Mobility',
    tags: ['Mobility', 'Beginner'],
    difficulty: 'Beginner',
    durationMinutes: 4,
    defaultReps: 10,
    targetArea: 'Mobility',
    description:
      'Controlled leg elevation focusing on steady tempo and hip alignment. Coming soon with dedicated tracking.',
    imageUrl: step3Img,
    tips: ['Keep supporting knee bent', 'Move steadily without swinging', 'Keep toes pointed softly up'],
    steps: [
      { title: '1. Start', description: 'Extend one leg flat on the mat.' },
      { title: '2. Raise', description: 'Lift straight leg smoothly to knee height.' },
      { title: '3. Lower', description: 'Return slowly with control.' },
    ],
    trackingSupported: false,
  },
  {
    id: 'lunge',
    name: 'Forward Lunge',
    shortName: 'Lunge',
    category: 'Lower body',
    tags: ['Lower body'],
    difficulty: 'Intermediate',
    durationMinutes: 6,
    defaultReps: 12,
    targetArea: 'Lower body',
    description:
      'Single-leg stability movement focusing on front-knee tracking and upright posture. Coming soon with full tracking.',
    imageUrl: heroSculptureImg,
    tips: ['Keep chest upright', 'Track front knee over toes', 'Step back steadily'],
    steps: [
      { title: '1. Step', description: 'Step forward into a balanced split stance.' },
      { title: '2. Lower', description: 'Lower back knee toward the floor.' },
      { title: '3. Return', description: 'Push through front heel to stand.' },
    ],
    trackingSupported: false,
  },
  {
    id: 'side-leg-raise',
    name: 'Side Leg Raise',
    shortName: 'Side Leg Raise',
    category: 'Mobility',
    tags: ['Mobility', 'Core', 'Beginner'],
    difficulty: 'Beginner',
    durationMinutes: 4,
    defaultReps: 12,
    targetArea: 'Mobility & core',
    description:
      'Lateral hip control movement encouraging steady trunk posture. Coming soon with dedicated tracking.',
    imageUrl: step1Img,
    tips: ['Keep hips stacked', 'Avoid leaning your torso', 'Move slowly on the way down'],
    steps: [
      { title: '1. Align', description: 'Lie on your side in a straight line.' },
      { title: '2. Lift', description: 'Raise top leg smoothly upward.' },
      { title: '3. Lower', description: 'Return slowly without resting completely.' },
    ],
    trackingSupported: false,
  },
  {
    id: 'wall-sit',
    name: 'Wall Sit',
    shortName: 'Wall Sit',
    category: 'Lower body',
    tags: ['Lower body', 'Core', 'Beginner'],
    difficulty: 'Beginner',
    durationMinutes: 3,
    defaultReps: 3,
    targetArea: 'Lower body',
    description:
      'Isometric hold encouraging comfortable knee angle and steady breathing. Coming soon with timer-based pose tracking.',
    imageUrl: step3Img,
    tips: ['Keep back resting against the wall', 'Distribute weight evenly', 'Breathe calmly throughout'],
    steps: [
      { title: '1. Position', description: 'Lean back against a smooth wall.' },
      { title: '2. Slide', description: 'Lower until knees reach a comfortable bend.' },
      { title: '3. Hold', description: 'Maintain steady posture and breathing.' },
    ],
    trackingSupported: false,
  },
];

export function getExerciseById(id: string | undefined): Exercise {
  return EXERCISES.find((e) => e.id === id) ?? EXERCISES[0];
}
