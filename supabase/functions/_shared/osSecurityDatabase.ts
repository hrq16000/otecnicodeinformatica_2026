/**
 * Contract of the isolated R4/R5 migrations, not a claim about the remote schema.
 * Keep the generated baseline intact; regenerate it from the authorized database
 * only after the coordinated migration. Edge clients type-check against both.
 */
import type { Database } from "../../../src/integrations/supabase/types.ts";

type Session = { id: string; expires_at: string; revoked_at: string | null };
type CodeAttempt = {
  id: string;
  action: "request" | "issue" | "verify";
  principal_hash: string;
  telefone_hash: string;
  created_at: string;
};
type Table<Row, Insert> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Insert>;
  Relationships: [];
};
type Public = Database["public"];

export type OsSecurityDatabase = Omit<Database, "public"> & {
  public: Omit<Public, "Tables" | "Functions"> & {
    Tables: Public["Tables"] & {
      os_public_sessions: Table<Session, {
        id: string;
        expires_at: string;
        revoked_at?: string | null;
      }>;
      os_code_attempts_r5: Table<CodeAttempt, {
        id?: string;
        action: CodeAttempt["action"];
        principal_hash: string;
        telefone_hash: string;
        created_at?: string;
      }>;
    };
    Functions: Public["Functions"] & {
      reserve_os_lookup_r4: {
        Args: { p_ip_hash: string; p_telefone_hash: string };
        Returns: { attempt_id: string; allowed: boolean }[];
      };
      reserve_os_code_attempt_r5: {
        Args: { p_action: CodeAttempt["action"]; p_principal_hash: string; p_telefone_hash: string };
        Returns: boolean;
      };
      request_os_code_r5: {
        Args: { p_ip_hash: string; p_telefone_hash: string; p_telefone_masked: string };
        Returns: boolean;
      };
      issue_os_code_r5: {
        Args: {
          p_id: string;
          p_actor_id: string;
          p_actor_email: string | null;
          p_actor_hash: string;
          p_code_hash: string;
          p_expected_hash: string | null;
          p_expected_attempts: number | null;
          p_expected_expiry: string;
        };
        Returns: {
          status: string;
          telefone_masked: string | null;
          expires_at: string | null;
          issued_at: string | null;
        }[];
      };
      consume_os_code_r5: {
        Args: {
          p_id: string;
          p_expected_hash: string;
          p_expected_attempts: number | null;
          p_expected_expiry: string;
          p_sid: string;
        };
        Returns: boolean;
      };
    };
  };
};
