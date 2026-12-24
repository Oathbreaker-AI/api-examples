// A toy bank with holes left in on purpose. Never put it on the internet.
import http from "node:http";

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function createBank() {
  const accounts = new Map(); // name -> { name, password, balance, history }
  const sessions = new Set();

  // Stands in for a database call.
  const save = () => pause(5);

  async function body(req) {
    let text = "";
    for await (const chunk of req) text += chunk;
    return text ? JSON.parse(text) : {};
  }

  // The session token names the account it belongs to.
  function whoAmI(req) {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    if (token === "") return null;
    return accounts.get(Buffer.from(token, "base64").toString()) || null;
  }

  const routes = {
    async "POST /signup"(req) {
      const input = await body(req);
      if (accounts.has(input.name)) return [409, { error: "name taken" }];
      const account = { balance: 100, history: [], ...input };
      accounts.set(input.name, account);
      await save();
      return [201, { name: account.name, balance: account.balance }];
    },

    async "POST /login"(req) {
      const { name, password } = await body(req);
      const account = accounts.get(name);
      if (!account || account.password !== password) return [401, { error: "wrong name or password" }];
      const token = Buffer.from(name).toString("base64");
      sessions.add(token);
      return [200, { token }];
    },

    async "GET /accounts"(req, name) {
      if (!whoAmI(req)) return [401, { error: "log in first" }];
      const account = accounts.get(name);
      if (!account) return [404, { error: "no such account" }];
      return [200, { name, balance: account.balance, history: account.history }];
    },

    async "POST /transfer"(req) {
      const from = whoAmI(req);
      if (!from) return [401, { error: "log in first" }];
      const { to, amount } = await body(req);
      const receiver = accounts.get(to);
      if (!receiver) return [404, { error: "no such account" }];
      if (from.balance < amount) return [402, { error: "not enough money" }];
      await save();
      from.balance -= amount;
      receiver.balance += amount;
      from.history.push({ to, amount });
      receiver.history.push({ from: from.name, amount });
      return [200, { balance: from.balance }];
    },
  };

  return http.createServer(async (req, res) => {
    const [, first, second] = req.url.split("/");
    const route = routes[`${req.method} /${first}`];
    let status = 404;
    let answer = { error: "not found" };
    try {
      if (route) [status, answer] = await route(req, decodeURIComponent(second || ""));
    } catch {
      [status, answer] = [400, { error: "bad request" }];
    }
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(answer));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createBank().listen(4100, "127.0.0.1", () => console.log("Toy bank on http://127.0.0.1:4100"));
}
