import { ECEResponseFileDetail } from "./ece-response-file-detail";

describe(ECEResponseFileDetail.name, () => {
  it.each([
    ["010010", 10010],
    ["010000", 10000],
    ["000001", 1],
    ["000000", 0],
    ["999999", 999999],
    ["0100XX", NaN],
  ])("Should read CONR remittance field %s as %s cents.", (field, cents) => {
    // Arrange
    const detail = new ECEResponseFileDetail("2".padEnd(144) + field, 2);

    // Act/Assert
    expect(detail.payToSchoolAmount).toBe(cents);
  });
});
