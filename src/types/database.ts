import type { ShoppingItem, ShoppingList, ShoppingStore } from "../lib/shopping/list";
import type { LocationRow, PreferenceRow } from "../lib/weather/contracts";

type RhythmTable<R, I> = { Row: R; Insert: I; Update: Partial<I>; Relationships: [] };

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type LocationDependencySummaryDatabaseRow = {
  entity_id: string;
  storage_count: number;
  position_count: number;
  active_direct_items_count: number;
  active_nested_items_count: number;
  active_items_count: number;
  archived_direct_items_count: number;
  archived_nested_items_count: number;
  archived_items_count: number;
  total_distinct_items_count: number;
  primary_location_links_count: number;
  non_primary_location_links_count: number;
  total_location_links_count: number;
  requires_item_resolution: boolean;
  requires_subtree_deletion: boolean;
  can_delete_immediately: boolean;
};

export type LocationDetachDatabaseRow = {
  status: string;
  detached_item_count: number;
  detached_link_count: number;
  active_item_count: number;
  archived_item_count: number;
};

export type LocationMoveDatabaseRow = {
  status: string;
  moved_item_count: number;
  active_item_count: number;
  archived_item_count: number;
  reused_target_link_count: number;
  created_target_link_count: number;
  removed_source_link_count: number;
};

export type LocationDeleteResolutionDatabaseRow = {
  status: string;
  resolution: string;
  deleted_storage_location_l3_id: string;
  affected_item_count: number;
  active_item_count: number;
  archived_item_count: number;
  moved_item_count: number;
  detached_link_count: number;
  reused_target_link_count: number;
  created_target_link_count: number;
};
export type StorageLocationL2DeleteResolutionDatabaseRow = {
  status: string;
  resolution: string;
  deleted_storage_location_l2_id: string;
  deleted_storage_location_l3_count: number;
  affected_item_count: number;
  active_item_count: number;
  archived_item_count: number;
  moved_item_count: number;
  detached_link_count: number;
  reused_target_link_count: number;
  created_target_link_count: number;
  removed_source_link_count: number;
};

export type RoomDeleteResolutionDatabaseRow = {
  status: string;
  resolution: string;
  deleted_room_id: string;
  deleted_storage_location_l2_count: number;
  deleted_storage_location_l3_count: number;
  affected_item_count: number;
  active_item_count: number;
  archived_item_count: number;
  moved_item_count: number;
  detached_link_count: number;
  reused_target_link_count: number;
  created_target_link_count: number;
  removed_source_link_count: number;
};

export type HouseholdInvitationRow = {
  id: string;
  household_id: string;
  email: string;
  target_role: "dorosły" | "dziecko";
  status: "pending" | "accepted" | "revoked";
  token_hash: string;
  created_by: string;
  created_at: string;
  expires_at: string;
  accepted_by: string | null;
  accepted_at: string | null;
  revoked_at: string | null;
  replaces_id: string | null;
};

export type HouseholdMemberRow = {
  id: string;
  imie: string;
  avatar_url: string | null;
  rola: Database["public"]["Enums"]["profile_role"];
  email: string | null;
  status: Database["public"]["Enums"]["profile_status"] | null;
  created_at: string | null;
};

export type IssuedInvitationRow = {
  invitation_id: string;
  token: string;
  expires_at: string;
};

export type InvitationInspectionRow = {
  state:
    | "invalid"
    | "used"
    | "revoked"
    | "expired"
    | "login_required"
    | "registration_required"
    | "awaiting_verification"
    | "wrong_email"
    | "other_household"
    | "ready"
    | "already_member";
  invitation_email: string | null;
  account_exists: boolean;
  household_name: string | null;
  target_role: "dorosły" | "dziecko" | null;
  suggested_name: string | null;
  member_role: Database["public"]["Enums"]["profile_role"] | null;
};

export type InvitationAcceptanceRow = {
  household_id: string;
  outcome: "accepted" | "already_member";
  role: Database["public"]["Enums"]["profile_role"];
};

export type Database = {
  public: {
    Tables: {
      shopping_store: {
        Row: ShoppingStore & { household_id: string; created_at: string };
        Insert: { id?: string; household_id: string; name: string };
        Update: { name: string };
        Relationships: [];
      };
      shopping_item: {
        Row: ShoppingItem & { household_id: string; created_at: string };
        Insert: { id?: string; household_id: string; name: string; store_id?: string | null };
        Update: Partial<Pick<ShoppingItem, "store_id" | "name" | "purchased">>;
        Relationships: [];
      };
      household_weather_location: RhythmTable<LocationRow, Pick<LocationRow, "household_id" | "city" | "country"> & Partial<Omit<LocationRow, "household_id" | "city" | "country">>>;
      profile_appearance_preferences: RhythmTable<PreferenceRow, Pick<PreferenceRow, "profil_id" | "household_id"> & Partial<Omit<PreferenceRow, "profil_id" | "household_id">>>;
      weather_location_cache: RhythmTable<{location_key:string;payload:Json|null;expires_at:string|null;retry_at:string|null;lease_until:string|null;lease_token:string|null},{location_key:string;payload?:Json|null;expires_at?:string|null;retry_at?:string|null;lease_until?:string|null;lease_token?:string|null}>;
      household_invitation: {
        Row: HouseholdInvitationRow;
        Insert: never;
        Update: never;
        Relationships: [];
      };
      household_invitation_event: {
        Row: {
          id: string;
          invitation_id: string;
          household_id: string;
          profil_id: string;
          event: "created" | "accepted" | "revoked" | "delivery_failed";
          reason:
            | "manual"
            | "renewed"
            | "expired_replaced"
            | "alternative_accepted"
            | "smtp_auth"
            | "smtp_rate_limit"
            | "smtp_rejected"
            | "smtp_timeout"
            | "smtp_transport"
            | null;
          timestamp: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      category: {
        Row: {
          id: string;
          household_id: string | null;
          key: string | null;
          nazwa: string;
          ikona: string | null;
          kolor: string | null;
          czy_systemowa: boolean;
          widoczna_dla_dzieci: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id?: string | null;
          key?: string | null;
          nazwa: string;
          ikona?: string | null;
          kolor?: string | null;
          czy_systemowa: boolean;
          widoczna_dla_dzieci: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string | null;
          key?: string | null;
          nazwa?: string;
          ikona?: string | null;
          kolor?: string | null;
          czy_systemowa?: boolean;
          widoczna_dla_dzieci?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      file: {
        Row: {
          id: string;
          item_id: string | null;
          household_id: string | null;
          nazwa: string;
          plik_url: string;
          typ: Database["public"]["Enums"]["file_type"];
          rozmiar_kb: number;
          czy_zaszyfrowany: boolean;
          created_by_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id?: string | null;
          household_id?: string | null;
          nazwa: string;
          plik_url: string;
          typ: Database["public"]["Enums"]["file_type"];
          rozmiar_kb: number;
          czy_zaszyfrowany: boolean;
          created_by_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string | null;
          household_id?: string | null;
          nazwa?: string;
          plik_url?: string;
          typ?: Database["public"]["Enums"]["file_type"];
          rozmiar_kb?: number;
          czy_zaszyfrowany?: boolean;
          created_by_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      household: {
        Row: {
          id: string;
          nazwa: string;
          typ: Database["public"]["Enums"]["household_type"];
          kod_zaproszenia: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          nazwa: string;
          typ: Database["public"]["Enums"]["household_type"];
          kod_zaproszenia?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nazwa?: string;
          typ?: Database["public"]["Enums"]["household_type"];
          kod_zaproszenia?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item: {
        Row: {
          id: string;
          household_id: string;
          category_id: string;
          nazwa: string;
          opis: string | null;
          typ: Database["public"]["Enums"]["item_type"];
          ilosc: number | null;
          jednostka: string | null;
          termin_waznosci: string | null;
          opiekun_id: string | null;
          status: Database["public"]["Enums"]["item_status"];
          archived_at: string | null;
          status_before_archive: Database["public"]["Enums"]["item_status"] | null;
          przechowywany_w_sejfie: boolean;
          miniatura_url: string | null;
          notatki: string | null;
          created_by_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          category_id: string;
          nazwa: string;
          opis?: string | null;
          typ: Database["public"]["Enums"]["item_type"];
          ilosc?: number | null;
          jednostka?: string | null;
          termin_waznosci?: string | null;
          opiekun_id?: string | null;
          status: Database["public"]["Enums"]["item_status"];
          archived_at?: string | null;
          status_before_archive?: Database["public"]["Enums"]["item_status"] | null;
          przechowywany_w_sejfie?: boolean;
          miniatura_url?: string | null;
          notatki?: string | null;
          created_by_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          category_id?: string;
          nazwa?: string;
          opis?: string | null;
          typ?: Database["public"]["Enums"]["item_type"];
          ilosc?: number | null;
          jednostka?: string | null;
          termin_waznosci?: string | null;
          opiekun_id?: string | null;
          status?: Database["public"]["Enums"]["item_status"];
          archived_at?: string | null;
          status_before_archive?: Database["public"]["Enums"]["item_status"] | null;
          przechowywany_w_sejfie?: boolean;
          miniatura_url?: string | null;
          notatki?: string | null;
          created_by_id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_location: {
        Row: {
          id: string;
          item_id: string;
          storage_location_l3_id: string | null;
          room_id: string | null;
          storage_location_l2_id: string | null;
          czy_glowna: boolean;
          notatka: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          storage_location_l3_id?: string | null;
          room_id?: string | null;
          storage_location_l2_id?: string | null;
          czy_glowna: boolean;
          notatka?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          storage_location_l3_id?: string | null;
          room_id?: string | null;
          storage_location_l2_id?: string | null;
          czy_glowna?: boolean;
          notatka?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      log: {
        Row: {
          id: string;
          household_id: string;
          profil_id: string;
          akcja: Database["public"]["Enums"]["log_action"];
          typ_obiektu: Database["public"]["Enums"]["log_object_type"];
          obiekt_id: string;
          zmiana_przed: Json | null;
          zmiana_po: Json | null;
          szczegoly: string | null;
          timestamp: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          profil_id: string;
          akcja: Database["public"]["Enums"]["log_action"];
          typ_obiektu: Database["public"]["Enums"]["log_object_type"];
          obiekt_id: string;
          zmiana_przed?: Json | null;
          zmiana_po?: Json | null;
          szczegoly?: string | null;
          timestamp?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          profil_id?: string;
          akcja?: Database["public"]["Enums"]["log_action"];
          typ_obiektu?: Database["public"]["Enums"]["log_object_type"];
          obiekt_id?: string;
          zmiana_przed?: Json | null;
          zmiana_po?: Json | null;
          szczegoly?: string | null;
          timestamp?: string;
        };
        Relationships: [];
      };
      profile: {
        Row: {
          id: string;
          household_id: string;
          imie: string;
          email: string;
          rola: Database["public"]["Enums"]["profile_role"];
          avatar_url: string | null;
          status: Database["public"]["Enums"]["profile_status"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          household_id: string;
          imie: string;
          email: string;
          rola: Database["public"]["Enums"]["profile_role"];
          avatar_url?: string | null;
          status: Database["public"]["Enums"]["profile_status"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          imie?: string;
          email?: string;
          rola?: Database["public"]["Enums"]["profile_role"];
          avatar_url?: string | null;
          status?: Database["public"]["Enums"]["profile_status"];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profile_dashboard_preferences: {
        Row: {
          profil_id: string;
          visible_modules: string[];
          module_order: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          profil_id: string;
          visible_modules?: string[];
          module_order?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          profil_id?: string;
          visible_modules?: string[];
          module_order?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      room: {
        Row: {
          id: string;
          household_id: string;
          nazwa: string;
          typ: string;
          ikona: string | null;
          opis: string | null;
          kolejność: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          household_id: string;
          nazwa: string;
          typ: string;
          ikona?: string | null;
          opis?: string | null;
          kolejność: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          household_id?: string;
          nazwa?: string;
          typ?: string;
          ikona?: string | null;
          opis?: string | null;
          kolejność?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      storage_location_l2: {
        Row: {
          id: string;
          room_id: string;
          nazwa: string;
          typ: string;
          ikona: string | null;
          opis: string | null;
          kolejność: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          nazwa: string;
          typ: string;
          ikona?: string | null;
          opis?: string | null;
          kolejność: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          nazwa?: string;
          typ?: string;
          ikona?: string | null;
          opis?: string | null;
          kolejność?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      storage_location_l3: {
        Row: {
          id: string;
          storage_location_l2_id: string;
          nazwa: string;
          ikona: string | null;
          opis: string | null;
          kod_lokalizacji: string;
          identyfikator_qr: string | null;
          identyfikator_nfc: string | null;
          kolejność: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          storage_location_l2_id: string;
          nazwa: string;
          ikona?: string | null;
          opis?: string | null;
          kod_lokalizacji: string;
          identyfikator_qr?: string | null;
          identyfikator_nfc?: string | null;
          kolejność: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          storage_location_l2_id?: string;
          nazwa?: string;
          ikona?: string | null;
          opis?: string | null;
          kod_lokalizacji?: string;
          identyfikator_qr?: string | null;
          identyfikator_nfc?: string | null;
          kolejność?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      name_shopping_list: {
        Args: { item_ids: string[]; list_name: string; existing_id: string | null };
        Returns: string;
      };
      read_shopping_list: { Args: Record<never, never>; Returns: ShoppingList };
      move_shopping_items: { Args: { item_ids: string[]; destination: string | null }; Returns: number };
      weather_cache_claim: {Args: {p_key:string}; Returns:Json};
      weather_cache_finish: {Args: {p_key:string;p_token:string;p_payload:Json;p_retry_seconds?:number}; Returns:boolean};
      get_household_members: {
        Args: Record<PropertyKey, never>;
        Returns: HouseholdMemberRow[];
      };
      create_household_invitation: {
        Args: { p_email: string; p_target_role: "dorosły" | "dziecko" };
        Returns: IssuedInvitationRow[];
      };
      renew_household_invitation: {
        Args: { p_invitation_id: string };
        Returns: IssuedInvitationRow[];
      };
      revoke_household_invitation: {
        Args: { p_invitation_id: string };
        Returns: undefined;
      };
      compensate_household_invitation_delivery_failure: {
        Args: { p_failure_class: string; p_invitation_id: string };
        Returns: undefined;
      };
      inspect_household_invitation: {
        Args: { p_token: string };
        Returns: InvitationInspectionRow[];
      };
      accept_household_invitation: {
        Args: { p_token: string; p_imie: string };
        Returns: InvitationAcceptanceRow[];
      };
      archive_item: {
        Args: { p_item_id: string };
        Returns: string;
      };
      copy_furniture_with_storage: {
        Args: {
          p_copy_storage?: boolean;
          p_name: string;
          p_storage_location_l2_id: string;
          p_target_room_id: string;
        };
        Returns: {
          copied_name: string;
          copied_storage_count: number;
          new_furniture_id: string;
        }[];
      };
      copy_item: {
        Args: {
          p_item_id: string;
          p_name: string;
          p_target_storage_location_l3_id?: string | null;
        };
        Returns: {
          copied_name: string;
          new_item_id: string;
          target_storage_id: string | null;
        }[];
      };
      copy_room_with_structure: {
        Args: {
          p_copy_structure?: boolean;
          p_name: string;
          p_room_id: string;
        };
        Returns: {
          copied_furniture_count: number;
          copied_name: string;
          copied_storage_count: number;
          new_room_id: string;
        }[];
      };
      copy_storage_space: {
        Args: {
          p_name: string;
          p_storage_location_l3_id: string;
          p_target_storage_location_l2_id: string;
        };
        Returns: { copied_name: string; new_storage_id: string }[];
      };
      detach_items_from_room_location: {
        Args: { p_room_id: string };
        Returns: LocationDetachDatabaseRow[];
      };
      detach_items_from_storage_location_l2: {
        Args: { p_storage_location_l2_id: string };
        Returns: LocationDetachDatabaseRow[];
      };
      detach_items_from_storage_location_l3: {
        Args: { p_storage_location_l3_id: string };
        Returns: LocationDetachDatabaseRow[];
      };
      delete_storage_location_l3_with_resolution: {
        Args: {
          p_storage_location_l3_id: string;
          p_resolution: string;
          p_target_storage_location_l3_id: string | null;
          p_expected_distinct_item_count: number;
          p_expected_location_link_count: number;
        };
        Returns: LocationDeleteResolutionDatabaseRow[];
      };
      delete_storage_location_l2_with_resolution: {
        Args: {
          p_storage_location_l2_id: string;
          p_resolution: string;
          p_target_storage_location_l3_id: string | null;
          p_expected_storage_location_l3_count: number;
          p_expected_distinct_item_count: number;
          p_expected_location_link_count: number;
        };
        Returns: StorageLocationL2DeleteResolutionDatabaseRow[];
      };
      delete_room_with_resolution: {
        Args: {
          p_room_id: string;
          p_resolution: string;
          p_target_storage_location_l3_id: string | null;
          p_expected_storage_location_l2_count: number;
          p_expected_storage_location_l3_count: number;
          p_expected_distinct_item_count: number;
          p_expected_location_link_count: number;
        };
        Returns: RoomDeleteResolutionDatabaseRow[];
      };
      move_primary_items_from_location: {
        Args: {
          p_source_type: string;
          p_source_id: string;
          p_target_storage_location_l3_id: string;
        };
        Returns: LocationMoveDatabaseRow[];
      };
      create_household_with_admin: {
        Args: {
          p_imie: string;
          p_nazwa: string;
          p_typ: Database["public"]["Enums"]["household_type"];
        };
        Returns: string;
      };
      current_household_id: {
        Args: Record<PropertyKey, never>;
        Returns: string | null;
      };
      current_profile_role: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["profile_role"] | null;
      };
      delete_item_permanently: {
        Args: { p_item_id: string };
        Returns: string;
      };

      get_room_location_dependency_summary: {
        Args: { p_room_id: string };
        Returns: LocationDependencySummaryDatabaseRow[];
      };
      get_storage_location_l2_dependency_summary: {
        Args: { p_storage_location_l2_id: string };
        Returns: LocationDependencySummaryDatabaseRow[];
      };
      get_storage_location_l3_dependency_summary: {
        Args: { p_storage_location_l3_id: string };
        Returns: LocationDependencySummaryDatabaseRow[];
      };
      generate_test_data: {
        Args: { p_dataset_type: string };
        Returns: Record<string, unknown>;
      };
      is_household_admin: {
        Args: { target_household_id: string };
        Returns: boolean;
      };
      restore_item: {
        Args: {
          p_item_id: string;
          p_legacy_target_status?: Database["public"]["Enums"]["item_status"] | null;
        };
        Returns: string;
      };
      set_item_primary_location: {
        Args: {
          p_item_id: string;
          p_storage_location_l3_id?: string | null;
          p_storage_location_l2_id?: string | null;
          p_room_id?: string | null;
        };
        Returns: undefined;
      };
    };
    Enums: {
      file_type: "zdjecie" | "skan" | "pdf" | "dokument";
      household_type: "dom" | "mieszkanie" | "garaż";
      item_status: "w domu" | "zużyte" | "pożyczone" | "archiwalne";
      item_type: "unikalny" | "zapas" | "zestaw";
      log_action:
        | "DODANO"
        | "EDYTOWANO"
        | "PRZESUNIĘTO"
        | "USUNIĘTO"
        | "ZMIENIONO_ILOŚĆ";
      log_object_type: "ITEM" | "ROOM" | "CATEGORY" | "PROFILE";
      profile_role: "admin" | "dorosły" | "dziecko" | "gość";
      profile_status: "aktywny" | "zaproszony" | "nieaktywny";
    };
    CompositeTypes: Record<never, never>;
  };
};
