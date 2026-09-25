const request = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../../../src/app");
const User = require("../../../src/models/user.model");
const {
  createTestUser,
  createAuthenticatedUser,
} = require("../../helpers/auth.helper");
const { SUCCESS, FAIL, ERROR } = require("../../../src/utils/http.status");
const { SALT_ROUNDS } = require("../../../src/utils/constants");

// Mock external email service
jest.mock("../../../src/services/email.service", () => ({
  sendOTPEmail: jest.fn().mockResolvedValue(true),
}));

const { sendOTPEmail } = require("../../../src/services/email.service");

describe("Auth - Password Reset & Recovery Flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("POST /api/auth/forget-password", () => {
    describe("Validation", () => {
      it("should reject request when email is missing", async () => {
        const response = await request(app)
          .post("/api/auth/forget-password")
          .send({});

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Email Is Required");
      });

      it("should reject request when email format is invalid", async () => {
        const response = await request(app)
          .post("/api/auth/forget-password")
          .send({ email: "invalid-email" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Invalid Email");
      });
    });

    describe("Business Rules", () => {
      it("should return 404 when email does not exist", async () => {
        const response = await request(app)
          .post("/api/auth/forget-password")
          .send({ email: "notfound@example.com" });

        expect(response.status).toBe(404);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("No User Found With This Email");
        expect(sendOTPEmail).not.toHaveBeenCalled();
      });
    });

    describe("Success Flow", () => {
      it("should generate hashed OTP, save expiration, and send email to existing user", async () => {
        const { user } = await createTestUser({
          email: "recovery@example.com",
          name: "Recovery User",
        });

        const response = await request(app)
          .post("/api/auth/forget-password")
          .send({ email: "recovery@example.com" });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(SUCCESS);
        expect(response.body.data.message).toBe("OTP Sent Successfully");

        // Verify email mock was called with correct parameters
        expect(sendOTPEmail).toHaveBeenCalledTimes(1);
        const [recipientEmail, otpSent, recipientName] = sendOTPEmail.mock.calls[0];
        expect(recipientEmail).toBe("recovery@example.com");
        expect(recipientName).toBe("Recovery User");
        expect(otpSent).toMatch(/^\d{6}$/);

        // Verify database state: OTP should be hashed and expiration set
        const updatedUser = await User.findById(user._id).select("+passwordResetCode");
        expect(updatedUser.passwordResetCode).toBeDefined();
        expect(updatedUser.passwordResetCode).not.toBe(otpSent); // Must be hashed!
        const isMatched = await bcrypt.compare(otpSent, updatedUser.passwordResetCode);
        expect(isMatched).toBe(true);

        expect(updatedUser.passwordResetExpires).toBeDefined();
        expect(new Date(updatedUser.passwordResetExpires).getTime()).toBeGreaterThan(Date.now());
        expect(updatedUser.resetCodeVerified).toBe(false);
      });
    });
  });

  describe("POST /api/auth/verify-otp", () => {
    describe("Validation", () => {
      it("should reject request when email is missing", async () => {
        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ otp: "123456" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Email Is Required");
      });

      it("should reject request when OTP is missing", async () => {
        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: "user@example.com" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Otp Is Required");
      });
    });

    describe("Business Rules", () => {
      it("should return 404 when email does not exist", async () => {
        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: "unknown@example.com", otp: "123456" });

        expect(response.status).toBe(404);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("No User Found With This Email");
      });

      it("should return 404 when no OTP request was initiated", async () => {
        const { user } = await createTestUser();

        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: user.email, otp: "123456" });

        expect(response.status).toBe(404);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("No OTP Request Found");
      });

      it("should reject verification when OTP is expired", async () => {
        const plainOtp = "123456";
        const hashedOtp = await bcrypt.hash(plainOtp, SALT_ROUNDS);

        const { user } = await createTestUser();
        await User.findByIdAndUpdate(user._id, {
          passwordResetCode: hashedOtp,
          passwordResetExpires: new Date(Date.now() - 1000 * 60), // Expired 1 min ago
          resetCodeVerified: false,
        });

        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: user.email, otp: plainOtp });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("Otp Has Expired");
      });

      it("should reject verification when OTP does not match", async () => {
        const plainOtp = "123456";
        const hashedOtp = await bcrypt.hash(plainOtp, SALT_ROUNDS);

        const { user } = await createTestUser();
        await User.findByIdAndUpdate(user._id, {
          passwordResetCode: hashedOtp,
          passwordResetExpires: new Date(Date.now() + 1000 * 60 * 10),
          resetCodeVerified: false,
        });

        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: user.email, otp: "999999" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("Invalid OTP");
      });
    });

    describe("Success Flow", () => {
      it("should successfully verify OTP and update resetCodeVerified in database", async () => {
        const plainOtp = "654321";
        const hashedOtp = await bcrypt.hash(plainOtp, SALT_ROUNDS);

        const { user } = await createTestUser();
        await User.findByIdAndUpdate(user._id, {
          passwordResetCode: hashedOtp,
          passwordResetExpires: new Date(Date.now() + 1000 * 60 * 10),
          resetCodeVerified: false,
        });

        const response = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: user.email, otp: plainOtp });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(SUCCESS);
        expect(response.body.data.message).toBe("OTP Verified Successfully");

        // Verify database state: resetCodeVerified should now be true
        const updatedUser = await User.findById(user._id);
        expect(updatedUser.resetCodeVerified).toBe(true);
      });
    });
  });

  describe("POST /api/auth/reset-password", () => {
    describe("Validation", () => {
      it("should reject request when email is missing", async () => {
        const response = await request(app)
          .post("/api/auth/reset-password")
          .send({ password: "newPassword123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Email Is Required");
      });

      it("should reject request when password is missing", async () => {
        const response = await request(app)
          .post("/api/auth/reset-password")
          .send({ email: "user@example.com" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Password Is Required");
      });

      it("should reject request when password is shorter than 6 characters", async () => {
        const response = await request(app)
          .post("/api/auth/reset-password")
          .send({ email: "user@example.com", password: "123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Password must be at least 6 characters");
      });
    });

    describe("Business Rules", () => {
      it("should return 404 when email does not exist", async () => {
        const response = await request(app)
          .post("/api/auth/reset-password")
          .send({ email: "missing@example.com", password: "newPassword123" });

        expect(response.status).toBe(404);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("No User Found With This Email");
      });

      it("should reject reset if OTP was not verified first", async () => {
        const { user } = await createTestUser();
        // User has not verified OTP
        await User.findByIdAndUpdate(user._id, { resetCodeVerified: false });

        const response = await request(app)
          .post("/api/auth/reset-password")
          .send({ email: user.email, password: "newPassword123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("Please verify the OTP first");
      });
    });

    describe("Full Password Reset Flow & Authentication Verification", () => {
      it("should complete full reset flow: old password fails, new password authenticates", async () => {
        const originalPassword = "originalPassword123";
        const newPassword = "newSecurePassword456";

        const { user } = await createTestUser({
          email: "fullflow@example.com",
          password: originalPassword,
          name: "Flow User",
        });

        // Step 1: Request OTP
        const forgetRes = await request(app)
          .post("/api/auth/forget-password")
          .send({ email: "fullflow@example.com" });
        expect(forgetRes.status).toBe(200);

        const otpSent = sendOTPEmail.mock.calls[0][1];

        // Step 2: Verify OTP
        const verifyRes = await request(app)
          .post("/api/auth/verify-otp")
          .send({ email: "fullflow@example.com", otp: otpSent });
        expect(verifyRes.status).toBe(200);

        // Step 3: Reset Password
        const resetRes = await request(app)
          .post("/api/auth/reset-password")
          .send({ email: "fullflow@example.com", password: newPassword });

        expect(resetRes.status).toBe(200);
        expect(resetRes.body.status).toBe(SUCCESS);
        expect(resetRes.body.data.message).toBe("Password reset successfully. Try logging in now.");

        // Verify Database State
        const updatedUser = await User.findById(user._id).select("+passwordResetCode");
        expect(updatedUser.passwordResetCode).toBeUndefined();
        expect(updatedUser.passwordResetExpires).toBeUndefined();
        expect(updatedUser.resetCodeVerified).toBe(false);
        expect(updatedUser.passwordChangedAt).toBeDefined();

        // Step 4: Verify Old Password No Longer Works
        const oldLoginRes = await request(app)
          .post("/api/auth/login")
          .send({ email: "fullflow@example.com", password: originalPassword });
        expect(oldLoginRes.status).toBe(401);

        // Step 5: Verify New Password Works
        const newLoginRes = await request(app)
          .post("/api/auth/login")
          .send({ email: "fullflow@example.com", password: newPassword });
        expect(newLoginRes.status).toBe(200);
        expect(newLoginRes.body.data.token).toBeDefined();
      });
    });
  });

  describe("PATCH /api/auth/change-password (Authenticated User Password Change)", () => {
    it("should reject change password when user is not authenticated", async () => {
      const response = await request(app)
        .patch("/api/auth/change-password")
        .send({ currentPassword: "pass", newPassword: "newPass123" });

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toBe("Token Is Required");
    });

    it("should reject when current password or new password is missing", async () => {
      const { token } = await createAuthenticatedUser();

      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.statusText).toBe(FAIL);
      expect(response.body.message).toContain("Current Password Is Required");
      expect(response.body.message).toContain("New Password Is Required");
    });

    it("should reject when new password is shorter than 6 characters", async () => {
      const { token, plainPassword } = await createAuthenticatedUser();

      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: plainPassword, newPassword: "123" });

      expect(response.status).toBe(400);
      expect(response.body.statusText).toBe(FAIL);
      expect(response.body.message).toContain("New password must be at least 6 characters");
    });

    it("should reject when current password is incorrect", async () => {
      const { token } = await createAuthenticatedUser();

      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: "wrongCurrentPassword", newPassword: "newPassword123" });

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(FAIL);
      expect(response.body.message).toBe("Current password is incorrect");
    });

    it("should successfully change password, old password fails login, new password succeeds", async () => {
      const { user, token, plainPassword: oldPassword } = await createAuthenticatedUser({
        email: "changepass@example.com",
        password: "oldPassword123",
      });

      const newPassword = "newPassword456";

      const response = await request(app)
        .patch("/api/auth/change-password")
        .set("Authorization", `Bearer ${token}`)
        .send({ currentPassword: oldPassword, newPassword });

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(SUCCESS);
      expect(response.body.data.message).toBe("Password changed successfully");

      // Verify old password fails
      const oldLogin = await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: oldPassword });
      expect(oldLogin.status).toBe(401);

      // Verify new password works
      const newLogin = await request(app)
        .post("/api/auth/login")
        .send({ email: user.email, password: newPassword });
      expect(newLogin.status).toBe(200);
    });
  });
});
