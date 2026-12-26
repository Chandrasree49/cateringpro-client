export type UserRole = "customer" | "manager" | "admin";

export interface UserProfile {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  isActive: boolean;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  businessImage?: string;
  businessAddress?: string;
  businessPhone?: string;
  packageCount?: number;
  bookingCount?: number;
  totalRevenue?: number;
  createdAt?: string;
}

export interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  packageCount?: number;
}

export interface MenuItem {
  _id?: string;
  name: string;
  description: string;
  foodCategory: "Appetizer" | "Main Course" | "Side Dish" | "Dessert" | "Beverage";
  image?: string;
}

export interface ReviewItem {
  _id: string;
  bookingId: string;
  packageId: string | { _id: string; name: string };
  customerId: { _id: string; name: string; image?: string };
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PackageItem {
  _id: string;
  name: string;
  description: string;
  categoryId: { _id: string; name: string; slug: string; description?: string };
  managerId: {
    _id: string;
    name: string;
    email?: string;
    image?: string;
    businessName?: string;
    businessDescription?: string;
    businessImage?: string;
    businessAddress?: string;
    businessPhone?: string;
    phone?: string;
  };
  images: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  menuItems: MenuItem[];
  isFeatured: boolean;
  isAvailable: boolean;
  isVisible: boolean;
  ratingAverage: number;
  ratingCount: number;
  reviews?: ReviewItem[];
  createdAt?: string;
}

export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled";

export type PaymentStatus = "Unpaid" | "Pending" | "Paid" | "Failed" | "Refunded";

export interface BookingItem {
  _id: string;
  bookingCode: string;
  customerId: UserProfile;
  managerId: UserProfile;
  packageId: string;
  packageSnapshot: {
    name: string;
    categoryName: string;
    image: string;
    pricePerPerson: number;
    minGuests: number;
    menuItems: MenuItem[];
  };
  eventType: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements?: string;
  pricePerPerson: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  issueReport?: string;
  issueResolved?: boolean;
  paidAt?: string;
  statusHistory: {
    status: BookingStatus;
    note?: string;
    updatedAt: string;
  }[];
  transactions?: TransactionItem[];
  review?: ReviewItem | null;
  createdAt: string;
}

export interface TransactionItem {
  _id: string;
  transactionId: string;
  bookingId: BookingItem | string;
  customerId: UserProfile;
  managerId: UserProfile;
  amount: number;
  currency: string;
  paymentMethod: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  status: "Pending" | "Paid" | "Failed" | "Refunded";
  paidAt?: string;
  verifiedAt?: string;
  failureReason?: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  details?: { field: string; message: string }[];
}
