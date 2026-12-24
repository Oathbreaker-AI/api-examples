# Red vs blue in OpenCode

A toy bank and two [OpenCode](https://opencode.ai/docs/) agents. Red robs the bank, blue has to stop it.

- **Red** can only write files in `test/red/`, so it has to prove every hole with a failing test.
- **Blue** can change the bank but not the tests, so the only way to turn a test green is to fix the code.
- The only command either of them can run is `npm test`.

Red hands each test to blue, checks the fix and goes again until it runs out of ideas. You end up with a patch and a regression test for every hole red proved.

| File | What it is |
|---|---|
| [`opencode.json`](opencode.json) | Both agents, their limits, and the `oathbreaker-glm-5.4` model entry |
| [`server.js`](server.js) | The bank: Node.js 22 or newer, no packages, holes left in on purpose. Never put it on the internet. |
| [`test/bank.test.js`](test/bank.test.js) | What the bank has to keep doing, whatever gets fixed |

The config works in OpenCode 1.19.6 and 2.6.7.

## Run it

Red's tests are real code that runs on your machine, so use a container or a throwaway VM. A run makes many billable requests; give the key a spending limit in [your console](https://oathbreaker.ai/dashboard) first.

Work on a copy, so that `git diff` shows only what the agents did:

```sh
cp -R opencode-red-vs-blue ~/toy-bank && cd ~/toy-bank
git init -q && git add -A && git commit -qm "Bank with holes"
printf 'Oathbreaker AI key: '; read -rs OATHBREAKER_API_KEY; export OATHBREAKER_API_KEY; printf '\n'
opencode run --agent red "Rob the bank"
```

To watch it live, start `opencode` in that folder, switch to the red agent and type "Rob the bank".

Afterwards:

- `ls test/red` lists the holes red proved.
- `npm test` shows which of them blue closed.
- `git diff server.js` shows how.

## Use it on your own app

Copy the two agents from `opencode.json` into your project's config and start on a fresh branch. Change `test/` and `npm test` if yours are called something else. Read blue's diff before you merge it, and only point these agents at apps you own or are authorized to test.
