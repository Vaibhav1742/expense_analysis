import {
  // Finance & Payment
  Wallet, CreditCard, Banknote, DollarSign, PiggyBank, TrendingUp, TrendingDown,
  // Food & Dining
  Utensils, Coffee, Pizza, Beef, IceCream, Wine, ShoppingBag,
  // Transportation
  Car, Bus, Train, Plane, Fuel, Bike, Ship,
  // Shopping
  ShoppingCart, Gift, Package, Store, Tag,
  // Entertainment
  Film, Music, Gamepad2, Theater, Tv, Camera,
  // Health & Fitness
  Heart, Dumbbell, Pill, Stethoscope, Activity,
  // Home & Utilities
  Home, Zap, Wifi, Phone, Smartphone, Tv2, Droplets,
  // Education
  BookOpen, GraduationCap, Pencil, Library,
  // Travel
  MapPin, Hotel, Luggage, Mountain, Compass,
  // Personal Care
  Scissors, Sparkles, Shirt, Watch,
  // Bills & Subscriptions
  FileText, Receipt, Calendar, Clock,
  // Family & Kids
  Baby, Users, UserPlus, Heart as HeartIcon,
  // Pets
  PawPrint,
  // Other
  MoreHorizontal, Star, Circle, Folder, FolderOpen,
  LucideIcon
} from 'lucide-react';

// Category to Icon mapping
export const categoryIcons: Record<string, LucideIcon> = {
  // Food & Dining
  'Food': Utensils,
  'Dining': Utensils,
  'Restaurant': Pizza,
  'Coffee': Coffee,
  'Groceries': ShoppingCart,
  'Snacks': IceCream,
  'Drinks': Wine,
  
  // Transportation
  'Transport': Car,
  'Transportation': Car,
  'Fuel': Fuel,
  'Petrol': Fuel,
  'Car': Car,
  'Bus': Bus,
  'Train': Train,
  'Flight': Plane,
  'Taxi': Car,
  'Uber': Car,
  'Ola': Car,
  
  // Shopping
  'Shopping': ShoppingBag,
  'Clothing': Shirt,
  'Fashion': Shirt,
  'Electronics': Smartphone,
  'Gadgets': Smartphone,
  'Gifts': Gift,
  
  // Entertainment
  'Entertainment': Film,
  'Movies': Film,
  'Music': Music,
  'Gaming': Gamepad2,
  'Sports': Activity,
  
  // Health & Fitness
  'Health': Heart,
  'Healthcare': Heart,
  'Fitness': Dumbbell,
  'Gym': Dumbbell,
  'Medicine': Pill,
  'Medical': Stethoscope,
  
  // Home & Utilities
  'Home': Home,
  'Rent': Home,
  'Electricity': Zap,
  'Internet': Wifi,
  'Phone Bill': Phone,
  'Mobile': Smartphone,
  'Utilities': Zap,
  'Water': Droplets,
  
  // Education
  'Education': BookOpen,
  'Books': BookOpen,
  'Course': GraduationCap,
  'Training': GraduationCap,
  'Tuition': Pencil,
  
  // Travel
  'Travel': MapPin,
  'Vacation': Luggage,
  'Hotel': Hotel,
  'Tourism': Compass,
  
  // Personal Care
  'Personal Care': Sparkles,
  'Salon': Scissors,
  'Grooming': Sparkles,
  'Beauty': Sparkles,
  
  // Bills & Subscriptions
  'Bills': FileText,
  'Subscription': Calendar,
  'Netflix': Tv,
  'Amazon Prime': Tv,
  'Spotify': Music,
  
  // Savings & Investment
  'Savings': PiggyBank,
  'Investment': TrendingUp,
  'SIP': TrendingUp,
  'Mutual Fund': TrendingUp,
  'Fixed Deposit': TrendingUp,
  'Jewelry': Sparkles,
  
  // Family
  'Family': Users,
  'Kids': Baby,
  'Parents': Users,
  'Friends': Users,
  
  // Sub-categories
  'Fastfood': Pizza,
  'Activa': Bike,
  'Electricity Bill': Zap,
  'Household': Home,
  'other': MoreHorizontal,
  'Mobile Recharge': Smartphone,
  'Other': MoreHorizontal,
  'Others': MoreHorizontal,
  'Home_transportation': Bus,
  'Local': Bus,
  'Insurance': FileText,
  'Service and PUC': Car,
  'PG Rent': Home,
  'Vehicle Maintenance': Car,
  
  // Pets
  'Pets': PawPrint,
  'Pet Care': PawPrint,
  
  // Payment Methods
  'Cash': Banknote,
  'Credit Card': CreditCard,
  'Debit Card': CreditCard,
  'UPI': Smartphone,
  'Net Banking': Wallet,
  
  // Expense Types
  'Needs': Heart,
  'Wants': Star,
  'Savings and Investment': PiggyBank
};

// Get icon for a category/subcategory (with fallback)
export function getCategoryIcon(name: string): LucideIcon {
  // Try exact match
  if (categoryIcons[name]) {
    return categoryIcons[name];
  }
  
  // Try partial match
  const lowerName = name.toLowerCase();
  for (const [key, icon] of Object.entries(categoryIcons)) {
    if (lowerName.includes(key.toLowerCase()) || key.toLowerCase().includes(lowerName)) {
      return icon;
    }
  }
  
  // Default fallback
  return Folder;
}

// Get icon for expense type
export function getExpenseTypeIcon(type: string): LucideIcon {
  const typeMap: Record<string, LucideIcon> = {
    'Needs (Essentials / Fixed Expenses)': Heart,
    'Needs': Heart,
    'Wants (Lifestyle / Variable Expenses)': Star,
    'Wants': Star,
    'Savings & Investments': TrendingUp,
    'Savings': TrendingUp,
  };
  return typeMap[type] || Circle;
}

// Get icon for payment method
export function getPaymentMethodIcon(method: string): LucideIcon {
  const lowerMethod = method.toLowerCase();
  
  if (lowerMethod.includes('cash')) return Banknote;
  if (lowerMethod.includes('credit')) return CreditCard;
  if (lowerMethod.includes('debit')) return CreditCard;
  if (lowerMethod.includes('upi')) return Smartphone;
  if (lowerMethod.includes('netbanking') || lowerMethod.includes('net banking')) return Wallet;
  
  return DollarSign;
}
