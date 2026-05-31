/**
 * Database types — Vet CRM.
 *
 * ⚠️  File này được viết tay bám sát `Supabase/migrations/0001_init.sql`
 *     để app có type-safe ngay từ Phase 0 khi CHƯA có project Supabase.
 *
 *     SAU KHI tạo project Supabase & link CLI, hãy SINH LẠI để đảm bảo
 *     khớp 100% với database (gồm cả Relationships):
 *
 *         npx supabase gen types typescript --linked > src/lib/supabase/database.types.ts
 *
 *     Không tự đoán tên cột — luôn dựa vào file này (xem AGENTS.md mục 3).
 */

type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      regions: {
        Row: { id: string; name: string; parent_id: string | null; created_at: string };
        Insert: { id?: string; name: string; parent_id?: string | null; created_at?: string };
        Update: { id?: string; name?: string; parent_id?: string | null; created_at?: string };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role: string;
          region_id: string | null;
          manager_id: string | null;
          phone: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          role?: string;
          region_id?: string | null;
          manager_id?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          role?: string;
          region_id?: string | null;
          manager_id?: string | null;
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      modules: {
        Row: { key: string; name: string; sort: number };
        Insert: { key: string; name: string; sort?: number };
        Update: { key?: string; name?: string; sort?: number };
        Relationships: [];
      };
      role_permissions: {
        Row: {
          role: string;
          module_key: string;
          can_view: boolean;
          can_create: boolean;
          can_edit: boolean;
          can_delete: boolean;
        };
        Insert: {
          role: string;
          module_key: string;
          can_view?: boolean;
          can_create?: boolean;
          can_edit?: boolean;
          can_delete?: boolean;
        };
        Update: {
          role?: string;
          module_key?: string;
          can_view?: boolean;
          can_create?: boolean;
          can_edit?: boolean;
          can_delete?: boolean;
        };
        Relationships: [];
      };
      user_module_overrides: {
        Row: {
          user_id: string;
          module_key: string;
          can_view: boolean | null;
          can_create: boolean | null;
          can_edit: boolean | null;
          can_delete: boolean | null;
        };
        Insert: {
          user_id: string;
          module_key: string;
          can_view?: boolean | null;
          can_create?: boolean | null;
          can_edit?: boolean | null;
          can_delete?: boolean | null;
        };
        Update: {
          user_id?: string;
          module_key?: string;
          can_view?: boolean | null;
          can_create?: boolean | null;
          can_edit?: boolean | null;
          can_delete?: boolean | null;
        };
        Relationships: [];
      };
      manufacturers: {
        Row: { id: string; name: string; country: string | null; created_at: string };
        Insert: { id?: string; name: string; country?: string | null; created_at?: string };
        Update: { id?: string; name?: string; country?: string | null; created_at?: string };
        Relationships: [];
      };
      suppliers: {
        Row: {
          id: string;
          name: string;
          contact: string | null;
          phone: string | null;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          contact?: string | null;
          phone?: string | null;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          contact?: string | null;
          phone?: string | null;
          email?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      product_categories: {
        Row: { id: string; name: string; parent_id: string | null };
        Insert: { id?: string; name: string; parent_id?: string | null };
        Update: { id?: string; name?: string; parent_id?: string | null };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          sku: string;
          name: string;
          category_id: string | null;
          manufacturer_id: string | null;
          active_ingredients: string | null;
          indications: string | null;
          contraindications: string | null;
          dosage: string | null;
          species: string[];
          unit: string;
          registration_no: string | null;
          description: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          sku: string;
          name: string;
          category_id?: string | null;
          manufacturer_id?: string | null;
          active_ingredients?: string | null;
          indications?: string | null;
          contraindications?: string | null;
          dosage?: string | null;
          species?: string[];
          unit?: string;
          registration_no?: string | null;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          name?: string;
          category_id?: string | null;
          manufacturer_id?: string | null;
          active_ingredients?: string | null;
          indications?: string | null;
          contraindications?: string | null;
          dosage?: string | null;
          species?: string[];
          unit?: string;
          registration_no?: string | null;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      product_costs: {
        Row: { product_id: string; cost_price: number; updated_at: string };
        Insert: { product_id: string; cost_price?: number; updated_at?: string };
        Update: { product_id?: string; cost_price?: number; updated_at?: string };
        Relationships: [];
      };
      product_images: {
        Row: { id: string; product_id: string; url: string; is_primary: boolean; sort: number };
        Insert: { id?: string; product_id: string; url: string; is_primary?: boolean; sort?: number };
        Update: { id?: string; product_id?: string; url?: string; is_primary?: boolean; sort?: number };
        Relationships: [];
      };
      product_documents: {
        Row: { id: string; product_id: string; name: string; url: string };
        Insert: { id?: string; product_id: string; name: string; url: string };
        Update: { id?: string; product_id?: string; name?: string; url?: string };
        Relationships: [];
      };
      product_suppliers: {
        Row: { product_id: string; supplier_id: string };
        Insert: { product_id: string; supplier_id: string };
        Update: { product_id?: string; supplier_id?: string };
        Relationships: [];
      };
      inventory_lots: {
        Row: {
          id: string;
          product_id: string;
          lot_number: string;
          expiry_date: string | null;
          quantity: number;
          received_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          lot_number: string;
          expiry_date?: string | null;
          quantity?: number;
          received_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          lot_number?: string;
          expiry_date?: string | null;
          quantity?: number;
          received_at?: string;
        };
        Relationships: [];
      };
      price_lists: {
        Row: { id: string; name: string; kind: string; is_active: boolean };
        Insert: { id?: string; name: string; kind?: string; is_active?: boolean };
        Update: { id?: string; name?: string; kind?: string; is_active?: boolean };
        Relationships: [];
      };
      price_list_items: {
        Row: { price_list_id: string; product_id: string; price: number };
        Insert: { price_list_id: string; product_id: string; price?: number };
        Update: { price_list_id?: string; product_id?: string; price?: number };
        Relationships: [];
      };
      customers: {
        Row: {
          id: string;
          code: string;
          name: string;
          type: string;
          region_id: string | null;
          tier: string;
          address: string | null;
          tax_code: string | null;
          lead_source: string | null;
          loyalty_points: number;
          credit_limit: number;
          debt_amount: number;
          notes: string | null;
          professional_notes: string | null;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          type?: string;
          region_id?: string | null;
          tier?: string;
          address?: string | null;
          tax_code?: string | null;
          lead_source?: string | null;
          loyalty_points?: number;
          credit_limit?: number;
          debt_amount?: number;
          notes?: string | null;
          professional_notes?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          type?: string;
          region_id?: string | null;
          tier?: string;
          address?: string | null;
          tax_code?: string | null;
          lead_source?: string | null;
          loyalty_points?: number;
          credit_limit?: number;
          debt_amount?: number;
          notes?: string | null;
          professional_notes?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      customer_contacts: {
        Row: {
          id: string;
          customer_id: string;
          name: string;
          position: string | null;
          phone: string | null;
          email: string | null;
          is_primary: boolean;
        };
        Insert: {
          id?: string;
          customer_id: string;
          name: string;
          position?: string | null;
          phone?: string | null;
          email?: string | null;
          is_primary?: boolean;
        };
        Update: {
          id?: string;
          customer_id?: string;
          name?: string;
          position?: string | null;
          phone?: string | null;
          email?: string | null;
          is_primary?: boolean;
        };
        Relationships: [];
      };
      customer_assignments: {
        Row: {
          customer_id: string;
          sales_id: string;
          is_primary: boolean;
          assigned_by: string | null;
          assigned_at: string;
        };
        Insert: {
          customer_id: string;
          sales_id: string;
          is_primary?: boolean;
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Update: {
          customer_id?: string;
          sales_id?: string;
          is_primary?: boolean;
          assigned_by?: string | null;
          assigned_at?: string;
        };
        Relationships: [];
      };
      customer_activities: {
        Row: {
          id: string;
          customer_id: string;
          sales_id: string | null;
          type: string;
          note: string | null;
          checkin_lat: number | null;
          checkin_lng: number | null;
          occurred_at: string;
        };
        Insert: {
          id?: string;
          customer_id: string;
          sales_id?: string | null;
          type?: string;
          note?: string | null;
          checkin_lat?: number | null;
          checkin_lng?: number | null;
          occurred_at?: string;
        };
        Update: {
          id?: string;
          customer_id?: string;
          sales_id?: string | null;
          type?: string;
          note?: string | null;
          checkin_lat?: number | null;
          checkin_lng?: number | null;
          occurred_at?: string;
        };
        Relationships: [];
      };
      customer_prices: {
        Row: { customer_id: string; product_id: string; price: number };
        Insert: { customer_id: string; product_id: string; price: number };
        Update: { customer_id?: string; product_id?: string; price?: number };
        Relationships: [];
      };
      quotes: {
        Row: {
          id: string;
          code: string;
          customer_id: string;
          sales_id: string | null;
          status: string;
          subtotal: number;
          discount: number;
          total: number;
          valid_until: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          customer_id: string;
          sales_id?: string | null;
          status?: string;
          subtotal?: number;
          discount?: number;
          total?: number;
          valid_until?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          customer_id?: string;
          sales_id?: string | null;
          status?: string;
          subtotal?: number;
          discount?: number;
          total?: number;
          valid_until?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      quote_items: {
        Row: {
          id: string;
          quote_id: string;
          product_id: string;
          qty: number;
          unit_price: number;
          discount: number;
          line_total: number;
        };
        Insert: {
          id?: string;
          quote_id: string;
          product_id: string;
          qty?: number;
          unit_price?: number;
          discount?: number;
          line_total?: number;
        };
        Update: {
          id?: string;
          quote_id?: string;
          product_id?: string;
          qty?: number;
          unit_price?: number;
          discount?: number;
          line_total?: number;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          code: string;
          customer_id: string;
          sales_id: string | null;
          quote_id: string | null;
          channel: string;
          price_list_id: string | null;
          status: string;
          subtotal: number;
          discount: number;
          total: number;
          payment_method: string | null;
          payment_status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          customer_id: string;
          sales_id?: string | null;
          quote_id?: string | null;
          channel?: string;
          price_list_id?: string | null;
          status?: string;
          subtotal?: number;
          discount?: number;
          total?: number;
          payment_method?: string | null;
          payment_status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          customer_id?: string;
          sales_id?: string | null;
          quote_id?: string | null;
          channel?: string;
          price_list_id?: string | null;
          status?: string;
          subtotal?: number;
          discount?: number;
          total?: number;
          payment_method?: string | null;
          payment_status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          lot_id: string | null;
          qty: number;
          unit_price: number;
          discount: number;
          line_total: number;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          lot_id?: string | null;
          qty?: number;
          unit_price?: number;
          discount?: number;
          line_total?: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          lot_id?: string | null;
          qty?: number;
          unit_price?: number;
          discount?: number;
          line_total?: number;
        };
        Relationships: [];
      };
      payments: {
        Row: { id: string; order_id: string; amount: number; method: string; paid_at: string };
        Insert: { id?: string; order_id: string; amount: number; method: string; paid_at?: string };
        Update: { id?: string; order_id?: string; amount?: number; method?: string; paid_at?: string };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          user_id: string | null;
          table_name: string;
          record_id: string | null;
          action: string;
          old_data: Json | null;
          new_data: Json | null;
          at: string;
        };
        Insert: {
          id?: number;
          user_id?: string | null;
          table_name: string;
          record_id?: string | null;
          action: string;
          old_data?: Json | null;
          new_data?: Json | null;
          at?: string;
        };
        Update: {
          id?: number;
          user_id?: string | null;
          table_name?: string;
          record_id?: string | null;
          action?: string;
          old_data?: Json | null;
          new_data?: Json | null;
          at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      auth_role: { Args: Record<string, never>; Returns: string };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      manages_user: { Args: { target: string }; Returns: boolean };
      is_assigned_customer: { Args: { p_customer: string }; Returns: boolean };
      can: { Args: { p_module: string; p_action: string }; Returns: boolean };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

// ----- Tiện ích lấy kiểu hàng/insert/update -----
type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];

export type { Json };
