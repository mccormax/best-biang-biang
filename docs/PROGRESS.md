# Best Biang Biang Progress

## 5 Nov
+ drafted SPEC and ARCHITECTURE with ChatGPT from my product description; reviewed them and revised them as the work went on
+ created basic client + server apps with index page and backend health based on this
+ basic skeleton app can run locally with tests
+ code checked into github
+ tidied up docs: CLAUDE.md moved to repo root so Claude Code picks it up automatically
+ built the dish search UI first, using sample data in the client, so we could get the look and feel right before building the backend
  + home page with a search bar in the middle; the list of dishes narrows as you type, and picking one shows its restaurants ranked by score
  + sample data is hidden behind the same functions the real API calls will use, so wiring up the backend should be a small change
+ next: build the dish/offering endpoints in the backend (SQLite, seed data, ranking) and connect the UI to them

