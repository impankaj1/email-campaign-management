// Domain type definitions

export interface DNSRecord {
  type: 'TXT' | 'CNAME' | 'MX';
  name: string;
  value: string;
  priority?: number;
}

export interface OperationalVerificationStatus {
  status: 'success' | 'partial' | 'failed';
  verified: string[]; // e.g., ["spf", "dkim"]
  missing: string[]; // e.g., ["dmarc"]
  incorrect: string[]; // Records found but don't match
  details: Record<string, string>; // Specific error messages
}

export interface Domain {
  id: string;
  organization_id: string;
  domain: string;
  is_verified: boolean;
  is_primary: boolean;
  verification_token: string;
  verification_method: 'txt' | 'cname' | 'mx';
  dns_records: DNSRecord[];
  verified_at?: string;
  last_checked_at?: string;

  // DKIM configuration
  dkim_selector: string;
  dkim_public_key: string;
  dkim_verified: boolean;

  // SPF and DMARC
  spf_record: string;
  spf_verified: boolean;
  dmarc_record: string;
  dmarc_verified: boolean;

  // Operational verification
  last_operational_check_at?: string;
  operational_verification_status?: OperationalVerificationStatus;

  domain_metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface DomainCreate {
  domain: string;
}

export interface DomainUpdate {
  is_primary?: boolean;
  domain_metadata?: Record<string, any>;
}

export interface DomainVerificationResponse {
  domain: string;
  is_verified: boolean;
  verified_at?: string;
  message: string;
  dns_records_found: Record<string, string>;
  operational_records_status?: OperationalVerificationStatus;
}

export interface DKIMKeysResponse {
  dkim_selector: string;
  dkim_public_key: string;
  message: string;
}
