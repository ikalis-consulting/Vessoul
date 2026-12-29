export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      atlas_group_organizers: {
        Row: {
          added_by: string | null
          created_at: string
          group_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_by?: string | null
          created_at?: string
          group_id: string
          user_id: string
        }
        Update: {
          added_by?: string | null
          created_at?: string
          group_id?: string
          user_id?: string
        }
        Relationships: []
      }
      atlas_groups: {
        Row: {
          closed_at: string | null
          closed_by: string | null
          id: string
          shown_at: string | null
          shown_by: string | null
          shown_round: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          closed_by?: string | null
          id: string
          shown_at?: string | null
          shown_by?: string | null
          shown_round?: string | null
          updated_at?: string
        }
        Update: {
          closed_at?: string | null
          closed_by?: string | null
          id?: string
          shown_at?: string | null
          shown_by?: string | null
          shown_round?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      atlas_lists: {
        Row: {
          data: Json | null
          id: string
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_options: {
        Row: {
          data: Json | null
          id: string
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_questions: {
        Row: {
          data: Json | null
          id: string
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_ranks: {
        Row: {
          data: Json | null
          id: string
          is_test: boolean
          linked_at: string | null
          linked_by: string | null
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_responses: {
        Row: {
          data: Json | null
          id: string
          is_test: boolean
          linked_at: string | null
          linked_by: string | null
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          owner_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      atlas_close_group: {
        Args: { p_actor: string; p_closed: boolean; p_group: string }
        Returns: undefined
      }
      atlas_entry_group: {
        Args: { p_collection: string; p_data: Json }
        Returns: string
      }
      atlas_entry_round: {
        Args: { p_collection: string; p_data: Json }
        Returns: string
      }
      atlas_is_organizer: {
        Args: { p_group: string; p_user: string }
        Returns: boolean
      }
      atlas_link_entry: {
        Args: {
          p_actor: string
          p_collection: string
          p_id: string
          p_owner: string
        }
        Returns: undefined
      }
      atlas_mark_test: {
        Args: {
          p_actor: string
          p_collection: string
          p_id: string
          p_test: boolean
        }
        Returns: undefined
      }
      atlas_show_result: {
        Args: { p_actor: string; p_group: string; p_round: string }
        Returns: undefined
      }
      atlas_user_by_email: { Args: { p_email: string }; Returns: string }
      save_contributor_atlas: {
        Args: {
          p_collection: string
          p_data: Json
          p_id: string
          p_user: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
