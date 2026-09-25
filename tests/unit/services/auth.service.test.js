const mongoose = require("mongoose");
const { changePasswordService } = require("../../../src/services/auth.service");
const { createTestUser } = require("../../helpers/auth.helper");

describe("Unit: AuthService", () => {
  describe("changePasswordService", () => {
    it("should throw 404 if user is not found in database", async () => {
      const nonExistentUserId = new mongoose.Types.ObjectId();

      await expect(
        changePasswordService(nonExistentUserId, {
          currentPassword: "anyPassword123",
          newPassword: "newPassword456",
        }),
      ).rejects.toMatchObject({
        statusCode: 404,
        message: "User not found",
      });
    });
  });
});
