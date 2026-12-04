import type { NewInjury } from '@/lib/types';

/**
 * Starter injuries, inserted only when the injuries table is empty.
 * General education, not medical advice. Review and edit before relying on them.
 */
export const SEED_INJURIES: NewInjury[] = [
  {
    name: 'Lateral Ankle Sprain',
    summary:
      'A stretch or tear of the ligaments on the outside of the ankle, usually from rolling the foot inward.',
    symptoms:
      'Pain and swelling on the outside of the ankle, bruising, tenderness to touch, pain when walking or turning the foot inward, feeling of instability.',
    causes:
      'Landing on another player’s foot, stepping on uneven ground, fast changes of direction, previous ankle sprains, weak ankle and hip muscles.',
    redFlags:
      'Unable to take four steps right after the injury or now, bone tenderness at the back edge or tip of either ankle bone, numbness, a deformed-looking ankle, or swelling that keeps getting worse after 48 hours.',
    rehab: [
      {
        title: 'Protect (days 0–3)',
        goal: 'Control pain and swelling while keeping gentle motion.',
        exercises: ['Elevation and compression', 'Ankle alphabet / ankle circles', 'Walk as pain allows (brace if needed)'],
      },
      {
        title: 'Restore (days 3–14)',
        goal: 'Regain full range of motion and basic strength.',
        exercises: ['Resistance-band ankle in/out/up/down', 'Calf raises', 'Single-leg balance (eyes open, then closed)'],
      },
      {
        title: 'Return to sport (weeks 2–6)',
        goal: 'Rebuild power, agility and confidence.',
        exercises: ['Single-leg hops', 'Lateral bounds', 'Cutting and change-of-direction drills', 'Sport-specific drills'],
      },
    ],
    prevention:
      'Keep up balance training (single-leg work) year-round, strengthen calves and hips, brace or tape for the first season after a sprain, wear supportive shoes for court sports.',
    sports: ['Basketball', 'Volleyball', 'Soccer', 'Football', 'Trail running', 'Tennis'],
    bodyParts: ['ankle'],
  },
  {
    name: 'Hamstring Strain',
    summary:
      'A tear in one or more of the hamstring muscles at the back of the thigh, often during sprinting.',
    symptoms:
      'Sudden sharp pain in the back of the thigh, sometimes a "pop", pain when bending the knee or stretching the leg, bruising, weakness when sprinting.',
    causes:
      'High-speed running, overstriding, fatigue, poor warm-up, weak hamstrings (especially eccentric strength), previous hamstring strain.',
    redFlags:
      'A large gap or lump in the muscle, heavy bruising, inability to walk, or pain high up near the sit bone (possible tendon avulsion: needs prompt assessment).',
    rehab: [
      {
        title: 'Protect (days 0–5)',
        goal: 'Calm pain and start gentle activation.',
        exercises: ['Pain-free walking', 'Isometric hamstring holds (heel dig into floor)', 'Gentle range of motion'],
      },
      {
        title: 'Strengthen (weeks 1–3)',
        goal: 'Rebuild strength through a growing range.',
        exercises: ['Glute bridges → single-leg bridges', 'Romanian deadlifts', 'Hamstring slider curls'],
      },
      {
        title: 'Return to sport (weeks 3–8)',
        goal: 'Tolerate full-speed sprinting.',
        exercises: ['Nordic hamstring curls', 'Progressive tempo runs → sprints', 'Sport-specific acceleration drills'],
      },
    ],
    prevention:
      'Nordic hamstring curls year-round, a proper dynamic warm-up, regular exposure to top-speed sprinting, managing fatigue late in games.',
    sports: ['Soccer', 'Football', 'Sprinting', 'Rugby', 'Basketball'],
    bodyParts: ['hamstring'],
  },
  {
    name: 'Patellar Tendinopathy (Jumper’s Knee)',
    summary:
      'Overload of the tendon just below the kneecap, common in sports with a lot of jumping.',
    symptoms:
      'Pain just below the kneecap, worse with jumping, landing, squatting or stairs; pain that warms up during activity then returns after; stiffness in the morning.',
    causes:
      'Sudden increase in jumping volume, hard surfaces, stiff landing technique, weak quads and hips, limited ankle mobility.',
    redFlags:
      'Sudden pop with inability to straighten the knee, major swelling, the knee locking or giving way.',
    rehab: [
      {
        title: 'Calm (weeks 0–2)',
        goal: 'Reduce pain by lowering jump load, not total rest.',
        exercises: ['Isometric wall sits or leg-extension holds (5 × 45 s)', 'Cut back jumping volume'],
      },
      {
        title: 'Load (weeks 2–8)',
        goal: 'Build tendon capacity with heavy, slow strength work.',
        exercises: ['Slow Spanish squats', 'Decline squats', 'Split squats', 'Leg press'],
      },
      {
        title: 'Return to jumping (weeks 6–12)',
        goal: 'Re-expose the tendon to energy storage and release.',
        exercises: ['Pogo hops', 'Box jumps', 'Bounding', 'Sport-specific jumping'],
      },
    ],
    prevention:
      'Increase jump volume gradually, keep up quad strength work during the season, practise soft landings, improve ankle mobility.',
    sports: ['Basketball', 'Volleyball', 'High jump', 'Long jump'],
    bodyParts: ['knee'],
  },
  {
    name: 'Rotator Cuff Tendinopathy',
    summary:
      'Irritation and overload of the rotator cuff tendons that stabilise the shoulder, common in overhead athletes.',
    symptoms:
      'Ache at the front or side of the shoulder, pain lifting the arm overhead or reaching behind, pain lying on that side at night, weakness with throwing.',
    causes:
      'Repetitive overhead activity, sudden increase in throwing or pressing volume, weak rotator cuff and shoulder blade muscles, poor posture.',
    redFlags:
      'Sudden inability to lift the arm after a fall or heavy lift (possible tear), numbness or tingling down the arm, constant night pain, fever.',
    rehab: [
      {
        title: 'Calm (weeks 0–2)',
        goal: 'Reduce aggravating overhead load.',
        exercises: ['Isometric external rotation holds', 'Scapular setting', 'Pain-free range of motion'],
      },
      {
        title: 'Strengthen (weeks 2–8)',
        goal: 'Build rotator cuff and shoulder blade strength.',
        exercises: ['Side-lying external rotation', 'Band rows', 'Prone Y/T raises', 'Landmine press'],
      },
      {
        title: 'Return to sport (weeks 6–12)',
        goal: 'Restore overhead power and endurance.',
        exercises: ['Overhead carries', 'Plyometric ball throws', 'Graded throwing / serving program'],
      },
    ],
    prevention:
      'Regular rotator cuff and upper-back strength work, gradual increases in throwing or overhead volume, rest days between high-volume sessions.',
    sports: ['Baseball', 'Swimming', 'Tennis', 'Volleyball', 'Weightlifting'],
    bodyParts: ['shoulder'],
  },
  {
    name: 'Concussion',
    summary:
      'A brain injury caused by a blow to the head or body that shakes the brain. Needs medical assessment, not self-management.',
    symptoms:
      'Headache, dizziness, nausea, confusion, feeling "foggy", sensitivity to light or noise, memory problems, mood changes, trouble sleeping.',
    causes:
      'Head-to-head or head-to-ground contact, collisions, falls, whiplash-type hits to the body.',
    redFlags:
      'Loss of consciousness, worsening headache, repeated vomiting, seizure, slurred speech, weakness or numbness, increasing confusion or drowsiness, neck pain. Call emergency services.',
    rehab: [
      {
        title: 'Rest (first 24–48 hours)',
        goal: 'Let symptoms settle. Stop play immediately and get assessed.',
        exercises: ['Relative rest', 'Limit screens', 'Light walking if symptoms allow'],
      },
      {
        title: 'Graded return (with clearance)',
        goal: 'Step through return-to-sport stages, 24 hours per stage, only if symptom-free.',
        exercises: ['Light aerobic exercise', 'Sport-specific drills (no contact)', 'Non-contact training', 'Full-contact practice after medical clearance'],
      },
    ],
    prevention:
      'Proper tackling and heading technique, well-fitted helmets where used, neck strengthening, following the rules on contact. Never return to play on the same day.',
    sports: ['Football', 'Rugby', 'Hockey', 'Soccer', 'Boxing', 'Lacrosse'],
    bodyParts: ['head', 'neck'],
  },
];
