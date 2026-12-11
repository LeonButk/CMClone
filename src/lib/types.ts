export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  contact: string | null;
  city: string | null;
  is_admin: boolean;
  created_at: string;
};

export type Listing = {
  id: number;
  seller_id: string;
  card_name: string;
  card_code: string | null;
  set_name: string | null;
  rarity: string | null;
  language: string;
  condition: string;
  is_parallel: boolean;
  price: number | null;
  quantity: number;
  comment: string | null;
  image_path: string | null;
  status: "active" | "sold";
  created_at: string;
  updated_at: string;
};

export type ListingWithSeller = Listing & {
  seller: Pick<Profile, "id" | "username" | "display_name" | "city"> | null;
};

export type PurchaseRequest = {
  id: number;
  listing_id: number;
  buyer_id: string;
  quantity: number;
  offered_price: number | null;
  is_trade: boolean;
  trade_listing_id: number | null;
  trade_quantity: number;
  message: string | null;
  status: "pending" | "accepted" | "declined" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type ActionState = { error?: string; success?: string } | undefined;

export type WantedCard = {
  id: number;
  user_id: string;
  card_name: string;
  card_code: string | null;
  set_name: string | null;
  rarity: string | null;
  language: string | null;
  min_condition: string | null;
  is_parallel: boolean;
  max_value: number | null;
  quantity: number;
  comment: string | null;
  image_path: string | null;
  status: "active" | "found";
  created_at: string;
};

export type WantedWithUser = WantedCard & {
  user: Pick<Profile, "id" | "username" | "display_name" | "city" | "contact"> | null;
};

export type WantedOffer = {
  id: number;
  wanted_id: number;
  offerer_id: string;
  listing_id: number | null;
  quantity: number;
  condition: string | null;
  language: string | null;
  is_parallel: boolean;
  offered_value: number | null;
  message: string | null;
  status: "pending" | "accepted" | "declined" | "cancelled";
  created_at: string;
  updated_at: string;
};

export type AdminUser = {
  id: string;
  username: string;
  display_name: string | null;
  email: string | null;
  is_admin: boolean;
  created_at: string;
  last_sign_in_at: string | null;
  banned_at: string | null;
  ban_reason: string | null;
  cards: number;
  wanted: number;
  requests: number;
  offers: number;
};
