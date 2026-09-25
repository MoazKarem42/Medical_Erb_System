const sensitiveFields = require("../../../src/utils/sensitive.fields");

describe("Unit: sensitiveFields Utility", () => {
  it("should strip password and __v from plain object", () => {
    const input = {
      _id: "12345",
      name: "John Doe",
      email: "john@example.com",
      password: "secretPassword",
      __v: 0,
      role: "admin",
    };

    const output = sensitiveFields(input);

    expect(output.password).toBeUndefined();
    expect(output.__v).toBeUndefined();
    expect(output._id).toBe("12345");
    expect(output.name).toBe("John Doe");
    expect(output.email).toBe("john@example.com");
    expect(output.role).toBe("admin");
  });

  it("should attach token when provided", () => {
    const input = {
      _id: "12345",
      email: "john@example.com",
      password: "secretPassword",
    };

    const output = sensitiveFields(input, "sample-token-abc");

    expect(output.token).toBe("sample-token-abc");
    expect(output.password).toBeUndefined();
  });

  it("should handle mongoose document with toObject method", () => {
    const mockDoc = {
      toObject: () => ({
        _id: "67890",
        name: "Doctor Jane",
        password: "hashedPassword123",
        __v: 1,
      }),
    };

    const output = sensitiveFields(mockDoc);

    expect(output.password).toBeUndefined();
    expect(output.__v).toBeUndefined();
    expect(output.name).toBe("Doctor Jane");
  });
});
