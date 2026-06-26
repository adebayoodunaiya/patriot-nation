import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export type Region = {
  id: string;
  name: string;
  type: "national" | "state" | "lga" | "ward";
  parent_id: string | null;
};

export type Member = {
  id: string;
  full_name: string;
  member_type: "individual" | "volunteer" | "leadership" | "corporate" | "diaspora";
  leadership_level:
    | "citizen"
    | "volunteer"
    | "project_lead"
    | "ward_officer"
    | "local_officer"
    | "regional_officer"
    | "national_officer";
  role_title: string | null;
  region_id: string | null;
  points: number;
  service_hours: number;
  projects_count: number;
  avatar_color: string;
  joined_at: string;
};

export type Project = {
  id: string;
  title: string;
  description: string | null;
  category: "water" | "education" | "healthcare" | "technology" | "agriculture" | "infrastructure" | "energy";
  status: "proposed" | "approved" | "in_progress" | "completed";
  region_id: string | null;
  budget: number;
  spent: number;
  beneficiaries: number;
  volunteers_count: number;
  progress_pct: number;
  lead_member_id: string | null;
  created_at: string;
};

export type Transaction = {
  id: string;
  counterparty: string;
  purpose: string;
  category: "donation" | "expense" | "membership_due" | "grant" | "procurement";
  direction: "in" | "out";
  amount: number;
  status: "verified" | "pending";
  region_id: string | null;
  project_id: string | null;
  occurred_at: string;
};

export type Issue = {
  id: string;
  title: string;
  description: string | null;
  category: "security" | "education" | "health" | "transport" | "infrastructure" | "agriculture" | "energy";
  status: "reported" | "acknowledged" | "in_progress" | "resolved";
  region_id: string | null;
  votes: number;
  reported_by: string | null;
  created_at: string;
};

export type Business = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  network_type: "directory" | "marketplace" | "procurement" | "cooperatives" | "startups";
  region_id: string | null;
  rating: number;
  verified: boolean;
  contact_name: string | null;
  connections_made: number;
};

export type Course = {
  id: string;
  title: string;
  description: string | null;
  level: "beginner" | "intermediate" | "advanced";
  category: string;
  required_for: string | null;
  duration_minutes: number;
  lessons_count: number;
  enrolled_count: number;
  completion_rate: number;
  is_certification: boolean;
};

export type Broadcast = {
  id: string;
  title: string;
  host: string | null;
  category: string;
  status: "live" | "upcoming" | "archive";
  views: number;
  scheduled_at: string;
};

export type Badge = {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  sort_order: number;
};

export type AdvancementRequirement = {
  id: string;
  from_level: string;
  to_level: string;
  requirements: string[];
  sort_order: number;
};
