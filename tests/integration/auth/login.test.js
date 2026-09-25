const request = require("supertest");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const app = require("../../../src/app");
const User = require("../../../src/models/user.model");
const {
  createTestUser,
  createAuthenticatedUser,
  ROLES,
} = require("../../helpers/auth.helper");
const { SUCCESS, FAIL, ERROR } = require("../../../src/utils/http.status");

// wrapper for all feature ( login - me )
describe("Auth - Login & Token Verification", () => {
  // login endpoin only
  describe("POST /api/auth/login", () => {
    describe("Validation Rules", () => {
      // check email is required in login
      it("should reject login when email is missing", async () => {
        const response = await request(app)
          .post("/api/auth/login")
          .send({ password: "password123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Email Is Required");
      });

      // check paswword is required in login

      it("should reject login when password is missing", async () => {
        const response = await request(app)
          .post("/api/auth/login")
          .send({ email: "test@example.com" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Password Is Required");
      });

      // check email patern is valid or no

      it("should reject login when email format is invalid", async () => {
        const response = await request(app)
          .post("/api/auth/login")
          .send({ email: "invalid-email-format", password: "password123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Invalid Email");
      });

      // check password validator more than or equal 6 char
      it("should reject login when password is shorter than 6 characters", async () => {
        const response = await request(app)
          .post("/api/auth/login")
          .send({ email: "user@example.com", password: "123" });

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain(
          "Password must be at least 6 characters",
        );
      });

      // check body is not empty
      it("should reject login with empty body", async () => {
        const response = await request(app).post("/api/auth/login").send({});

        expect(response.status).toBe(400);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("Email Is Required");
        expect(response.body.message).toContain("Password Is Required");
      });
    });

    // start busines login test

    describe("Business Rules & Security", () => {
      // check email this user i registerd or not
      it("should reject login when email does not exist", async () => {
        const response = await request(app).post("/api/auth/login").send({
          email: "nonexistent.user@example.com",
          password: "password123",
        });

        expect(response.status).toBe(404);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("No User Found With This Email");
      });

      it("should reject login when password is incorrect", async () => {
        const { user } = await createTestUser({
          email: "correct@example.com",
          password: "correctPassword123",
        });

        const response = await request(app).post("/api/auth/login").send({
          email: user.email,
          password: "wrongPassword456",
        });

        expect(response.status).toBe(401);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toBe("Invalid email or password");
      });

      it("should reject login when user account is deactivated", async () => {
        const { user, plainPassword } = await createTestUser({
          email: "deactivated@example.com",
          password: "password123",
          isActive: false,
        });

        const response = await request(app).post("/api/auth/login").send({
          email: user.email,
          password: plainPassword,
        });

        expect(response.status).toBe(403);
        expect(response.body.statusText).toBe(FAIL);
        expect(response.body.message).toContain("This account is deactivated");
      });
    });

    // when login successed

    describe("Successful Login", () => {
      it("should authenticate successfully with valid credentials and return JWT token", async () => {
        const { user, plainPassword } = await createTestUser({
          email: "valid.user@example.com",
          password: "validPassword123",
          role: ROLES.ADMIN,
        });

        const response = await request(app).post("/api/auth/login").send({
          email: "valid.user@example.com",
          password: plainPassword,
        });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(SUCCESS);
        expect(response.body.data).toBeDefined();

        // check return data is correct
        const data = response.body.data;
        expect(data.token).toBeDefined();
        expect(typeof data.token).toBe("string");
        expect(data.email).toBe("valid.user@example.com");
        expect(data.role).toBe(ROLES.ADMIN);
        expect(data.password).toBeUndefined();
        expect(data.__v).toBeUndefined();

        // Verify the token is valid JWT containing user information
        const decoded = jwt.verify(data.token, process.env.JWT_SECRET_KEY);
        expect(decoded._id).toBe(user._id.toString());
        expect(decoded.role).toBe(ROLES.ADMIN);
        expect(decoded.clinicId).toBe(user.clinicId.toString());

        // Verify database state: lastLogin timestamp should be updated
        const updatedUser = await User.findById(user._id);
        expect(updatedUser.lastLogin).not.toBeNull();
        expect(new Date(updatedUser.lastLogin).getTime()).toBeLessThanOrEqual(
          Date.now(),
        );
      });

      it("should handle email case-insensitively during login", async () => {
        const { user, plainPassword } = await createTestUser({
          email: "case.sensitive@example.com",
          password: "validPassword123",
        });

        const response = await request(app).post("/api/auth/login").send({
          email: "CASE.SENSITIVE@EXAMPLE.COM",
          password: plainPassword,
        });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(SUCCESS);
        expect(response.body.data.email).toBe("case.sensitive@example.com");
      });
    });
  });

  describe("Token Verification & Protected Access (GET /api/auth/me)", () => {
    it("should return user profile when a valid JWT token is provided", async () => {
      const { user, token } = await createAuthenticatedUser({
        name: "Doctor Sarah",
        email: "sarah@clinic.com",
        role: ROLES.DOCTOR,
      });

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.status).toBe(SUCCESS);
      expect(response.body.data._id).toBe(user._id.toString());
      expect(response.body.data.email).toBe("sarah@clinic.com");
      expect(response.body.data.name).toBe("Doctor Sarah");
      expect(response.body.data.role).toBe(ROLES.DOCTOR);
      expect(response.body.data.password).toBeUndefined();
    });

    // missing toke in header
    it("should reject request when Authorization header is missing", async () => {
      const response = await request(app).get("/api/auth/me");

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toBe("Token Is Required");
    });
    // un correct token
    it("should reject request when token is malformed", async () => {
      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-jwt-token-string");

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
    });
    // diffrent secret key
    it("should reject request when token is signed with a different secret", async () => {
      const { user } = await createTestUser();
      const fakeToken = jwt.sign(
        { _id: user._id, role: user.role, clinicId: user.clinicId },
        "wrong-secret-key",
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${fakeToken}`);

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toBe("invalid signature");
    });

    // invalid user

    it("should reject request when user no longer exists in database", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      const orphanToken = jwt.sign(
        {
          _id: nonExistentId,
          role: ROLES.ADMIN,
          clinicId: new mongoose.Types.ObjectId(),
        },
        process.env.JWT_SECRET_KEY,
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${orphanToken}`);

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toBe("This User No Longer Exists");
    });

    it("should reject request when authenticated user account has been deactivated", async () => {
      const { user, token } = await createAuthenticatedUser({
        isActive: true,
      });

      // Deactivate user after token creation
      await User.findByIdAndUpdate(user._id, { isActive: false });

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(response.status).toBe(403);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toContain("This account is deactivated");
    });

    it("should reject request when token is expired", async () => {
      const { user } = await createTestUser();
      const expiredToken = jwt.sign(
        { _id: user._id, role: user.role, clinicId: user.clinicId },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "0s" },
      );

      const response = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
      expect(response.body.statusText).toBe(ERROR);
      expect(response.body.message).toBe("jwt expired");
    });
  });
});
