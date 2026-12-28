export type ClientType = "student" | "institution" | "aest" | "supportingUsers";

export interface AuthConfig {
  url: string;
  realm: string;
  clientIds: { [K in ClientType]: string };
  openIdConfigurationUrl: string;
  externalSiteMinderLogoutUrl?: string;
}

/**
 * BCeID configuration required to execute the SOAP requests
 * to the BCeID Web Service.
 */
export interface BCeIDConfig {
  /**
   * WSDL endpoint from BCeID Web Service, for instance,
   * https://gws1.test.bceid.ca/webservices/Client/V10/BCeIDService.asmx?wsdl
   */
  wsdlEndpoint: string;
  /**
   * The Online Service Identifier is a unique key given to each Online Service.
   * When you create an Online Service this identifier is generated.
   * This key will be used in conjunction with the service account to
   * determine authorizations to access each method.
   * Linked to the IDIR by BCeID (IDIM team-CITZ Services), ISA required.
   */
  onlineServiceId: string;
  /**
   * The user GUID of the user that will be executing the Web Services calls.
   * This user represents the user from Ministry LDAP and not the user from
   * Keyclock and/or BCeID. The expectation is to receive this as a
   * configurable parameter.
   */
  requesterUserGuid: string;
  /**
   * User and password used to authenticate to the BCeID Web Service.
   * The user name is expected to be in the format Domain\UserName
   * (e.g. IDIR\UserName).
   */
  credential: UserPasswordCredential;
}

export interface GCNotify {
  url: string;
  apiKey: string;
}

export interface Notify {
  url: string;
  apiKey: string;
}

export interface UserPasswordCredential {
  userName: string;
  password: string;
}

export interface ClientCredential {
  clientId: string;
  clientSecret: string;
}

export interface FormsConfig {
  formsUrl: string;
  apiKey: string;
}

export interface SFTPConfig {
  host: string;
  port: number;
  username: string;
  passphrase: string;
  privateKey: string;
}

export interface CRAIntegrationConfig {
  ftpRequestFolder: string;
  ftpResponseFolder: string;
  programAreaCode: string;
  environmentCode: string;
  fileOverdueDays: number;
  /**
   * Number of income verification responses processed before pausing
   * for {@link responseBatchDelayMs}. Every processed response resumes
   * a waiting assessment workflow, hence the batches pace the load
   * generated on Camunda and on the database by the resumed workflows.
   */
  responseBatchSize: number;
  /**
   * Pause, in milliseconds, between income verification response batches.
   * Zero disables the pause.
   */
  responseBatchDelayMs: number;
}

/**
 * T4A integration configuration.
 */
export interface T4AIntegrationConfig {
  /**
   * SFTP root folder where T4A files are located.
   * Expected to have one to many subfolders representing the year
   * the T4A files are for.
   */
  folder: string;
  /**
   * SFTP folder where processed T4A files must be archived.
   * Expected to be an absolute path where all T4A files
   * for all subfolders are moved after processing.
   * No file name conflict expected as the files are moved
   * from their original location with an appended timestamp.
   */
  archiveFolder: string;
}

export interface ATBCIntegrationConfig {
  ATBCLoginEndpoint: string;
  ATBCUserName: string;
  ATBCPassword: string;
  ATBCApp: string;
  ATBCEndpoint: string;
}

export interface ESDCIntegrationConfig {
  ftpRequestFolder: string;
  ftpResponseFolder: string;
  environmentCode: string;
  fileOverdueDays: number;
}

export interface FinanceIntegrationConfig {
  ftpOutputFolder: string;
}

export interface SFASIntegrationConfig {
  ftpReceiveFolder: string;
  ftpSendFolder: string;
}

export interface InstitutionIntegrationConfig {
  ftpRequestFolder: string;
  ftpResponseFolder: string;
}

export interface DatabaseConfiguration {
  databaseName: string;
  isORMCacheDisabled: boolean;
}

export interface RedisConfiguration {
  redisHost: string;
  redisPort: number;
  redisPassword: string;
  redisStandaloneMode: boolean;
  enableOfflineQueue: boolean;
}

export interface CASIntegrationConfig {
  baseUrl: string;
  clientCredential: ClientCredential;
}

export interface S3Configuration {
  endpoint: string;
  clientCredential: ClientCredential;
  region: string;
  defaultBucket: string;
}

export interface QueueDashboardAccess {
  tokenSecret: Buffer;
  tokenExpirationSeconds: number;
  baseURL: string;
}

/**
 * Represents one throttle settings pair.
 */
export interface ThrottleSettings {
  /**
   * Number of milliseconds that each request will last in storage, mapped to
   * the throttler's `ttl`.
   */
  time: number;
  /**
   * Maximum number of requests within the `time` (ttl) limit.
   */
  limit: number;
}

/**
 * Represents all throttle settings available for the API.
 */
export interface ThrottleOptions {
  default: ThrottleSettings;
  aest: ThrottleSettings;
  institutions: ThrottleSettings;
  students: ThrottleSettings;
  supportingUsers: ThrottleSettings;
  external: ThrottleSettings;
}
