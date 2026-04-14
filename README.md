# CallIt — On-Chain Prediction Coordination

> Trustless prediction market on HashKey Chain. No oracle. No operator. The contract reads chain state and settles itself.

---

## Architecture

```
callit/
├── contracts/          Foundry project — Solidity contracts
│   ├── src/
│   │   ├── CallItCore.sol     Main contract (all logic + escrow)
│   │   └── CallItTypes.sol    Structs and enums library
│   ├── script/
│   │   └── Deploy.s.sol       Forge script — deploy to HashKey testnet
│   ├── Makefile               deps, build, test, deploy-hashkey
│   └── test/
│       └── CallItCore.t.sol   Forge tests
│
└── frontend/           React + TypeScript + Vite
    └── src/
        ├── ai/
        │   └── gemini.ts       Gemini AI integration (5 features)
        ├── components/         UI components
        ├── hooks/              React hooks
        ├── lib/                Contract ABI, wallet, utilities
        ├── pages/              Feed, Leaderboard, My Stakes
        └── types/              TypeScript types
```

---

## Quick Start

### 1. Contracts

Install [Foundry](https://book.getfoundry.sh/getting-started/installation).

```bash
cd contracts
cp .env.example .env
```

**Signer — use either:**

1. **Keystore (recommended)** — import once; Foundry stores an encrypted key under `~/.foundry/keystores/`:

   ```bash
   cast wallet import mydeployer --interactive
   ```

   In `.env` set `DEPLOYER_ADDRESS` to that account’s address (matches the keystore). Do **not** set `PRIVATE_KEY`. Deploy with:

   ```bash
   make deploy-hashkey ACCOUNT=mydeployer
   ```

   Forge will prompt for the keystore password when broadcasting.

2. **Raw `PRIVATE_KEY` in `.env`** — only for local/testing; never commit `.env`.

`HASHKEY_RPC_URL` defaults to `https://testnet.hsk.xyz` if unset. You need **testnet HSK** for gas; see [HashKey Explorer](https://testnet-explorer.hsk.xyz) for the network.

One-time dependencies (forge-std + OpenZeppelin v5; requires `git`):

```bash
make deps
```

Compile and test:

```bash
make build
make test
```

Deploy to **HashKey Chain Testnet** (chain id 133):

```bash
make deploy-hashkey
```

Copy the logged `CallItCore:` address into `frontend/.env` as `VITE_CONTRACT_ADDRESS=0x…` and restart the dev server (or update `frontend/src/lib/deployment.json` — env wins if both are set).

Dry run (no transaction):

```bash
make deploy-dry
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env
```

Fill in `.env`:
```
VITE_REOWN_PROJECT_ID=    # from https://cloud.reown.com
VITE_CONTRACT_ADDRESS=    # from deploy output
VITE_GEMINI_API_KEY=      # from https://aistudio.google.com/apikey
```

Run dev server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

---

## How It Works

### Creating a Prediction

Anyone can create a prediction by locking a **creation bond** (default 0.01 HSK). The bond is refunded automatically when the prediction resolves. It prevents spam — an honest creator loses nothing.

```
createPrediction(question, questionType, questionParam, deadline)
  → locks bond
  → emits PredictionCreated
  → state = OPEN
```

### Staking

Any address can stake YES or NO with any amount above the minimum (default 0.001 HSK). Stakes accumulate in two pools.

```
stake(predictionId, side)  { value: amount }
  → stakes[id][msg.sender][side] += amount
  → yesPool or noPool += amount
```

### Resolution — Fully On-Chain

Once the deadline passes, **anyone** can call `resolveNative(id)`. No permission needed. The contract reads the chain's state and determines the outcome:

| Question Type | How It Resolves |
|---|---|
| `BLOCK_NUMBER_PARITY` | Even block number = YES |
| `POOL_SIZE` | YES pool larger = YES wins |
| `BLOCK_TX_COUNT` | Block hash used as entropy vs threshold |
| `WALLET_ACTIVE` | Target wallet has balance/code = YES |

No dispute window. No oracle. No waiting.

### Claiming Winnings

Winners call `claimWinnings(id)`. Payout is proportional:

```
payout = (yourStake / winningPool) × totalPool
```

Example with 6 stakers:
```
YES pool: Alice 60, Bob 25, Carol 10, Dave 5  = 100 HSK
NO pool:  Eve 30, Frank 20                    = 50  HSK
Total:                                          150 HSK

Alice wins:  (60/100) × 150 = 90 HSK  (profit: +30)
Bob wins:    (25/100) × 150 = 37.5 HSK (profit: +12.5)
Carol wins:  (10/100) × 150 = 15 HSK  (profit: +5)
Dave wins:   (5/100)  × 150 = 7.5 HSK (profit: +2.5)
Eve loses:   30 HSK gone
Frank loses: 20 HSK gone
```

No protocol fee. Losers' stakes go entirely to winners.

---

## AI Features (Gemini)

All AI features are additive — the app works fully without a Gemini key.

| Feature | Where | What it does |
|---|---|---|
| Prediction analysis | Each card (click "Ask AI") | Reads pool split, suggests YES/NO, gives reasoning |
| Question ideas | Create modal | Generates 5 creative on-chain verifiable questions |
| Resolution explainer | Create modal | Explains how the chosen question type resolves |
| Risk assessment | Stake modal | One-sentence risk note based on pool size and amount |
| Leaderboard narrative | Leaderboard page | Punchy one-liner about the top winner |

---

## Access Control

| Role | Address | Powers |
|---|---|---|
| `DEFAULT_ADMIN_ROLE` | Deployer (multisig in prod) | Set bond amount, set min stake, grant/revoke roles |
| `PAUSER_ROLE` | Deployer | Emergency pause all staking and creation |
| Anyone | Any wallet | Create predictions, stake, resolve, claim |

**The owner cannot touch staking pools.** Funds flow only: user wallet → contract → winning user wallet.

---

## Question Types — Design Notes

The constraint that all resolution must happen on-chain is intentional. It is the entire pitch. Every question must have an answer that exists in chain state at resolution time.

**Good questions for demos:**
- "Will the block number be even when this resolves?" → always works, instant
- "Will the YES pool be larger than the NO pool at close?" → self-referential, interesting
- "Will wallet 0x... have a non-zero balance by deadline?" → tests wallet activity

**Questions that require an operator (not supported):**
- "Will ETH price be above $3000?" → needs external price feed
- "Will team X win the match?" → no on-chain data

---

## HashKey Chain Testnet

| Parameter | Value |
|---|---|
| Chain ID | 133 |
| RPC | https://testnet.hsk.xyz |
| Explorer | https://testnet-explorer.hsk.xyz |
| Docs | https://docs.hsk.xyz |

Get testnet HSK from the official HashKey testnet faucet (see docs) before deploying or staking.

---

## Why an L2 / app chain matters

On Ethereum mainnet, a short prediction with many participants can mean high gas per action: create, many stakes, resolve, many claims. **Total friction can exceed the value at stake**, so casual coordination games rarely work.

On HashKey Chain Testnet (and similar environments), transactions are cheap enough that **create → stake → resolve → claim** stays practical for demos and real use. CallIt’s trustless loop (no oracle, anyone can resolve, pull claims) needs that headroom.

---

## Hackathon Demo Script

1. Open the app. Show the live feed — predictions ticking down in real time.
2. Connect a judge's wallet. Show "Connect Wallet" → HashKey Chain Testnet auto-detected.
3. Create a prediction: "Will the block number be even?" → 5 minute window → 0.01 HSK bond.
4. Ask two judges to stake YES and NO using the stake buttons. Show pool bars updating.
5. Ask a third judge to click "Ask AI" — Gemini analyses the pool split live.
6. Wait for deadline (or use a pre-loaded prediction that's about to expire).
7. Anyone clicks "Resolve Now" — 1 second, tx confirmed.
8. Winners click "Claim Winnings" — instant payout, no waiting.

The whole flow — create, stake, resolve, claim — in under 10 minutes, entirely on-chain, zero human trust.
