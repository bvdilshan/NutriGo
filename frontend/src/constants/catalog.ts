import blogHealthyKitchenImg from '../assets/images/blog_healthy_kitchen_1796572859297.jpg';
import heroMarketImg from '../assets/images/hero_organic_market_1796572858097.jpg';
import coldPressedJuiceImg from '../assets/images/product_cold_pressed_juice_1796572857937.jpg';
import organicProduceImg from '../assets/images/product_organic_produce_1796572858949.jpg';
import proteinSaladImg from '../assets/images/product_protein_salad_1796572859367.jpg';
import harvestBowlImg from '../assets/images/promo_harvest_bowl_1796572857922.jpg';

/**
 * Static editorial assets bundled by Vite for hero banners and story sections.
 */
export const EDITORIAL_IMAGES = {
  heroMarket: heroMarketImg,
  harvestBowl: harvestBowlImg,
  coldPressedJuice: coldPressedJuiceImg,
  organicProduce: organicProduceImg,
  proteinSalad: proteinSaladImg,
  healthyKitchen: blogHealthyKitchenImg,
} as const;

export const DEFAULT_FILTER_TAGS = [
  'Healthy',
  'Low Fat',
  'High Protein',
  'Vegetarian',
  'Organic',
  'Gluten Free',
  'Cold-Pressed',
  'Whole Grain',
] as const;
