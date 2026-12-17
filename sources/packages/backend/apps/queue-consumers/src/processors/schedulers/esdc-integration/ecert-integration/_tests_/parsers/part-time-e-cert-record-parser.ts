import { ECertRecordParser } from "./e-cert-record-parser";

/**
 * Parses a part-time e-Cert record information.
 */
export class PartTimeCertRecordParser extends ECertRecordParser {
  constructor(private readonly record: string) {
    super();
  }

  /**
   * Record type.
   */
  get recordType(): string {
    return this.record.substring(0, 2);
  }

  /**
   * Student's first name.
   */
  get firstName(): string {
    return this.record.substring(27, 42).trim();
  }

  /**
   * Student's last name.
   */
  get lastName(): string {
    return this.record.substring(2, 27).trim();
  }

  /**
   * Student's gender.
   */
  get gender(): string {
    return this.record.substring(54, 55);
  }

  /**
   * Disbursement amount.
   * This field includes 2 decimals in the file.
   */
  get disbursementAmount(): number {
    return +this.record.substring(457, 466);
  }

  /**
   * Marital status from application.
   */
  get maritalStatus(): string {
    return this.record.substring(63, 67).trim();
  }

  /**
   * Total of Canada grants and BC total grants (BCSG).
   */
  get totalCanadaAndProvincialGrantsAmount(): number {
    return +this.record.substring(535, 540);
  }

  /**
   * Canada grant for part-time studies (CSPT) amount.
   */
  get csptAmount(): number {
    return +this.record.substring(540, 545);
  }

  /**
   * Canada grant for students with disabilities (CSGP) amount.
   */
  get csgpAmount(): number {
    return +this.record.substring(550, 555);
  }

  /**
   * Canada grant for students with dependants (CSGD) amount.
   */
  get csgdAmount(): number {
    return +this.record.substring(555, 560);
  }

  /**
   * BC total grants (BCSG) amount.
   */
  get totalBCGrantAmount(): number {
    return +this.record.substring(565, 570);
  }

  /**
   * Amount to be sent to the school (tuition remittance).
   * This field includes 2 decimals in the file.
   */
  get schoolAmount(): number {
    return +this.record.substring(722, 729);
  }
}
