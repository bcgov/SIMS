import { hasReachedAgeOnDate } from "@sims/utilities/date-utils";

describe("DateUtils-hasReachedAgeOnDate", () => {
  const testInputs = [
    // Age reached.
    {
      description: "the birthday is the day before the reference date",
      dateOfBirth: "2015-07-30",
      referenceDate: "2027-07-31",
      expectedResult: true,
    },
    {
      description: "the birthday is exactly on the reference date",
      dateOfBirth: "2015-07-31",
      referenceDate: "2027-07-31",
      expectedResult: true,
    },
    {
      description: "the person is much older than the age",
      dateOfBirth: "1990-01-01",
      referenceDate: "2027-07-31",
      expectedResult: true,
    },
    {
      description: "the reference date is a Date object",
      dateOfBirth: "2015-07-31",
      referenceDate: new Date(2027, 6, 31),
      expectedResult: true,
    },
    {
      description:
        "the person was born on Feb 29 and the birthday is a leap day",
      dateOfBirth: "2016-02-29",
      referenceDate: "2028-02-29",
      expectedResult: true,
    },
    // Age not reached.
    {
      description: "the birthday is the day after the reference date",
      dateOfBirth: "2015-08-01",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the person is much younger than the age",
      dateOfBirth: "2024-01-01",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the reference date is a Date object and age not reached",
      dateOfBirth: "2015-08-01",
      referenceDate: new Date(2027, 6, 31),
      expectedResult: false,
    },
    {
      description: "the person was born on Feb 29 and age is not yet reached",
      dateOfBirth: "2016-02-29",
      referenceDate: "2028-02-28",
      expectedResult: false,
    },
    // Invalid or missing data.
    {
      description: "the date of birth is empty",
      dateOfBirth: "",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the date of birth is partial",
      dateOfBirth: "2015-0",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the date of birth is not a real date",
      dateOfBirth: "2015-02-30",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the date of birth is not in the expected format",
      dateOfBirth: "31/07/2015",
      referenceDate: "2027-07-31",
      expectedResult: false,
    },
    {
      description: "the reference date is missing",
      dateOfBirth: "2015-07-31",
      referenceDate: undefined,
      expectedResult: false,
    },
  ];
  for (const {
    description,
    dateOfBirth,
    referenceDate,
    expectedResult,
  } of testInputs) {
    it(`Should return ${expectedResult} when ${description}.`, () => {
      const result = hasReachedAgeOnDate(dateOfBirth, 12, referenceDate);
      expect(result).toBe(expectedResult);
    });
  }
});
