const request = require("supertest");
const app = require("../index");

describe("User API", () => {
  it("GET /users should return array", async () => {
    const res = await request(app).get("/users");

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});