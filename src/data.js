export const camps = ['Kranji Camp', 'Pasir Laba Camp', 'Tekong Camp']

export const meals = {
  Breakfast: {
    time: '06:00 – 08:00',
    dishes: [
      ['nasi', 'Nasi Lemak', 'Coconut rice, fried egg, anchovies, cucumber, peanuts and sambal.', 540, 18, 63, 24, 25],
      ['toast', 'Kaya Toast Set', 'Kaya and butter toast with soft-boiled eggs.', 390, 15, 45, 17, 18],
      ['bee', 'Fried Bee Hoon', 'Rice vermicelli with cabbage, carrots and tofu.', 410, 14, 56, 14, 10],
    ],
  },
  Lunch: {
    time: '11:30 – 13:30',
    dishes: [
      ['chicken', 'Hainanese Chicken Rice', 'Poached chicken, fragrant rice, cucumber and house chilli.', 610, 32, 68, 23, 48],
      ['laksa', 'Singapore Laksa', 'Rice noodles in coconut broth with prawns, fish cake, tofu puffs and bean sprouts.', 580, 24, 61, 26, 37],
      ['curry', 'Vegetable Curry Rice', 'Mixed vegetables and tofu simmered in coconut curry, served with rice.', 490, 16, 66, 18, 24],
    ],
  },
  Dinner: {
    time: '17:30 – 19:30',
    dishes: [
      ['satay', 'Chicken Satay Rice Set', 'Grilled chicken skewers, peanut sauce, rice and cucumber.', 620, 34, 68, 24, 32],
      ['fish', 'Sambal Fish Rice', 'Grilled fish with shrimp sambal, steamed rice and seasonal greens.', 520, 30, 58, 18, 22],
      ['hor', 'Vegetable Hor Fun', 'Flat rice noodles with mushrooms and greens in savoury gravy.', 450, 13, 71, 13, 14],
    ],
  },
}

// These indicators describe the fictional recipes used in the prototype.
export const dishIndicators = {
  nasi: ['Contains fish', 'Egg, fish, peanuts'],
  toast: ['Vegetarian', 'Egg, milk, wheat'],
  bee: ['Vegan', 'Soy, wheat'],
  chicken: ['Contains poultry', 'Soy, wheat'],
  laksa: ['Contains seafood', 'Crustaceans, fish, soy'],
  curry: ['Vegan', 'Soy'],
  satay: ['Contains poultry', 'Peanuts, soy, wheat'],
  fish: ['Contains seafood', 'Crustaceans, fish'],
  hor: ['Vegan', 'Soy, wheat'],
}

export const sampleFeedback = [
  ['Lunch', 5, 'Chicken rice was fragrant and the chilli had a good kick.'],
  ['Breakfast', 4, 'The kaya toast was crisp and the eggs were just right.'],
  ['Dinner', 4, 'Good portion size. I’d happily have the satay again.'],
  ['Lunch', 3, 'The laksa broth could have been served a little hotter.'],
  ['Lunch', 5, 'Really enjoyed the vegetable curry.'],
  ['Dinner', 4, 'The greens went well with the sambal fish.'],
]

const singaporeDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Singapore',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function feedbackDay(daysAgo = 0) {
  return singaporeDay.format(new Date(Date.now() - daysAgo * 86_400_000))
}

export function seededFeedback(camp) {
  return sampleFeedback.map(([meal, rating, comment], index) => ({
    id: `sample-${index}`, camp, meal, rating, comment, sample: true, day: feedbackDay(index),
  }))
}

export function voteCount(base, camp, dishIndex) {
  const offset = camps.indexOf(camp)
  return Math.max(0, base - offset * (dishIndex + 3))
}
