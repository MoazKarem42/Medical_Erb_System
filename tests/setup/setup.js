require('dotenv').config();

jest.setTimeout(60000);

const {
  connectTestDB,
  clearTestDB,
  closeTestDB,
} = require('./database');

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});