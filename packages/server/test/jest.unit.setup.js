// Deterministic dummy defaults for hermetic server unit tests (forks,
// Dependabot PRs, and local runs without a .env file).
// Deliberately omits user:pass@ from NILEDB_POSTGRES_URL so Config tests that
// delete NILEDB_USER/NILEDB_PASSWORD still hit the missing-user/password errors.
process.env.NILEDB_USER = 'test-user';
process.env.NILEDB_PASSWORD = 'test-password';
process.env.NILEDB_POSTGRES_URL = 'postgres://localhost:5432/test_db';
process.env.NILEDB_API_URL = 'http://localhost:3000/v2/databases/test_db';
