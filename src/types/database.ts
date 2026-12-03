export type ReportType = "lost" | "found";

export type ReportStatus = "active" | "resolved";

export const REPORT_CATEGORIES = [
  "Elektronik",
  "Dompet/Tas",
  "Kartu/Identitas",
  "Kunci",
  "Aksesoris",
  "Lainnya",
] as const;

export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  whatsapp: string | null;
  nim: string | null;
  created_at: string;
};

export type Report = {
  id: string;
  user_id: string;
  type: ReportType;
  title: string;
  category: ReportCategory;
  location: string;
  event_date: string;
  description: string;
  image_url: string | null;
  status: ReportStatus;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: {
          id: string;
          full_name?: string | null;
          avatar_url?: string | null;
          whatsapp?: string | null;
          nim?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          whatsapp?: string | null;
          nim?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: Report;
        Insert: {
          id?: string;
          user_id: string;
          type: ReportType;
          title: string;
          category: ReportCategory;
          location: string;
          event_date: string;
          description: string;
          image_url?: string | null;
          status?: ReportStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: ReportType;
          title?: string;
          category?: ReportCategory;
          location?: string;
          event_date?: string;
          description?: string;
          image_url?: string | null;
          status?: ReportStatus;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
