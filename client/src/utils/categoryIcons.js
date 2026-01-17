// Category icons and colors mapping
export const categoryIcons = {
  // Food & Dining
  'food': '🍽️',
  'dining': '🍽️',
  'groceries': '🛒',
  'restaurant': '🍕',
  
  // Transportation
  'transport': '🚗',
  'transportation': '🚗',
  'fuel': '⛽',
  'taxi': '🚕',
  'bus': '🚌',
  'metro': '🚇',
  
  // Entertainment
  'entertainment': '🎬',
  'movies': '🎬',
  'games': '🎮',
  'music': '🎵',
  'sports': '⚽',
  
  // Shopping
  'shopping': '🛍️',
  'clothes': '👕',
  'electronics': '📱',
  'books': '📚',
  
  // Bills & Utilities
  'bills': '📄',
  'utilities': '💡',
  'electricity': '⚡',
  'water': '💧',
  'internet': '🌐',
  'phone': '📞',
  'rent': '🏠',
  
  // Health & Medical
  'health': '🏥',
  'medical': '💊',
  'doctor': '👨‍⚕️',
  'pharmacy': '💊',
  'gym': '💪',
  'fitness': '🏃‍♂️',
  
  // Savings & Investment
  'savings': '💰',
  'investment': '📈',
  'emergency': '🚨',
  'retirement': '👴',
  
  // Personal Care
  'personal': '💄',
  'beauty': '💅',
  'haircut': '💇‍♂️',
  'spa': '🧖‍♀️',
  
  // Education
  'education': '🎓',
  'course': '📖',
  'training': '🏫',
  
  // Travel
  'travel': '✈️',
  'vacation': '🏖️',
  'hotel': '🏨',
  
  // Miscellaneous
  'gifts': '🎁',
  'charity': '❤️',
  'pets': '🐕',
  'insurance': '🛡️',
  'taxes': '📊',
  'other': '📦'
};

export const categoryColors = [
  '#F97316', // Food - Orange
  '#2563EB', // Bills - Primary Blue  
  '#06B6D4', // Transport - Cyan
  '#8B5CF6', // Entertainment - Purple
  '#EC4899', // Shopping - Pink
  '#EF4444', // Health - Red
  '#10B981', // Savings - Green
  '#F59E0B', // Education - Amber
  '#4F46E5', // Indigo
  '#14B8A6', // Teal
  '#84CC16', // Lime
  '#A855F7', // Purple-600
  '#DC2626', // Red-600
  '#059669', // Green-600
  '#7C3AED', // Violet-600
  '#D97706', // Orange-600
];

// Category-specific color mapping
export const categoryColorMap = {
  'food': '#F97316',
  'dining': '#F97316',
  'groceries': '#F97316',
  'restaurant': '#F97316',
  'food & groceries': '#F97316',
  'food & dining': '#F97316',
  
  'bills': '#2563EB',
  'utilities': '#2563EB',
  'rent': '#2563EB',
  'housing': '#2563EB',
  'bills & utilities': '#2563EB',
  'housing & utilities': '#2563EB',
  
  'transport': '#06B6D4',
  'transportation': '#06B6D4',
  'fuel': '#06B6D4',
  'taxi': '#06B6D4',
  'bus': '#06B6D4',
  'metro': '#06B6D4',
  
  'entertainment': '#8B5CF6',
  'movies': '#8B5CF6',
  'games': '#8B5CF6',
  'music': '#8B5CF6',
  'sports': '#8B5CF6',
  
  'shopping': '#EC4899',
  'clothes': '#EC4899',
  'electronics': '#EC4899',
  'shopping & dining': '#EC4899',
  
  'health': '#EF4444',
  'medical': '#EF4444',
  'doctor': '#EF4444',
  'pharmacy': '#EF4444',
  'gym': '#EF4444',
  'fitness': '#EF4444',
  
  'savings': '#10B981',
  'investment': '#10B981',
  'emergency': '#10B981',
  'retirement': '#10B981',
  'emergency fund': '#10B981',
  'investments': '#10B981',
  
  'education': '#F59E0B',
  'course': '#F59E0B',
  'training': '#F59E0B',
  'books': '#F59E0B',
  
  'personal': '#EC4899',
  'beauty': '#EC4899',
  'personal care': '#EC4899',
};

export const getIconForCategory = (categoryName) => {
  if (!categoryName) return '📦';
  
  const name = categoryName.toLowerCase();
  
  // Check for exact matches first
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (name.includes(key)) {
      return icon;
    }
  }
  
  // Default icon
  return '📦';
};

export const getRandomColor = () => {
  return categoryColors[Math.floor(Math.random() * categoryColors.length)];
};

export const getColorForCategory = (categoryName, existingColors = []) => {
  if (!categoryName) return getRandomColor();
  
  const name = categoryName.toLowerCase();
  
  // Check for specific category color mapping first
  for (const [key, color] of Object.entries(categoryColorMap)) {
    if (name.includes(key)) {
      return color;
    }
  }
  
  // Try to get a color that's not already used
  const availableColors = categoryColors.filter(color => !existingColors.includes(color));
  
  if (availableColors.length > 0) {
    return availableColors[0];
  }
  
  // If all colors are used, return a random one
  return getRandomColor();
};