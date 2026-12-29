// Maps medicines without a custom image_url to local studio product photography
const CATEGORY_IMAGE_MAP: Record<string, string> = {
  cat_pain: '/images/product_pain_relief.jpg',
  cat_pain_killers: '/images/product_pain_relief.jpg',
  cat_antibiotics: '/images/product_pain_relief.jpg',
  cat_antimalarials: '/images/product_pain_relief.jpg',
  cat_diabetes: '/images/product_pain_relief.jpg',
  cat_bp: '/images/product_pain_relief.jpg',
  cat_heart: '/images/product_pain_relief.jpg',
  cat_allergy: '/images/product_pain_relief.jpg',
  cat_asthma: '/images/product_pain_relief.jpg',
  cat_cough: '/images/product_vitamins.jpg',
  cat_ulcer: '/images/product_pain_relief.jpg',
  cat_antifungal: '/images/product_pain_relief.jpg',
  cat_eye: '/images/product_vitamins.jpg',
  cat_ear: '/images/product_vitamins.jpg',
  cat_vitamins: '/images/product_vitamins.jpg',
  cat_pregnancy: '/images/product_vitamins.jpg',
  cat_deworming: '/images/product_pain_relief.jpg',
  cat_anti_seizure: '/images/product_pain_relief.jpg',
  cat_mental_health: '/images/product_pain_relief.jpg',
  cat_controlled: '/images/product_pain_relief.jpg',
  cat_hiv: '/images/product_pain_relief.jpg',
  cat_tb: '/images/product_pain_relief.jpg',
  cat_baby: '/images/product_baby_firstaid.jpg',
  cat_children: '/images/product_baby_firstaid.jpg',
  cat_skin: '/images/product_baby_firstaid.jpg',
  cat_skin_2: '/images/product_baby_firstaid.jpg',
  cat_firstaid: '/images/product_baby_firstaid.jpg',
  cat_personal: '/images/product_baby_firstaid.jpg',
  cat_family_plan: '/images/product_baby_firstaid.jpg',
};

export function getMedicineImage(medicine: { image_url?: string; category_id?: string; dosage_form?: string }): string {
  if (medicine.image_url && medicine.image_url.trim().length > 0) {
    return medicine.image_url;
  }
  if (medicine.category_id && CATEGORY_IMAGE_MAP[medicine.category_id]) {
    return CATEGORY_IMAGE_MAP[medicine.category_id];
  }
  const form = (medicine.dosage_form || '').toLowerCase();
  if (form.includes('syrup') || form.includes('suspension') || form.includes('drops')) {
    return '/images/product_vitamins.jpg';
  }
  if (form.includes('cream') || form.includes('lotion') || form.includes('gel') || form.includes('bandage')) {
    return '/images/product_baby_firstaid.jpg';
  }
  return '/images/product_pain_relief.jpg';
}

export function getCategoryImage(categoryId: string): string {
  return CATEGORY_IMAGE_MAP[categoryId] || '/images/product_pain_relief.jpg';
}
