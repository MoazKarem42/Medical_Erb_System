const generateOTP = require("../../../src/utils/generate.otp");

describe("Unit: generateOTP Utility", () => {
  it("should generate a 6-digit string", () => {
    const otp = generateOTP();

    expect(typeof otp).toBe("string");
    expect(otp).toHaveLength(6);
    expect(otp).toMatch(/^\d{6}$/);
  });

  it("should generate random numbers in the range 100000 to 999999", () => {
    for (let i = 0; i < 50; i++) {
      const otp = generateOTP();
      const num = parseInt(otp, 10);
      expect(num).toBeGreaterThanOrEqual(100000);
      expect(num).toBeLessThanOrEqual(999999);
    }
  });
});
