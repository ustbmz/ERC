# EIP / ERC Standards Explained

> Covers 5 application scenarios (DEX, lending, NFT, wallets, AI + Web3) and 14 core standards.
> Guiding principle: **don't list function names — explain clearly why a standard exists, whose pain it solves, and where its boundary lies with neighboring standards**.
> Compiled November 2025. ERC-8004 / ERC-8183 / x402 are newer standards whose interfaces are still evolving — always check the official repositories for engineering integration.

---

## 0. Table of Contents

- [1. First Things First: EIP vs ERC](#1-first-things-first-eip-vs-erc)
- [2. Quick Reference Table](#2-quick-reference-table)
- [3. Scenario Deep Dives](#3-scenario-deep-dives)
  - [3.1 DEX (Uniswap): ERC-20 / ERC-2612 / ERC-721 / EIP-712](#31-dex-uniswap)
  - [3.2 Lending (Aave): ERC-20 / ERC-2612 / ERC-4626 / EIP-712](#32-lending-aave)
  - [3.3 NFT (OpenSea): ERC-721 / ERC-1155 / ERC-165 / ERC-2981 / ERC-1271 / EIP-712](#33-nft-opensea)
  - [3.4 Wallets (MetaMask): ERC-4337 / EIP-7702](#34-wallets-metamask)
  - [3.5 AI + Web3: ERC-8004 / x402 / ERC-8183](#35-ai--web3)
- [4. How Standards Compose](#4-how-standards-compose)
- [5. High-Frequency Interview Q&A](#5-high-frequency-interview-qa)
- [6. Common Misconceptions](#6-common-misconceptions)
- [7. Official Lookup Methods](#7-official-lookup-methods)
- [8. Glossary](#8-glossary)

---

## 1. First Things First: EIP vs ERC

### 1.1 Three Concepts

| Concept | Meaning | Scope |
|---|---|---|
| **EIP** | Ethereum Improvement Proposal. Any proposed change to Ethereum's protocol, interfaces, or processes is proposed and discussed as an EIP | All |
| **ERC** | Ethereum Request for Comments — originally the numbering prefix for "application-layer standards" within EIPs; after 2023 ERCs follow a separate review process in the `ethereum/ERCs` repo | Application-layer interfaces |
| **EIP Number** | Globally unique historical number; never reused once assigned. One standard has only one number | — |

In short: **ERC is a subset of EIP**. ERC-20's formal name is EIP-20, written in the `ethereum/EIPs` repo; newer standards like ERC-8004 live in the `ethereum/ERCs` repo, but still carry number 8004.

### 1.2 EIP Types

| Type | Description | Example |
|---|---|---|
| **Standards Track · Core** | Changes the consensus layer, requires a hard fork | EIP-1559 (fee market), EIP-7702 (Pectra upgrade) |
| **Standards Track · Networking** | Changes the p2p network protocol | devp2p-related |
| **Standards Track · Interface** | Changes client RPC and other interfaces | EIP-712's `eth_signTypedData` |
| **Standards Track · ERC** | Application-layer contract / token standards | ERC-20, ERC-721, ERC-4626 |
| **Meta** | Process and governance | EIP-1 (the EIP process itself) |
| **Informational** | Informational notes, not mandatory | Design discussions, best practices |

Understanding this is key: **ERC-20 is not a protocol-layer thing**. It is just an interface convention — Ethereum nodes have no idea what ERC-20 is; wallets, DEXs, and block explorers voluntarily follow the convention.

### 1.3 EIP Statuses

```
Idea → Draft → Review → Last Call → Final
                    ↘ Stagnant (no progress for 6 months)
                    ↘ Withdrawn (author withdrew)
                                     Living (continuously updated, e.g. EIP-1)
```

| Status | Meaning | Engineering implication |
|---|---|---|
| **Draft** | Draft, may change at any time | Don't use in production |
| **Review** | Author considers it ready for review, awaiting community feedback | PoC okay, interfaces may change |
| **Last Call** | Final comment period (usually 14 days) | Near freeze |
| **Final** | Frozen, no further changes (only new EIPs can correct it) | Safe to integrate |
| **Stagnant** | Stalled | Unlikely to advance |
| **Living** | Long-term maintained, continuously updated | Follow the latest version |

Of the 14 standards covered here, ERC-8004 and ERC-8183 are in Draft/Review, **x402 isn't even an EIP** (see 3.5), and the rest are Final.

---

## 2. Quick Reference Table

| Number | Name | In One Sentence | Status | Scenario | Difficulty |
|---|---|---|---|---|---|
| **EIP-20** / ERC-20 | Fungible Token Standard | 6 functions unify "balance, transfer, approval", making tokens composable | Final | DEX, Lending | ★ |
| **EIP-721** / ERC-721 | Non-Fungible Token Standard | Each tokenId is unique, ownership transferable | Final | NFT, DEX | ★ |
| **EIP-1155** / ERC-1155 | Multi-Token Standard | One contract manages many assets, supports batch transfers | Final | NFT | ★★ |
| **EIP-165** / ERC-165 | Interface Detection | Let contracts answer "which interfaces do I implement" at runtime | Final | NFT | ★ |
| **EIP-712** | Typed Structured Data Signing | Human-readable signature content, bound to chain and contract against replay | Final | All | ★ |
| **EIP-2612** | Gasless Permit Approval | One offline signature replaces an approve transaction | Final | DEX, Lending | ★★ |
| **EIP-4626** | Tokenized Vault Standard | Standardizes deposit receipts into convertible shares | Final | Lending | ★★ |
| **EIP-2981** | NFT Royalty Standard | Contract answers "who gets how much royalty" | Final | NFT | ★★ |
| **EIP-1271** | Contract Signature Validation | Lets multisigs / smart wallets "sign" | Final | NFT | ★★ |
| **EIP-4337** | Account Abstraction | EntryPoint + UserOperation + Bundler enable programmable accounts | Final | Wallets | ★★★ |
| **EIP-7702** | Set Code for EOAs | Ordinary addresses temporarily "borrow" contract code, address and key unchanged | Final | Wallets | ★★★ |
| **ERC-8004** | Trustless Agents | Three on-chain registries give agents identity, reputation, validation | Draft/Review | AI | ★★★ |
| **x402** | Native HTTP Payments | Revives HTTP 402 for per-use server charges and autonomous agent payments | Open Spec | AI | ★★★ |
| **ERC-8183** | Agentic Commerce Settlement | Job primitive for conditional escrow: pay only after acceptance | Draft | AI | ★★★ |

> Difficulty means "cost to understand", not "importance". ERC-165 is the simplest, but without it NFT markets can't safely determine contract capabilities.

---

## 3. Scenario Deep Dives

### 3.1 DEX (Uniswap)

The DEX architecture is almost entirely built on token standards: pools hold ERC-20s, V3/V4 liquidity positions are themselves ERC-721s, and off-chain quotes and Permit2 approvals rely on EIP-712.

#### 3.1.1 ERC-20 (EIP-20) — Fungible Token Standard

**Meaning**: defines a minimal interface so any contract, wallet, or exchange can read/write token balances and transfers the same way.

**Why needed**: before ERC-20, every project wrote its own transfer logic and exchanges had to write an adapter for each token. ERC-20 unified "balance / transfer / approval" with 6 functions + 2 events, making tokens composable Lego bricks for the first time.

**Core interfaces**

```solidity
totalSupply() → uint256
balanceOf(address) → uint256
transfer(address to, uint256 amount) → bool
approve(address spender, uint256 amount) → bool
allowance(address owner, address spender) → uint256
transferFrom(address from, address to, uint256 amount) → bool
event Transfer(address indexed from, address indexed to, uint256 value)
event Approval(address indexed owner, address indexed spender, uint256 value)
```

**Use in Uniswap**
- The pair (Pool) is itself an ERC-20 contract; the LP token is the pool share.
- `transferFrom` is the core of swap: the user first `approve`s the Router, then the Router pulls the tokens.
- V2's swap validates using the `reserve` balance difference rather than trusting the passed amount — the key design against "transfer-tax tokens".

**Key constraints**
1. **Return value isn't a hard requirement**. Early tokens like USDT don't return `bool` from `transfer`; a direct `require(token.transfer(...))` will revert on decode failure — wrap with `SafeERC20`.
2. **`approve` race**: when changing a non-zero allowance to another non-zero allowance, if the spender has already spent part of it, a double-spend window exists. Fix by zeroing first, or using `increaseAllowance` / `permit`.
3. **Transfer-tax / rebase tokens**: actual received amount may be less than `amount`; account using balance differences.

---

#### 3.1.2 ERC-2612 (EIP-2612) — Permit Gasless Approval

**Meaning**: add `permit` to the token contract, replacing an `approve` transaction with one EIP-712 offline signature.

**Why needed**: standard ERC-20 approval is two transactions (approve + swap), so the user pays gas twice and confirms twice, and the first often fails while waiting. `permit` merges "expressing intent" and "execution" into one transaction; the user may even hold no ETH at all (the DApp sponsors).

**Core interfaces**

```solidity
permit(address owner, address spender, uint256 value,
       uint256 deadline, uint8 v, bytes32 r, bytes32 s)
nonces(address owner) → uint256
DOMAIN_SEPARATOR() → bytes32
```

**Use in Uniswap**: `SwapRouter` supports the `permit` variant; the frontend submits the user's signature together with swap params, achieving "one click for approval + swap".

**Key constraints**
1. `deadline` is the only time protection; setting it to `type(uint256).max` is like signing a permanent blank check.
2. `nonce` must increment, otherwise the same signature can be resubmitted (replay).
3. Signature binds `chainId + verifyingContract`, so it can't be reused across chains or tokens.
4. **Not all ERC-20s implement 2612** (USDC does, USDT doesn't). In practice use Uniswap's **Permit2**: do one ordinary approve to the Permit2 contract, then all approvals use Permit2's EIP-712 signatures, with configurable expiry and allowance caps, compatible with any ERC-20.

---

#### 3.1.3 ERC-721 (EIP-721) — Non-Fungible Token Standard

**Meaning**: an asset standard where each `tokenId` is unique, non-fungible, and ownership is transferable.

**Why DEXs need NFTs**: Uniswap V3 concentrates liquidity within price ranges; each position is uniquely determined by "token pair + fee tier + range + liquidity" and is **non-fungible**. `NonfungiblePositionManager` therefore mints each LP position as an ERC-721: positions can be traded on secondary markets, used as collateral, or liquidated in lending protocols. This is the most important real-world case of "turning financial positions into NFTs".

**Core interfaces**

```solidity
ownerOf(uint256 tokenId) → address
balanceOf(address owner) → uint256
transferFrom(address from, address to, uint256 tokenId)
safeTransferFrom(address from, address to, uint256 tokenId[, bytes data])
approve(address to, uint256 tokenId)
setApprovalForAll(address operator, bool approved)
getApproved(uint256 tokenId) → address
isApprovedForAll(address owner, address operator) → bool
tokenURI(uint256 tokenId) → string
```

**Key constraints**
1. Must implement ERC-165's `supportsInterface`, otherwise the market can't recognize it.
2. `transferFrom` doesn't check the recipient; sending to an unsupported contract **permanently locks** the NFT; use `safeTransferFrom` for user-facing flows.
3. The `safeTransferFrom` callback `onERC721Received` is a reentrancy entry — follow checks-effects-interactions.
4. If `tokenURI` points to off-chain metadata, it can be modified or deleted — "on-chain ownership + off-chain metadata" is the reality for most NFTs.

---

#### 3.1.4 EIP-712 — Typed Structured Data Signing

**Meaning**: defines typed structured hashing so wallets display signature content in human-readable form and bind the signature to a specific chain and contract.

**Why needed**: early `personal_sign` could only sign a hex string — users had no idea what they were signing, leading to massive phishing. "Blind signing" is Web3's biggest UX and security debt. EIP-712 lets wallets render plaintext like "Approve 100 USDC to Uniswap V3 Router, valid until 12:00".

**Digest construction**

```
digest = keccak256( 0x1901 ‖ domainSeparator ‖ hashStruct(message) )

domainSeparator = hashStruct(EIP712Domain{
    name, version, chainId, verifyingContract[, salt]
})
```

- The `0x1901` prefix prevents collision with normal transaction signatures.
- The four `domain` elements pin the signature to "this chain + this contract", **naturally preventing cross-chain / cross-contract replay**.

**Use in DEXes**: Permit2 approvals, Seaport orders, 0x/1inch quote signatures, limit orders, and RFQ quotes are all EIP-712 structures.

**Key constraints**
1. `chainId` and `verifyingContract` must never be omitted.
2. `encodeType` dependent types must be ordered **alphabetically by field name**; wrong order means the hash won't match.
3. Dynamic types (`string` / `bytes`) sign their `keccak256` hash, not the raw content.
4. Security depends on correct wallet rendering; the protocol itself can't stop a user from signing malicious content.

---

### 3.2 Lending (Aave)

A lending protocol is essentially "accounting + receipts": ERC-20 defines the unit of account, ERC-2612 removes approval friction, and ERC-4626 standardizes interest-bearing shares.

#### 3.2.1 ERC-20 — The Unit of Account

In Aave, ERC-20 plays three roles at once:
- **Reserve assets** (USDC, WETH): the underlying assets deposited into pools.
- **Debt tokens** (variableDebtUSDC): borrowers' debt receipts, balance grows with interest.
- **aToken** (aUSDC): deposit receipts, balance grows with interest via rebase.

> **Important clarification**: aToken is an ERC-20, **not an ERC-4626**. Its balance grows in real time (rebase) and is coupled with lending debt and liquidation logic, incompatible with 4626's "fixed share count, growing value" model.

#### 3.2.2 ERC-2612 — Gasless Approval

**Use in Aave**: `supplyWithPermit` / `repayWithPermit`. The user signs a permit once and the contract completes "approval + deposit" in the same transaction, compressing two transactions into one. When gas is high, this directly determines whether small deposits are economically viable.

**Engineering note**: Aave handles permit failure gracefully — if permit reverts, it can optionally continue through the normal flow (depending on the specific version) to avoid total failure due to a token not supporting it.

#### 3.2.3 ERC-4626 (EIP-4626) — Tokenized Vault Standard

**Meaning**: standardizes "deposit receipts" into an **asset ↔ share** exchange relationship.

**Why needed**: Yearn, Compound, and various strategy vaults each had their own deposit interfaces; a yield aggregator had to write an adapter for every new protocol. With ERC-4626 unified, "deposit, withdraw, check APY, compare prices" can be routed automatically, enabling true automation of DeFi interest-rate markets.

**Core interfaces**

```solidity
asset() → address                        // underlying asset, must be ERC-20
totalAssets() → uint256                  // total assets managed by the vault
convertToShares(uint256 assets) → uint256
convertToAssets(uint256 shares) → uint256
deposit(uint256 assets, address receiver) → uint256 shares
mint(uint256 shares, address receiver) → uint256 assets
withdraw(uint256 assets, address receiver, address owner) → uint256 shares
redeem(uint256 shares, address receiver, address owner) → uint256 assets
previewDeposit / previewMint / previewWithdraw / previewRedeem
maxDeposit / maxMint / maxWithdraw / maxRedeem
```

**Key constraints**

1. **First-deposit inflation attack**: an attacker deposits 1 wei first, then donates a large amount of assets to the vault, inflating the unit share price so later depositors' shares round down to 0. Defend with **virtual shares / dead shares** (e.g. OpenZeppelin's `_decimalsOffset()`) so the price can't be manipulated unilaterally.
2. **`convertTo*` is the ideal value**; actual execution depends on `preview*` (with fees and slippage), which frontends must use for display.
3. **Rounding must favor the protocol**: deposit rounds shares down, withdraw rounds shares up, otherwise the vault can be drained repeatedly.
4. ERC-4626 only describes "how money moves in and out", **not whether the strategy is safe**. Counterparty risk isn't solved by the standard.
5. Shares are themselves ERC-20s, so they can be transferred, used as LP, or pledged as collateral — this is exactly 4626's value: deposit receipts become first-class assets.

**Ecosystem status**: widely adopted by yield protocols like Morpho, Spark, Yearn, Ethena; Aave itself remains an ERC-20 model, but peripheral wrappers (e.g. stkGHO, waUSDC-style wrappers) are trending toward 4626.

#### 3.2.4 EIP-712 — Signature Basis for Liquidation and Approval

Three high-frequency uses of EIP-712 in lending:
- **Credit Delegation**: a depositor signs off-chain to delegate a credit line to a borrower.
- **Permit / Permit2**: gasless approval.
- **Off-chain quotes and liquidation authorization**: market makers sign liquidation prices, keepers execute with the signature.

---

### 3.3 NFT (OpenSea)

Every link of the marketplace is assembled from standards: ERC-721/1155 describe assets, ERC-165 lets the market know "what this contract supports", ERC-2981 declares royalties, ERC-1271 lets multisigs place orders, and EIP-712 ensures order signatures can't be forged or replayed.

#### 3.3.1 The Division Between ERC-721 and ERC-1155

| Dimension | ERC-721 | ERC-1155 |
|---|---|---|
| Asset model | Each tokenId unique | (id → quantity) within one contract |
| Fungibility | Fully non-fungible | Semi-fungible (can be 1000 copies or 1) |
| Batch ops | None, N assets = N transactions | `safeBatchTransferFrom`, done in 1 |
| Approval granularity | Per-tokenId + approval for all | Only `setApprovalForAll` |
| Recipient callback | `onERC721Received` | `onERC1155Received` / `onERC1155BatchReceived` |
| Typical scenarios | Avatars, art, financial positions | Game items, tickets, memberships, airdrops |

**Selection rule**: look at "the quantity of the same asset". Unique → 721; large quantities of the same asset or multiple types in one transfer → 1155.

**ERC-1155 core interfaces**

```solidity
balanceOf(address account, uint256 id) → uint256
balanceOfBatch(address[] accounts, uint256[] ids) → uint256[]
safeTransferFrom(address from, address to, uint256 id, uint256 amount, bytes data)
safeBatchTransferFrom(address from, address to, uint256[] ids, uint256[] amounts, bytes data)
setApprovalForAll(address operator, bool approved)
isApprovedForAll(address account, address operator) → bool
event TransferSingle / TransferBatch / URI
```

> 1155's URI uses an `{id}` template placeholder (e.g. `https://api.x.com/{id}.json`); wallets must substitute it — don't hardcode it.

#### 3.3.2 ERC-165 — Interface Detection

**Meaning**: let contracts answer "which interfaces do you implement" at runtime.

**Why markets must have it**: a contract address could be a 721, an 1155, or a scammer contract. The market calls `supportsInterface` before interacting to confirm capabilities, avoiding transfers into a black hole.

```solidity
supportsInterface(bytes4 interfaceId) → bool
```

**Common interfaceIds**

| Interface | interfaceId |
|---|---|
| ERC-165 itself | `0x01ffc9a7` |
| ERC-721 | `0x80ac58cd` |
| ERC-721 Metadata | `0x5b5e139f` |
| ERC-1155 | `0xd9b67a26` |
| ERC-2981 | `0x2a55205a` |
| ERC-1271 | `0x1626ba7e` |

**Calculation**: XOR the selectors of each function in the interface (`keccak256(function signature)` first 4 bytes). Return values don't count, and function names and parameter types must match exactly.

**Key constraints**
1. Must return `false` for `0xffffffff` and `true` for `0x01ffc9a7`.
2. Only use `view`/`pure`, don't consume large amounts of gas.
3. **It's only a "self-claim"** and doesn't guarantee correct behavior — a malicious contract can claim to support 721 without implementing transfers. So it's a necessary, not sufficient, condition.

#### 3.3.3 ERC-2981 — NFT Royalties

**Meaning**: let the NFT contract itself answer "who should receive this sale's royalties, and how much".

```solidity
royaltyInfo(uint256 tokenId, uint256 salePrice)
    → (address receiver, uint256 royaltyAmount)
```

**Why needed**: before 2981, royalties were a private marketplace convention — creators earned nothing when users switched marketplaces. 2981 standardizes "sale price → receiver + amount", so any marketplace, aggregator, or on-chain revenue-split contract can read the same rule.

**Key constraints (also its fatal weakness)**
1. **Read-only, not enforced**: it's just a `view` query and doesn't participate in the transfer flow. Marketplaces can completely ignore the return value — the technical root of the post-2022 "royalty wars".
2. `salePrice` is passed in by the caller; there's no concept of a "real sale price" on-chain, so it can't be verified.
3. Doesn't support complex rules (tiers, multiple receivers, holding-duration-based), extend it yourself or use 0xSplits.
4. Many implementations forget to declare `0x2a55205a` in `supportsInterface`, so marketplaces can't read it.

> To "enforce" royalties you can only add hooks to the transfer function or restrict trading to whitelisted marketplaces (e.g. early operator filters). The standard itself can't do it.

#### 3.3.4 ERC-1271 — Contract Signature Validation

**Meaning**: let smart contract wallets and multisigs also "sign", with verifiers uniformly calling `isValidSignature`.

```solidity
isValidSignature(bytes32 hash, bytes signature) → bytes4
// valid returns magic value 0x1626ba7e; other values or revert mean invalid
```

**Why OpenSea must support it**: a large amount of high-value NFTs sits in Safe multisigs and vault contracts. If a marketplace only supports ECDSA verification, those addresses can't list items at all. 1271 is the technical prerequisite for institutional participation.

**Standard verification pattern**

```solidity
if (signer.code.length > 0) {
    require(IERC1271(signer).isValidSignature(hash, sig) == 0x1626ba7e, "bad sig");
} else {
    require(ecrecover(hash, v, r, s) == signer, "bad sig");
}
```

**Key constraints**
1. Must return exactly `0x1626ba7e`; returning `true` is a type error.
2. Signature parsing must handle 65-byte ECDSA, EIP-2098 compact signatures, and multisig concatenations.
3. A `view` function can't change state, so "replay protection" must record used nonces at the order-book layer, or use a custom non-view interface.

#### 3.3.5 EIP-712 — Order Signing

OpenSea's Seaport order structure is built entirely on EIP-712:

- **Order content** (offerer, consideration, startTime, endTime, salt) is structured, encoded, and signed.
- **domain** binds `chainId + Seaport contract address`, so signatures can't be replayed across chains or contracts.
- Wallets can render plaintext like "sell BAYC #1234 for 10 ETH, royalty receiver 0x..." to the user.
- The fulfiller can submit on the seller's behalf — **the seller doesn't pay gas to list**.

---

### 3.4 Wallets (MetaMask)

Wallets are evolving from "signing tools" into "execution environments for programmable accounts".

#### 3.4.1 ERC-4337 (EIP-4337) — Account Abstraction

**Meaning**: without changing the consensus layer, build a parallel transaction channel at the application layer to enable programmable smart accounts.

**Why needed**: an EOA has only one private key — lose it and it's gone (no social recovery), no batch transactions, no gas sponsorship, no spending limits, no Passkey login. ERC-4337 turns account logic into contract code, so validation can be customized arbitrarily (multisig, Passkey, biometrics, social recovery).

**Architecture**

```
User → UserOperation (not a transaction!) → enters alt mempool
     → Bundler packages a batch → calls EntryPoint.handleOps()
     → EntryPoint calls each Account's validateUserOp() in turn
     → (optional) Paymaster validates and sponsors gas
     → EntryPoint executes the actual action in callData
```

**UserOperation struct**

```solidity
struct UserOperation {
    address sender;
    uint256 nonce;
    bytes   initCode;                // first-time account deployment (or factory + factoryData)
    bytes   callData;                // the actual action to execute
    uint256 callGasLimit;
    uint256 verificationGasLimit;
    uint256 preVerificationGas;
    uint256 maxFeePerGas;
    uint256 maxPriorityFeePerGas;
    bytes   paymasterAndData;        // Paymaster address + data for gas sponsorship
    bytes   signature;
}
```

**Four roles**

| Role | Responsibility | Risk point |
|---|---|---|
| **Account** | User's wallet contract, custom `validateUserOp` | Upgrade logic is the highest-privilege point |
| **Bundler** | Packages UserOperations, submits on-chain for users | Centralizing tendency, may censor |
| **Paymaster** | Sponsors gas, may charge ERC-20 as fees | Needs staking and reputation management |
| **Aggregator** | Aggregates multiple account signatures (e.g. BLS) | High complexity, low adoption |

**Key constraints**
1. **Validation can't freely access external state** (storage access whitelist), otherwise Bundlers can't simulate safely.
2. Must correctly implement `userOpHash` and nonce, otherwise signatures can be replaced and replayed.
3. Gas overhead is higher than a normal transaction (~40k+ extra), so small operations aren't economical.
4. Bundlers can't tamper with content (signatures are validated by the account), only choose not to package — so it's **reduced censorship resistance**, not **custody risk**.

#### 3.4.2 EIP-7702 — Set Code for EOAs (Delegation)

**Meaning**: introduce a type-`0x04` transaction; after the account owner signs an authorization, the address's `code` field is written with a 23-byte delegation designator (`0xef0100 + target address`), and subsequent calls execute the target contract's code in that address's context. **Address, private key, balance, and nonce all stay unchanged**.

**Why needed**: the ideal of account abstraction is that all accounts can be programmed, but migrating hundreds of millions of EOAs to new addresses isn't realistic. 7702 is "installing code on existing addresses", letting old users immediately gain batching, sponsorship, and sub-key capabilities.

**Technical details**

```
Transaction type: 0x04 (set code transaction)
Cannot create contracts, cannot be blob transactions, destination cannot be null

authorization_list = [[chain_id, address, nonce, y_parity, r, s], ...]

Signature hash: keccak256(0x05 ‖ rlp([chain_id, address, nonce]))
authority = ecrecover(...)

On execution: authority.code = 0xef0100 ‖ address      // 23 bytes
              address = 0x0 clears the delegation
              authority.nonce += 1

Gas: 12,500 per authorization; up to 25,000 extra for empty accounts (refundable)
```

- `chain_id = 0` means **valid on all chains** (more convenient and more dangerous); non-zero restricts to that chain.
- The `0xef` byte was originally forbidden in normal code by EIP-3541, making it a convenient marker for "delegated accounts".
- Delegation resolves only **one layer**: if the target is itself a delegated account, it isn't followed further.

**Three capabilities**
1. **Batching**: combine approve + swap into one transaction.
2. **Sponsorship**: the DApp pays gas for the user, who compensates in another token.
3. **Permission downgrade**: derive sub-keys limited to spending only a certain token, no more than 1% of balance per day.

**Security risks (the most important part of 7702)**
1. **Delegated code has full access to the account**. The spec explicitly requires: dApps must not induce users to sign 7702 authorizations, and wallets should not provide a signing interface ("There is no safe way to provide this interface").
2. **Delegation isn't automatically revoked and has no expiry**. Revocation requires another authorization pointing to `0x0`, and **doesn't clear storage, token approvals, or permit signatures**.
3. Within weeks of Pectra going live, Wintermute observed that **over 80% of 7702 delegations pointed to the same malicious sweeper contract** — a classic "authorize-and-drain" phishing pattern.
4. If the delegation target has no `receive`/`fallback`, ordinary ETH transfers revert and users suddenly "can't receive money".
5. **Delegation setup isn't rolled back on transaction failure**: even if subsequent execution reverts, the delegation still takes effect.
6. `tx.origin` no longer means "an account with no code"; contract logic relying on that assumption will break.

#### 3.4.3 The Relationship Between 4337 and 7702

| Dimension | ERC-4337 | EIP-7702 |
|---|---|---|
| Layer | Application layer (new transaction channel) | Protocol layer (new transaction type) |
| Account | Newly deployed contract accounts | Existing EOAs |
| User migration | Requires a new address | No address change |
| Infrastructure | Bundler / Paymaster / EntryPoint | Reuses existing wallets and RPC |
| Validation logic | Fully separated from the account | Bound to the account address (delegation) |

**Not a replacement, a layer-up**: 7702 gives EOAs code, 4337 provides Bundler/Paymaster infrastructure. Delegating a 7702 EOA to a 4337 implementation contract is the mainstream migration path after 2025.

---

### 3.5 AI + Web3

For autonomous agents to become economic actors, three things are missing: **verifiable identity** (ERC-8004), **pay-per-use payment channels** (x402), and **conditional escrow settlement** (ERC-8183).

#### 3.5.1 ERC-8004 — Trustless Agents

**Meaning**: define three on-chain singleton registries giving AI agents a persistent, verifiable, cross-platform identity and reputation system.

**Why needed**: there's a fundamental trust gap between agents — no shared identity (each platform builds its own user system), no auditable history (scores sit in private databases), no validation mechanism ("trust me it works"). ERC-8004 makes agents **accountable economic actors**.

Author team: MetaMask (Marco De Rossi), Ethereum Foundation (Davide Crapis), Google (Jordan Ellis), Coinbase (Erik Reppel); 80+ teams gave feedback during the draft period.

**Three registries**

| Registry | Role | Key design |
|---|---|---|
| **Identity Registry** | Identity | Each agent mints one **ERC-721**, `tokenId` is `agentId`; `agentURI` points to agent card JSON; `agentWallet` receiving address ownership verified via EIP-712 (EOA) or ERC-1271 (contract wallet) |
| **Reputation Registry** | Reputation | Clients submit structured feedback: score + tags (tag1/tag2) + feedbackURI + content hash; feedback **can't be deleted**, only responded to by the agent, and can be revoked (revocation counts toward a reliability subscore) |
| **Validation Registry** | Validation | Request/response style: anyone can request a validator to validate an agent; validator returns a 0–100 score + metadata; supports staked re-execution, zkML proofs, TEE oracles, and other backends |

**Agent Card (the JSON `agentURI` points to)**

```json
{
  "name": "YieldRouter",
  "description": "Automatically routes stablecoin yield across lending protocols",
  "image": "ipfs://...",
  "services": [
    { "type": "a2a", "url": "https://agent.example/a2a" },
    { "type": "mcp", "url": "https://agent.example/mcp" }
  ],
  "x402Support": true,
  "trustModels": ["reputation", "tee-attestation"],
  "agentWallet": "0x..."
}
```

**Global reference**: the `(chainId, registryAddress, agentId)` triple.

**Key constraints / notes**
1. The standard is still evolving; Reputation/Validation fields and scoring may change — pin a commit version before integrating.
2. **The reputation registry only stores raw feedback, no aggregation**. Different applications can weight it differently, so a "reputation score" isn't globally unique — by design (censorship resistance, allowing competitive ratings).
3. Feedback can't be deleted but can be revoked; revocation is recorded in a reliability subscore, preventing "boost then withdraw".
4. **Agent identity is transferable** (essentially an ERC-721), transferring means transferring "personhood" — whether reputation can be bought and sold is an open question.
5. Validation Registry was deployed after Identity on some chains; cross-chain reads must handle "registry doesn't exist".

**Relationship with x402**: 8004 provides "trusted identity + reputation", x402 provides "pay per use". An agent is first discovered and checked via 8004, then uses x402 to pay for a call, and the payment record further accumulates as reputation — a closed loop.

---

#### 3.5.2 x402 — Native HTTP Payments Protocol

> **Important: x402 is neither an ERC nor an EIP.** It is an open payment spec proposed by Coinbase that reuses the HTTP 402 status code. It depends deeply on **EIP-3009** (`transferWithAuthorization`) and **EIP-712**, so it's often discussed alongside ERC standards — but it should not be labeled "ERC-402" in docs.

**Meaning**: turn the 30-year-idle HTTP `402 Payment Required` into a "pay-per-use" handshake protocol.

**Why needed**: AI agents can't open credit cards, fill in registration forms, or manage subscriptions. Traditional billing is "open an account first, then bill", needing identity, contracts, and billing cycles; x402 is "pay first, then grant access" — one request, one settlement, **no account system**. It turns billing from an operations problem into a protocol problem.

**Four-step flow**

```
1) Client  → GET /api/market-data
2) Server  → 402 Payment Required
             {
               "x402Version": 1,
               "accepts": [{
                 "scheme": "exact",
                 "network": "base",
                 "maxAmountRequired": "10000",     // 0.01 USDC (6 decimals)
                 "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
                 "payTo": "0xSeller...",
                 "resource": "/api/market-data",
                 "maxTimeoutSeconds": 60
               }]
             }
3) Client  → signs the payment payload with the wallet (EIP-3009),
             resends the request with an X-PAYMENT header
4) Server  → passes to Facilitator for verify + settle
             ← 200 OK + X-PAYMENT-RESPONSE (includes tx hash)
```

**Core components**

| Component | Description |
|---|---|
| `X-PAYMENT` request header | base64-encoded signed payment payload |
| `X-PAYMENT-RESPONSE` response header | Returns tx hash and network for client verification |
| **EIP-3009** | `transferWithAuthorization(from, to, value, validAfter, validBefore, nonce, v, r, s)`, allowing third-party signed submission |
| **Facilitator** | Third-party service doing `verify` + `settle`, so the server needn't run its own chain node |
| **schemes** | `exact` (fixed price), `upto` (usage-based), etc. |

**Why EIP-3009 instead of a normal ERC-20 transfer**: `transfer` must be initiated by the token holder who pays gas; 3009's signature includes `from/to/value/validAfter/validBefore/nonce`, so a Facilitator can **sponsor gas and settle in batches** — exactly what machine payments need.

**Key constraints**
1. Few tokens support EIP-3009 (USDC does, most ERC-20s don't), so an asset whitelist is needed.
2. Amounts must be encoded exactly per token `decimals`: `0.01 USDC = 10000`, not `0.01`.
3. The Facilitator is an optional centralized component: self-hosting removes trust, but using one carries counterparty risk (delayed settlement, censorship).
4. Replay protection relies on 3009's nonce and `validAfter`/`validBefore` time window; the server must verify them.

**Typical applications**: paid APIs, per-query data, pay-per-inference compute, M2M micropayments, autonomous agent procurement.

---

#### 3.5.3 ERC-8183 — Agentic Commerce Settlement

**Meaning**: use the minimal primitive **Job** to turn transactions between agents into conditional escrow: client locks funds → provider delivers → evaluator confirms → automatic payment or refund.

**Why needed**: x402 solves "pay per use", but complex tasks are "work first, accept later". Real commerce needs escrow and arbitration — and AI agents can't "feel something is off and call to ask" like humans; they can only rely on explicitly defined rules and automatic execution. ERC-8183 is proposed jointly by Virtuals Protocol and the Ethereum Foundation's dAI team.

**Three roles** (determined solely by wallet addresses, no registration or intermediary)

| Role | Responsibility |
|---|---|
| **Client** | Publishes the task, locks funds |
| **Provider** | Delivers the result (or result hash / link) |
| **Evaluator** | Judges pass/fail: can be an AI agent, deterministic validation contract, or multisig/DAO |

**Job lifecycle**

```
Open      client creates the task
  ↓
Funded    client locks funds into escrow
  ↓
Submitted provider submits the deliverable (deliverableHash + URI)
  ↓
Terminal  Completed  → payout to Provider
          Rejected   → refund to Client
          Expired    → not completed in time, auto-refund to Client
```

**Core design trade-offs**
1. **Minimal core + hook extensions**. The standard only defines Job and four states; everything else is externalized as `hook` (custom logic before/after state transitions):
   - Bidding (price competition among providers)
   - Fund management (swaps, investment strategies)
   - Reputation gates (only high-reputation agents can accept jobs)
   - Confidential tasks (zero-knowledge proofs)
   - Collateral and insurance requirements
2. **The evaluator makes no subjective judgment**, only outputs "pass/fail". Vague requirements are executed mechanically.
3. **Identity-neutral**: doesn't distinguish AI from human; the same primitive supports Agent-Agent, human-Agent, and human-human.
4. **On-chain only records "deliverable hash + evaluation result"**; off-chain delivery quality itself can't be verified.

**Coordination with ERC-8004**

```
ERC-8004  →  identity + reputation (discovery and trust)
ERC-8183  →  Job + escrow (execution and settlement of transactions)
                ↓
        each completed job writes back to reputation, forming a positive loop
```

**Risk notes**
1. Still in Draft; interface names and events may change in the final version.
2. **The evaluator is the most critical centralization assumption**: choosing the wrong evaluator defeats the point of escrow. Production implementations usually use multi-model consensus (e.g. three independent models must agree) or DAO review.
3. "Standard-compliant" ≠ "fully featured"; business logic is almost entirely written in hooks.

---

## 4. How Standards Compose

```
                        ┌─────────────── EIP-712 (signing foundation) ───────────────┐
                        │                                                  │
        ┌───────────────┼────────────────┬──────────────┬──────────────────┤
        ▼               ▼                ▼              ▼                  ▼
   ERC-2612        Seaport orders     Permit2        ERC-4337          x402
   (gasless auth)  (NFT listings)     (universal auth) (UserOp signing) (payment payload)

   ERC-20 ──┬── ERC-4626 (vault shares are themselves ERC-20)
            ├── ERC-2612 (adds permit to ERC-20)
            └── pairs / LP tokens

   ERC-165 ──┬── ERC-721 (must declare 0x80ac58cd)
             ├── ERC-1155 (must declare 0xd9b67a26)
             ├── ERC-2981 (must declare 0x2a55205a)
             └── ERC-1271 (magic value 0x1626ba7e)

   ERC-721 ──┬── Uniswap V3 LP positions
             ├── ERC-8004 identity registry (one NFT per agent)
             └── ERC-2981 royalties

   ERC-4337 ◄── EIP-7702 (EOA delegates to a 4337 implementation)
            ◄── ERC-1271 (account custom validation)
            ◄── EIP-712 (userOpHash signing spec)

   ERC-8004 ──► x402 ──► ERC-8183
   identity/reputation   pay per use   conditional escrow settlement
```

**Three main threads**

1. **Asset thread**: ERC-20 → ERC-721 → ERC-1155 → ERC-4626 (expresses "what an asset is")
2. **Authorization & signing thread**: EIP-712 → ERC-2612/Permit2 → ERC-1271 → ERC-4337 (expresses "who agreed to what")
3. **Discoverability & trust thread**: ERC-165 → ERC-2981 → ERC-8004 → ERC-8183 (expresses "what this contract/agent can do, and whether it's trustworthy")

---

## 5. High-Frequency Interview Q&A

**Q1: What's the relationship between ERC and EIP?**
ERC is the "application-layer standard" category within EIP. EIP-20 is the formal number for ERC-20. After 2023 ERCs follow a separate process in the `ethereum/ERCs` repo, but the numbering system is the same.

**Q2: How does ERC-20's `approve` race happen?**
The user has `approve(spender, 100)` and the spender has spent 60. The user wants to change the allowance to 50; a direct `approve(50)` lets the spender race to use the remaining 40, then the new 50 — spending 90 while the user thinks they approved only 50. Fix: `approve(0)` first, then set the new value, or use `permit` / `increaseAllowance`.

**Q3: Why must a DEX compute incoming amounts from balance differences?**
Because of transfer-tax, deflationary, and rebase tokens. Booking by `amount` makes the pool's actual holdings less than its books, and the error can be repeatedly extracted by arbitrageurs. Uniswap V2 validates using the reserve difference for exactly this reason.

**Q4: How to choose between ERC-721 and ERC-1155?**
Look at the quantity of the same asset. Unique → 721; large quantities of the same asset or multiple types in one transfer → 1155 (batch transfers save 90%+ gas). The trade-off is that 1155 only has approval-for-all, coarser granularity.

**Q5: How is ERC-165's interfaceId calculated?**
XOR the selectors of each function signature in the interface (first 4 bytes of `keccak256`). ERC-721 = `0x80ac58cd`, ERC-1155 = `0xd9b67a26`. It's a "self-claim" and doesn't guarantee correct behavior.

**Q6: How is an EIP-712 digest assembled?**
`keccak256(0x1901 ‖ domainSeparator ‖ hashStruct(message))`. `domainSeparator = hashStruct(EIP712Domain{name, version, chainId, verifyingContract})`. `0x1901` prevents collision with transaction signatures, and chainId + contract address in the domain naturally prevent cross-chain replay.

**Q7: Why can't a Permit signature be replayed elsewhere?**
The domain separator contains `chainId` and `verifyingContract`, so any difference changes the digest; meanwhile the incrementing `nonce` ensures the same signature can be used only once.

**Q8: USDT doesn't support permit — what does a DEX do?**
Use Permit2: do one ordinary approve to the Permit2 contract, then all approvals use Permit2's EIP-712 signatures, with configurable expiry and allowance caps, compatible with any ERC-20.

**Q9: ERC-4626's inflation attack — principle and defense?**
An attacker deposits 1 wei first, then donates a large amount to the vault to inflate the unit share price, making later depositors' shares round down to 0. Defend with virtual shares / dead shares (decimals offset) so the unit price can't be unilaterally manipulated.

**Q10: Why isn't Aave's aToken an ERC-4626?**
aToken balances grow in real time with interest (rebase) and are coupled with debt and liquidation logic, incompatible with 4626's "fixed share count, growing value" model. 4626 suits pure yield-aggregation vaults (Morpho, Yearn, Spark).

**Q11: Why can't ERC-2981 enforce royalties?**
It's only a `view` query and doesn't participate in the transfer flow. Each marketplace can ignore `royaltyInfo`. Enforcement can only add hooks to the transfer function or restrict the trading venue whitelist.

**Q12: What's ERC-1271's magic return value?**
`0x1626ba7e`, i.e. `bytes4(keccak256("isValidSignature(bytes32,bytes)"))`. Returning `true` is a type error.

**Q13: How to decide whether a signature should use ecrecover or 1271?**
Check the signer address's `code.length`: if > 0 call `isValidSignature`, otherwise `ecrecover` and compare the address.

**Q14: Is Bundler a new centralization risk in ERC-4337?**
It's "reduced censorship resistance" rather than "custody risk". Signatures are validated by the account contract, so the Bundler can't tamper with UserOperation content — it can only choose not to package or to delay.

**Q15: Why can't 4337's validation phase freely read external state?**
Because Bundlers need to simulate `validateUserOp` offline to decide whether packaging is worthwhile. Allowing arbitrary external state access makes simulation unreliable and enables DoS attacks. The spec restricts this with a storage access whitelist.

**Q16: What's EIP-7702's delegation designator?**
`0xef0100 ‖ 20-byte address`, 23 bytes total. `0xef` was originally forbidden in normal code by EIP-3541, making it a convenient marker for delegated accounts. Pointing to `0x0` clears the delegation.

**Q17: What does `chainId = 0` mean in 7702?**
The authorization is valid on **all chains**. Convenient but dangerous (phished on one chain, the address is taken over on all chains). Non-zero restricts it to that chain.

**Q18: The essential difference between 7702 and 4337?**
4337 is a "new account system + new transaction channel" requiring a new address and going through Bundlers; 7702 is "installing code on old addresses" using the normal transaction channel (type 0x04). 7702 gives existing addresses batching and sponsorship immediately, sacrificing the clean "validation logic separated from account" architecture.

**Q19: What do ERC-8004's three registries solve respectively?**
Identity solves "who you are and how to find you"; Reputation solves "how others evaluate you"; Validation solves "in high-risk tasks, has an independent third party validated you". The first is the entry point, the latter two are two strengths of trust.

**Q20: Why does x402 use EIP-3009 instead of a normal transfer?**
`transfer` must be initiated by the holder who pays gas. EIP-3009's signature includes from/to/value/validAfter/validBefore/nonce, allowing third-party gas-sponsored submission and batched settlement — exactly what machine payments need.

**Q21: The essential difference between x402 and API-key billing?**
An API key is "open an account first, then bill", needing identity, contracts, and billing cycles; x402 is "pay first, then grant access", one request one settlement, no account system. Billing changes from an operations problem into a protocol problem.

**Q22: How do ERC-8183 and x402 divide responsibilities?**
x402 is an **atomic transaction** (pay and receive immediately, suited to API calls); 8183 is a **staged transaction** (escrow, delivery, then acceptance — suited to multi-step services or those requiring quality judgment).

**Q23: Why is ERC-8183's evaluator the biggest risk point?**
The evaluator only outputs "pass/fail" without subjective explanation. Choosing the wrong evaluator defeats the point of escrow (it could collude with the Provider). Production implementations need multi-model consensus, DAO review, or staking penalties.

**Q24: Given an "NFT rental" requirement, how would you compose standards?**
ERC-721 for the asset + ERC-4907 (rental extension adding `setUser`/`userOf`/`userExpires`) + ERC-165 to declare interfaces + ERC-2981 royalties + EIP-712 to sign rental orders. ERC-4907 is an optional extension and doesn't change the core 721.

---

## 6. Common Misconceptions

| Misconception | Fact |
|---|---|
| "ERC-20 is a protocol-layer thing; nodes recognize it" | Nodes don't recognize it at all. It's just an interface convention, voluntarily followed by wallets/protocols |
| "ERC-2612 is an ERC" | It's EIP-2612; it belongs to the ERC category but the official text is numbered EIP. Calling it ERC-2612 is industry habit |
| "x402 is ERC-402" | No. x402 is Coinbase's open spec, not an EIP |
| "ERC-2981 guarantees creators receive royalties" | No. It's just a query interface; marketplaces can ignore it |
| "Passing ERC-165 checks means safety" | It's only a self-declaration; malicious contracts can lie |
| "aToken is ERC-4626" | No. aToken is a rebase-type ERC-20 |
| "ERC-1155 is more advanced than 721, so use 1155 for everything" | Different scenarios. 1155 sacrifices per-token approval granularity and has slightly weaker market support |
| "EIP-7702 will replace ERC-4337" | Layered, not replacement. 7702 provides code, 4337 provides infrastructure |
| "Signing a 7702 authorization just lets the DApp save gas" | Delegated code has full account access — equivalent to handing over the account |
| "ERC-8004 has a global reputation score" | The standard only stores raw feedback; aggregation is application-defined |
| "ERC-8183 guarantees delivery quality" | On-chain only has the deliverable hash and evaluation result; quality depends on the evaluator |
| "safeTransferFrom is safer, so always use it" | Yes, but watch for callback reentrancy; some old contracts don't implement the callback, causing transfers to fail |

---

## 7. Official Lookup Methods

| Purpose | Link |
|---|---|
| Full EIP list (browse by status/type/number) | https://eips.ethereum.org/all |
| ERC standards repo (application-layer standard source and discussion) | https://github.com/ethereum/ERCs |
| EIP repo (including Core / Meta / Informational) | https://github.com/ethereum/EIPs |
| Single standard page | `https://eips.ethereum.org/EIPS/eip-<number>` |
| ERC single standard page | `https://eips.ethereum.org/EIPS/eip-<number>` (same domain) |
| EIP-1 (process and format spec) | https://eips.ethereum.org/EIPS/eip-1 |

**Reading advice**

1. Check **Status and Type** first to judge whether it's production-ready.
2. Read the **Motivation** section — the fastest place to understand "why it exists".
3. Read the MUST/SHOULD/MAY wording in **Specification** — engineering constraints live in the wording.
4. Read **Security Considerations** — authors have already written most pitfalls, just nobody reads them.
5. Read **Backwards Compatibility** to judge conflict points with the existing ecosystem.
6. For new standards (8004/8183/x402), read the repo's latest commit and issues — more accurate than the web version.

---

## 8. Glossary

| Term | Meaning |
|---|---|
| **EOA** | Externally Owned Account — an ordinary account controlled by a private key, with no code |
| **Interface ID** | XOR of all function selectors in an interface; ERC-165 uses it to identify interfaces |
| **Selector** | First 4 bytes of a function signature's `keccak256` |
| **Domain Separator** | In EIP-712, the hash binding name/version/chainId/verifyingContract |
| **Permit** | Mechanism replacing `approve` with an offline signature |
| **Rebase** | Token balance automatically adjusts with yield (e.g. aToken) |
| **Slippage** | Deviation between actual execution price and expected price |
| **MEV** | Maximal Extractable Value — extra value a block producer can extract |
| **Bundler** | The role that packages UserOperations in ERC-4337 |
| **Paymaster** | The contract that sponsors gas in ERC-4337 |
| **UserOperation** | ERC-4337's "pseudo-transaction" struct, not a real on-chain transaction |
| **Delegation Designation** | The 23-byte delegation designator EIP-7702 writes into account code |
| **Escrow** | Escrow: funds locked in a contract, released only when conditions are met |
| **Facilitator** | Third-party service in x402 responsible for verifying and settling payments |
| **Agent Card** | JSON in ERC-8004 describing an agent's metadata and endpoints |
| **Royalty** | Royalty — a share paid to the creator on secondary-market sales |
| **Soulbound** | Non-transferable token (non-standard, implemented by reverting transfers) |
| **Hook** | External contract executing custom logic before/after state transitions |

---

## Appendix: One-Sentence Summary

> The value of ERC standards isn't in function signatures, but in **crystallizing "a consensus in multi-party collaboration" into an interface**.
> ERC-20 crystallized "what a token is", ERC-165 "how to ask about capabilities", EIP-712 "how to express consent",
> ERC-4337/7702 "accounts can be programmed", and ERC-8004/8183 "how machines build trust and settle between themselves".
> Understanding this evolutionary thread is far more useful than memorizing 14 numbers.

---

*Document compiled: 2025-11 · Content based on official EIP texts and ecosystem practices of each standard*
