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
      arti_usage: {
        Row: {
          created_at: string
          day: string
          hits: number
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          hits?: number
          key: string
        }
        Update: {
          created_at?: string
          day?: string
          hits?: number
          key?: string
        }
        Relationships: []
      }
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
      atlas_invites: {
        Row: {
          created_at: string
          created_by: string
          group_id: string
          id: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          group_id: string
          id?: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          created_by?: string
          group_id?: string
          id?: string
          revoked_at?: string | null
          token_hash?: string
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
      atlas_participants: {
        Row: {
          created_at: string
          group_id: string
          id: string
          invite_id: string
          name: string
          return_hash: string
          return_replaced_at: string | null
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id: string
          id?: string
          invite_id: string
          name: string
          return_hash: string
          return_replaced_at?: string | null
          role?: string
        }
        Update: {
          created_at?: string
          group_id?: string
          id?: string
          invite_id?: string
          name?: string
          return_hash?: string
          return_replaced_at?: string | null
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "atlas_participants_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "atlas_invites"
            referencedColumns: ["id"]
          },
        ]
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
          offered_to: string | null
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          offered_to?: string | null
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          offered_to?: string | null
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_rate: {
        Row: {
          bucket: string
          hits: number
          key: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          key: string
        }
        Update: {
          bucket?: string
          hits?: number
          key?: string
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
          offered_to: string | null
          owner_id: string | null
        }
        ComputedFields: never
        Insert: {
          data?: Json | null
          id: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          offered_to?: string | null
          owner_id?: string | null
        }
        Update: {
          data?: Json | null
          id?: string
          is_test?: boolean
          linked_at?: string | null
          linked_by?: string | null
          offered_to?: string | null
          owner_id?: string | null
        }
        Relationships: []
      }
      atlas_review_answers: {
        Row: {
          answer_fingerprint: string
          answer_kind: string
          condition_text: string
          current: boolean
          id: string
          recorded_at: string
          snapshot_id: string
          source_response_id: string
        }
        ComputedFields: never
        Insert: {
          answer_fingerprint: string
          answer_kind: string
          condition_text?: string
          current?: boolean
          id?: string
          recorded_at?: string
          snapshot_id: string
          source_response_id: string
        }
        Update: {
          answer_fingerprint?: string
          answer_kind?: string
          condition_text?: string
          current?: boolean
          id?: string
          recorded_at?: string
          snapshot_id?: string
          source_response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "atlas_review_answers_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "atlas_review_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atlas_review_answers_source_response_id_fkey"
            columns: ["source_response_id"]
            isOneToOne: false
            referencedRelation: "atlas_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      atlas_review_owner_responses: {
        Row: {
          id: string
          proposed_revision: string
          recorded_at: string
          reply: string
          responding_organizer: string
          review_answer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          proposed_revision?: string
          recorded_at?: string
          reply: string
          responding_organizer: string
          review_answer_id: string
        }
        Update: {
          id?: string
          proposed_revision?: string
          recorded_at?: string
          reply?: string
          responding_organizer?: string
          review_answer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "atlas_review_owner_responses_review_answer_id_fkey"
            columns: ["review_answer_id"]
            isOneToOne: false
            referencedRelation: "atlas_review_answers"
            referencedColumns: ["id"]
          },
        ]
      }
      atlas_review_snapshots: {
        Row: {
          current: boolean
          group_id: string
          group_order: NonNullable<Json>
          id: string
          options: NonNullable<Json>
          rankings_count: number
          recorded_at: string
          result_key: string
          round_key: string
          version_fingerprint: string
          wording_recorded_at_reveal: boolean
        }
        ComputedFields: never
        Insert: {
          current?: boolean
          group_id: string
          group_order: NonNullable<Json>
          id?: string
          options: NonNullable<Json>
          rankings_count?: number
          recorded_at?: string
          result_key: string
          round_key: string
          version_fingerprint: string
          wording_recorded_at_reveal?: boolean
        }
        Update: {
          current?: boolean
          group_id?: string
          group_order?: NonNullable<Json>
          id?: string
          options?: NonNullable<Json>
          rankings_count?: number
          recorded_at?: string
          result_key?: string
          round_key?: string
          version_fingerprint?: string
          wording_recorded_at_reveal?: boolean
        }
        Relationships: []
      }
      atlas_shown_rounds: {
        Row: {
          group_id: string
          round: string
          shown_at: string
          shown_by: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          round: string
          shown_at?: string
          shown_by: string
        }
        Update: {
          group_id?: string
          round?: string
          shown_at?: string
          shown_by?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      arti_guest_atlas: { Args: Record<PropertyKey, never>; Returns: Json }
      arti_purge: { Args: Record<PropertyKey, never>; Returns: number }
      arti_refund: {
        Args: { p_day: string; p_keys: string[] }
        Returns: undefined
      }
      arti_reserve: {
        Args: { p_day: string; p_keys: string[]; p_max: number[] }
        Returns: number
      }
      atlas_answer_offer: {
        Args: {
          p_accept: boolean
          p_collection: string
          p_id: string
          p_user: string
        }
        Returns: undefined
      }
      atlas_close_group: {
        Args: { p_actor: string; p_closed: boolean; p_group: string }
        Returns: undefined
      }
      atlas_create_invite: {
        Args: { p_actor: string; p_group: string; p_token_hash: string }
        Returns: string
      }
      atlas_delete_my_answers: {
        Args: { p_return_hash: string }
        Returns: number
      }
      atlas_entry_group: {
        Args: { p_collection: string; p_data: Json }
        Returns: string
      }
      atlas_entry_round: {
        Args: { p_collection: string; p_data: Json }
        Returns: string
      }
      atlas_hide_result: {
        Args: { p_actor: string; p_group: string; p_round: string }
        Returns: undefined
      }
      atlas_is_organizer: {
        Args: { p_group: string; p_user: string }
        Returns: boolean
      }
      atlas_join: {
        Args: {
          p_name: string
          p_return_hash: string
          p_role: string
          p_token_hash: string
          p_visitor: string
        }
        Returns: string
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
      atlas_rate_ok: {
        Args: { p_key: string; p_max: number; p_window: string }
        Returns: boolean
      }
      atlas_replace_return: {
        Args: { p_new_hash: string; p_old_hash: string }
        Returns: undefined
      }
      atlas_review_basis: { Args: { p_group: string }; Returns: string }
      atlas_review_register: {
        Args: {
          p_at_reveal: boolean
          p_basis: string
          p_count: number
          p_group: string
          p_options: Json
          p_order: Json
          p_result: string
          p_round: string
        }
        Returns: string
      }
      atlas_review_reply: {
        Args: {
          p_actor: string
          p_answer: string
          p_reply: string
          p_revision: string
        }
        Returns: undefined
      }
      atlas_review_round: { Args: { p_group: string }; Returns: string }
      atlas_review_sync_answer: {
        Args: { p_source: string }
        Returns: undefined
      }
      atlas_revoke_invite: {
        Args: { p_actor: string; p_invite: string }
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
