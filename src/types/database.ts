export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Page = {
  id: string;
  user_id: string;
  title: string;
  slug: string;
  kind: string;
  icon: string | null;
  body: string;
  properties: Record<string, Json>;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
};

export type PageType = { id: string; user_id: string; name: string; slug: string; icon: string | null; description: string; position: number; created_at: string };
export type FieldDefinition = { id: string; user_id: string; page_type_id: string; key: string; label: string; field_type: string; options: Json[]; required: boolean; position: number; created_at: string };
export type Tag = { id: string; user_id: string; name: string; color: string; created_at: string };

export type Database = {
  public: {
    Tables: {
      pages: {
        Row: Page;
        Insert: {
          id?: string; user_id: string; title: string; slug: string; kind?: string; icon?: string | null;
          body?: string; properties?: Record<string, Json>; is_favorite?: boolean; created_at?: string; updated_at?: string;
        };
        Update: Partial<Omit<Page, "id" | "user_id" | "created_at">>;
        Relationships: [];
      };
      page_links: {
        Row: { id: string; user_id: string; source_page_id: string; target_page_id: string | null; target_title: string; created_at: string };
        Insert: { id?: string; user_id: string; source_page_id: string; target_page_id?: string | null; target_title: string; created_at?: string };
        Update: { target_page_id?: string | null };
        Relationships: [];
      };
      page_types: {
        Row: PageType;
        Insert: { id?: string; user_id: string; name: string; slug: string; icon?: string | null; description?: string; position?: number; created_at?: string };
        Update: { name?: string; slug?: string; icon?: string | null; description?: string; position?: number };
        Relationships: [];
      };
      field_definitions: {
        Row: FieldDefinition;
        Insert: { id?: string; user_id: string; page_type_id: string; key: string; label: string; field_type: string; options?: Json[]; required?: boolean; position?: number; created_at?: string };
        Update: { key?: string; label?: string; field_type?: string; options?: Json[]; required?: boolean; position?: number };
        Relationships: [];
      };
      tags: {
        Row: Tag;
        Insert: { id?: string; user_id: string; name: string; color?: string; created_at?: string };
        Update: { name?: string; color?: string };
        Relationships: [];
      };
      page_tags: {
        Row: { user_id: string; page_id: string; tag_id: string; created_at: string };
        Insert: { user_id: string; page_id: string; tag_id: string; created_at?: string };
        Update: {};
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
};
