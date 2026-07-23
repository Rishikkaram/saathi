export default function BabyTimeline({ week }) {
const timeline = {
  4: {
    size: '🌱 Poppy Seed',
    facts: [
      'Implantation is complete',
      'Placenta begins forming',
      'Neural tube starts developing',
    ],
  },
  5: {
    size: '🟠 Sesame Seed',
    facts: [
      'Heart begins to form',
      'Brain development starts',
      'Major organs begin forming',
    ],
  },
  6: {
    size: '🟢 Lentil',
    facts: [
      'Heartbeat may be detected',
      'Eyes and ears begin forming',
      'Tiny limb buds appear',
    ],
  },
  7: {
    size: '🫐 Blueberry',
    facts: [
      'Brain grows rapidly',
      'Arms and legs lengthen',
      'Facial features develop',
    ],
  },
  8: {
    size: '🫘 Kidney Bean',
    facts: [
      'Tiny fingers form',
      'Baby begins moving',
      'Heart beats strongly',
    ],
  },
  9: {
    size: '🫒 Olive',
    facts: [
      'Eyes become larger',
      'Toes are visible',
      'Muscles continue developing',
    ],
  },
  10: {
    size: '🍓 Strawberry',
    facts: [
      'Vital organs functioning',
      'Baby can swallow',
      'Jawbone develops',
    ],
  },
  11: {
    size: '🍋 Lime',
    facts: [
      'Bones begin hardening',
      'Hands can open and close',
      'Baby starts stretching',
    ],
  },
  12: {
    size: '🍊 Plum',
    facts: [
      'Reflexes develop',
      'Fingernails form',
      'Baby can make movements',
    ],
  },
  13: {
    size: '🍑 Peach',
    facts: [
      'Vocal cords are developing',
      'Fingerprints are forming',
      'Bones are getting stronger',
    ],
  },
  14: {
    size: '🍋 Lemon',
    facts: [
      'Facial expressions begin',
      'Neck muscles strengthen',
      'Fine hair starts growing',
    ],
  },
  15: {
    size: '🍎 Apple',
    facts: [
      'Hearing develops further',
      'Legs grow longer',
      'Skin remains very thin',
    ],
  },
  16: {
    size: '🥑 Avocado',
    facts: [
      'Eyes can move',
      'Muscles strengthen',
      'Skeleton hardens',
    ],
  },
  17: {
    size: '🥔 Potato',
    facts: [
      'Fat stores begin forming',
      'Heartbeat is stronger',
      'Joints become flexible',
    ],
  },
  18: {
    size: '🫑 Bell Pepper',
    facts: [
      'Baby can hear sounds',
      'Nervous system matures',
      'Sleeping patterns emerge',
    ],
  },
  19: {
    size: '🥭 Mango',
    facts: [
      'Sensory development improves',
      'Kidneys produce urine',
      'Protective skin coating forms',
    ],
  },
  20: {
    size: '🥭 Mango',
    facts: [
      'Can hear sounds',
      'Developing sleep cycles',
      'Hair is beginning to grow',
    ],
  },
  21: {
    size: '🥕 Carrot',
    facts: [
      'Taste buds develop',
      'Movements become stronger',
      'Digestive system matures',
    ],
  },
  22: {
    size: '🌽 Corn',
    facts: [
      'Eyes are fully formed',
      'Baby responds to sounds',
      'Grip strength develops',
    ],
  },
  23: {
    size: '🍆 Eggplant',
    facts: [
      'Lungs continue developing',
      'Hearing sharpens',
      'Rapid weight gain begins',
    ],
  },
  24: {
    size: '🌽 Corn',
    facts: [
      'Sleep cycles become regular',
      'Lungs develop air sacs',
      'Baby reacts to voices',
    ],
  },
  25: {
    size: '🥬 Cauliflower',
    facts: [
      'Nervous system matures',
      'Balance develops',
      'Baby responds to touch',
    ],
  },
  26: {
    size: '🥬 Lettuce',
    facts: [
      'Eyes can open',
      'Lungs continue maturing',
      'Brain activity increases',
    ],
  },
  27: {
    size: '🥦 Broccoli',
    facts: [
      'Third trimester begins',
      'Brain grows rapidly',
      'Sleep patterns stabilize',
    ],
  },
  28: {
    size: '🥥 Coconut',
    facts: [
      'Eyes blink regularly',
      'Body fat increases',
      'Baby may dream while sleeping',
    ],
  },
  29: {
    size: '🎃 Pumpkin',
    facts: [
      'Bones fully developed',
      'Muscles grow stronger',
      'Temperature regulation improves',
    ],
  },
  30: {
    size: '🥥 Coconut',
    facts: [
      'Brain development accelerating',
      'Eyes can open and close',
      'Gaining body fat',
    ],
  },
  31: {
    size: '🍍 Pineapple',
    facts: [
      'All five senses functioning',
      'Weight gain increases',
      'Baby recognizes familiar voices',
    ],
  },
  32: {
    size: '🍈 Squash',
    facts: [
      'Practices breathing movements',
      'Toenails fully formed',
      'Immune system develops',
    ],
  },
  33: {
    size: '🍍 Durian',
    facts: [
      'Skull remains flexible',
      'Brain continues growing',
      'Rapid fat accumulation',
    ],
  },
  34: {
    size: '🍈 Cantaloupe',
    facts: [
      'Lungs nearly mature',
      'Baby settles lower',
      'Body becomes rounder',
    ],
  },
  35: {
    size: '🍯 Honeydew',
    facts: [
      'Kidneys fully developed',
      'Baby gains weight quickly',
      'Grip becomes stronger',
    ],
  },
  36: {
    size: '🍈 Honeydew',
    facts: [
      'Lungs almost ready',
      'Baby practices breathing',
      'Preparing for birth',
    ],
  },
  37: {
    size: '🥬 Romaine Lettuce',
    facts: [
      'Considered early term',
      'Organs fully developed',
      'Ready for birth soon',
    ],
  },
  38: {
    size: '🍉 Watermelon',
    facts: [
      'Brain still developing',
      'Baby gains fat stores',
      'Strong grasp reflex present',
    ],
  },
  39: {
    size: '🍉 Mini Watermelon',
    facts: [
      'Full term pregnancy',
      'Lungs fully mature',
      'Baby ready to meet parents',
    ],
  },
  40: {
    size: '🎃 Small Pumpkin',
    facts: [
      'Due week has arrived',
      'All organs developed',
      'Ready for delivery',
    ],
  },
}

  const info = timeline[week]

  if (!info) {
    return (
      <div className="card">
        <h3>Baby Growth Timeline</h3>
        <p>More weekly milestones coming soon.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <p className="eyebrow">Baby Growth Timeline</p>

      <h3>{info.size}</h3>

      <ul>
        {info.facts.map((fact, index) => (
          <li key={index}>{fact}</li>
        ))}
      </ul>
    </div>
  )
}