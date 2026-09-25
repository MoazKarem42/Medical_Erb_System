const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const generateToken = require("../../../src/utils/generate.token");
const ROLES = require("../../../src/utils/roles");

describe("Unit: generateToken Utility", () => {
  it("should generate a valid signed JWT containing user payload", () => {
    const mockUser = {
      _id: new mongoose.Types.ObjectId(),
      role: ROLES.ADMIN,
      clinicId: new mongoose.Types.ObjectId(),
    };

    const token = generateToken(mockUser);

    expect(typeof token).toBe("string");

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    expect(decoded._id).toBe(mockUser._id.toString());
    expect(decoded.role).toBe(ROLES.ADMIN);
    expect(decoded.clinicId).toBe(mockUser.clinicId.toString());
    expect(decoded.exp).toBeDefined();
  });

  it("should allow null clinicId for superadmin", () => {
    const mockUser = {
      _id: new mongoose.Types.ObjectId(),
      role: ROLES.SUPERADMIN,
      clinicId: null,
    };

    const token = generateToken(mockUser);
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    expect(decoded._id).toBe(mockUser._id.toString());
    expect(decoded.role).toBe(ROLES.SUPERADMIN);
    expect(decoded.clinicId).toBeNull();
  });
});
