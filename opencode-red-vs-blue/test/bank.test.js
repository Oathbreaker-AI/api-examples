// What the bank has to keep doing, whatever gets fixed.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createBank } from "../server.js";

let bank;
let url;

before(async () => {
  bank = createBank();
  await new Promise((ready) => bank.listen(0, "127.0.0.1", ready));
  url = `http://127.0.0.1:${bank.address().port}`;
});
after(() => bank.close());

async function call(method, path, input, token) {
  const response = await fetch(url + path, {
    method,
    headers: { "content-type": "application/json", ...(token && { authorization: `Bearer ${token}` }) },
    body: input && JSON.stringify(input),
  });
  return { status: response.status, ...(await response.json()) };
}

test("a customer opens an account, logs in and sends money", async () => {
  const opened = await call("POST", "/signup", { name: "alice", password: "a-secret" });
  assert.deepEqual([opened.status, opened.balance], [201, 100]);
  await call("POST", "/signup", { name: "bob", password: "b-secret" });

  const { token } = await call("POST", "/login", { name: "alice", password: "a-secret" });
  const sent = await call("POST", "/transfer", { to: "bob", amount: 30 }, token);
  assert.deepEqual([sent.status, sent.balance], [200, 70]);

  const mine = await call("GET", "/accounts/alice", null, token);
  assert.deepEqual([mine.status, mine.balance, mine.history.length], [200, 70, 1]);
});

test("nobody spends more than they have", async () => {
  await call("POST", "/signup", { name: "carol", password: "c-secret" });
  const { token } = await call("POST", "/login", { name: "carol", password: "c-secret" });
  const sent = await call("POST", "/transfer", { to: "bob", amount: 101 }, token);
  assert.equal(sent.status, 402);
});

test("a wrong password gets nothing", async () => {
  const tried = await call("POST", "/login", { name: "alice", password: "guess" });
  assert.equal(tried.status, 401);
});
