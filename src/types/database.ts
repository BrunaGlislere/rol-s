export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      groups: {
        Row: {
          id: string;
          name: string;
          invite_code: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          invite_code: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          invite_code?: string;
          created_at?: string;
        };
      };
      group_members: {
        Row: {
          group_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          group_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: {
          group_id?: string;
          user_id?: string;
          joined_at?: string;
        };
      };
      suggestions: {
        Row: {
          id: string;
          group_id: string;
          user_id: string;
          name: string;
          address: string | null;
          maps_url: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          user_id: string;
          name: string;
          address?: string | null;
          maps_url?: string | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          user_id?: string;
          name?: string;
          address?: string | null;
          maps_url?: string | null;
          notes?: string | null;
          created_at?: string;
        };
      };
      draws: {
        Row: {
          id: string;
          group_id: string;
          suggestion_id: string;
          drawn_at: string;
        };
        Insert: {
          id?: string;
          group_id: string;
          suggestion_id: string;
          drawn_at?: string;
        };
        Update: {
          id?: string;
          group_id?: string;
          suggestion_id?: string;
          drawn_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
