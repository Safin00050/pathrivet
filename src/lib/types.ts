export type CheckId = "network" | "rpki" | "visibility" | "holder";

export type AttestMode = "preview" | "live";

export type RpkiStatus = "valid" | "invalid" | "unknown" | "unavailable";

export type EndpointId =
  | "network-info"
  | "prefix-overview"
  | "rpki-validation"
  | "routing-status"
  | "looking-glass"
  | "as-overview";

export type ParsedResource = {
  input: string;
  kind: "ipv4" | "ipv6" | "ipv4-cidr" | "ipv6-cidr";
  lookup: string;
  isPrefix: boolean;
};

export type RoaEntry = {
  origin: string;
  prefix: string;
  maxLength: number | null;
  validity: string;
};

export type UpstreamHop = {
  asn: string;
  observations: number;
};

export type RoutingSnapshot = {
  query: string;
  resolvedPrefix: string | null;
  originatingAsns: string[];
  blockName: string | null;
  blockDescription: string | null;
  holder: string | null;
  announced: boolean | null;
  rpkiStatus: RpkiStatus;
  roas: RoaEntry[];
  visibilityV4Seeing: number | null;
  visibilityV4Total: number | null;
  visibilityV6Seeing: number | null;
  visibilityV6Total: number | null;
  firstSeen: string | null;
  lastSeen: string | null;
  firstSeenOrigin: string | null;
  lastSeenOrigin: string | null;
  routeObjects: string[];
  observedUpstreams: UpstreamHop[];
  asHolder: string | null;
  asAnnounced: boolean | null;
  regionalRegistry: string | null;
  asBlock: string | null;
};

export type PrimusRequestRecord = {
  url: string;
  header: string;
  method: string;
  body: string;
};

export type PrimusResponseResolve = {
  keyName: string;
  parseType: string;
  parsePath: string;
};

export type PrimusAttestationRecord = {
  recipient: string;
  timestamp: number;
  data: string;
  signatures: string[];
  attestors: { attestorAddr: string; url: string }[];
  requestUrl: string;
  requestMethod: string;
  // Fields covered by the attestor signature. Kept verbatim so a later
  // verification can rebuild the exact signed attestation.
  request?: PrimusRequestRecord;
  reponseResolve?: PrimusResponseResolve[];
  attConditions?: string;
  additionParams?: string;
};

export type EndpointProof = {
  endpoint: EndpointId;
  url: string;
  fetchedAt: string;
  httpStatus: number | null;
  responseSha256: string;
  mode: AttestMode;
  attestation: PrimusAttestationRecord | null;
  primusVerified: boolean | null;
};

export type RoutingAttestationBundle = {
  version: 1;
  mode: AttestMode;
  issuedAt: string;
  query: string;
  checks: CheckId[];
  snapshot: RoutingSnapshot;
  proofs: EndpointProof[];
  previewNotice: string | null;
};

export type SignedReceipt = {
  version: 1;
  id: string;
  issuedAt: string;
  bundle: RoutingAttestationBundle;
  signature: string;
};

export type StatusReport = {
  ripestat: {
    reachable: boolean;
    latencyMs: number | null;
    checkedAt: string;
  };
  primus: {
    appIdConfigured: boolean;
    appSecretConfigured: boolean;
    liveSigning: boolean;
  };
  mode: AttestMode;
};
