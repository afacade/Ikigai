import type { Drink, FeaturedDrink } from './types';

/** Placeholder menu — prices must be confirmed by the client. */
export const DRINKS: Drink[] = [
  { name: 'usucha', price: '€ 5.0', note: 'this is ceremonial matcha and hot water, so you taste everything.' },
  { name: 'matcha latte', price: '€ 5.8', note: 'we pour it with oat unless you ask for whole or almond, hot or over ice.' },
  { name: 'strawberry cloud', price: '€ 6.5', note: 'we make the strawberry purée here and float the matcha over the milk.' },
  { name: 'hojicha latte', price: '€ 5.5', note: 'this one is roasted rather than shaded, so it tastes toasty and goes easy on the caffeine.' },
];

/** The home-page drinks carousel, in menu order. Copy is from the client's menu. */
export const FEATURED_DRINKS: FeaturedDrink[] = [
  {
    name: 'iced matcha',
    accent: 'pumpkin spice banana pudding',
    eyebrow: '0.3 l · on ice',
    src: '/images/drink-pumpkin-spice.jpg',
    alt: 'Iced matcha over milk in a tumbler, topped with scoops of banana pudding dusted with cinnamon.',
  },
  {
    name: 'matcha',
    accent: 'latte',
    eyebrow: 'ceremonial grade',
    tag: 'popular',
    description:
      'ceremonial, high-quality matcha: first-harvest organic matcha from Kagoshima and Shizuoka.',
    note: 'high caffeine content (75 mg / 100 ml). not recommended for children or pregnant or breastfeeding women.',
    src: '/images/drink-matcha-latte.jpg',
    alt: 'Iced matcha latte in a clear glass, bright green matcha layered over milk and ice.',
  },
  {
    name: 'hojicha',
    accent: 'latte',
    eyebrow: 'roasted green tea',
    description:
      'hojicha is roasted green tea. it comes from the same plant as matcha, but the leaves are roasted, so it has less caffeine.',
    src: '/images/drink-hojicha-latte.jpg',
    alt: 'Iced hojicha latte in a clear glass, toasty brown tea layered over milk and ice.',
  },
  {
    name: 'iced matcha',
    accent: 'coconut cloud',
    eyebrow: '0.3 l · on ice',
    description: 'with coconut water and vegan whipped matcha cream.',
    note: 'high caffeine content (75 mg / 100 ml).',
    src: '/images/drink-coconut-cloud.jpg',
    alt: 'Tall glass of coconut water with a thick layer of whipped matcha cream on top.',
  },
];
