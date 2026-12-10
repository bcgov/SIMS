import { ECEResponseFileDetail } from "../../ece-response-file-detail";

const RESPONSE_DETAIL_RECORD =
  "2AJBHAWDVALUEIDBCAG000153000999999999LASTNAME                 FIRSTNAME      20010326APPLNUMBER0489311     060202301092023062220230401YENRLDATENREMI00";

describe(ECEResponseFileDetail.name, () => {
  it.each([
    ["010010", 100.1],
    ["010000", 100],
    ["000001", 0.01],
    ["000000", 0],
    ["999999", 9999.99],
    ["0100XX", NaN],
  ])("Should read CONR remittance field %s as %s dollars.", (field, amount) => {
    // Arrange
    const detail = new ECEResponseFileDetail(
      RESPONSE_DETAIL_RECORD.replace("REMI00", field),
      2,
    );

    // Act/Assert
    expect(detail.payToSchoolAmount).toBe(amount);
  });
});
