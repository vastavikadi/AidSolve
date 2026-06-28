# AidSolve — Disaster Relief Donation Platform on Stellar Testnet

## Problem Statement

During natural disasters and humanitarian crises, traditional donation channels (banks, wire transfers, payment processors) are slow, expensive, and opaque. Donors don't know if funds reach the right place, intermediaries take fees, and cross-border transfers can take days.

**AidSolve** solves this by enabling instant, transparent, low-fee donations using XLM on the Stellar network. Donors connect their Freighter wallet, see their balance, and send XLM directly to relief fund addresses — with full transaction transparency via the Stellar blockchain.

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Vite + Vanilla JS |
| **Wallet** | `@stellar/freighter-api` |
| **Blockchain SDK** | `@stellar/stellar-sdk` |
| **Network** | Stellar Testnet (`horizon-testnet.stellar.org`) |
| **Styling** | Vanilla CSS with modern design (glassmorphism, gradients, animations) |

## Proposed Changes

### Project Scaffolding

#### [NEW] Package setup via Vite
- Initialize a Vite vanilla JS project
- Install `@stellar/freighter-api` and `@stellar/stellar-sdk`

---

### Core Application

#### [NEW] [index.html](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/index.html)
- Semantic HTML5 structure with proper SEO meta tags
- Hero section with project branding
- Wallet connection panel (connect/disconnect buttons, address display)
- Balance display card
- Donation form (recipient address, amount, memo)
- Pre-set relief fund cause cards (earthquake, flood, wildfire)
- Transaction feedback section (success/failure states, transaction hash with link to Stellar explorer)
- Footer with links

#### [NEW] [src/style.css](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/src/style.css)
- Dark theme with deep space-inspired gradients
- Glassmorphism cards with backdrop-filter blur
- Custom CSS variables for design tokens
- Smooth animations (fade-in, slide-up, pulse)
- Responsive layout (mobile-first)
- Status indicator animations (success green glow, error red pulse)
- Google Fonts (Inter + Outfit)

#### [NEW] [src/main.js](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/src/main.js)
- App entry point; initializes UI event listeners and state management

#### [NEW] [src/wallet.js](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/src/wallet.js)
- **`checkFreighter()`** — Detects if Freighter extension is installed
- **`connectWallet()`** — Calls `requestAccess()` to prompt user authorization; stores the public key
- **`disconnectWallet()`** — Clears local state, resets UI (Freighter has no explicit disconnect API, so we manage app-level session)
- **`getConnectedAddress()`** — Returns the currently connected address

#### [NEW] [src/stellar.js](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/src/stellar.js)
- **`fetchBalance(publicKey)`** — Connects to Horizon testnet, calls `server.loadAccount()`, extracts XLM (native) balance
- **`sendPayment(destinationAddress, amount, memo)`** — Builds a payment transaction using `TransactionBuilder`, signs via Freighter's `signTransaction()`, submits to Horizon testnet, returns transaction hash or error

#### [NEW] [src/ui.js](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/src/ui.js)
- DOM manipulation utilities
- **`updateWalletUI(state)`** — Toggles connect/disconnect buttons, shows/hides address
- **`updateBalanceUI(balance)`** — Renders XLM balance with formatting
- **`showTransactionFeedback(result)`** — Displays success (green) or failure (red) states with transaction hash link to `stellar.expert` testnet explorer
- **`showLoading() / hideLoading()`** — Loading spinner states
- **`showNotification(message, type)`** — Toast notifications

---

### Documentation

#### [NEW] [README.md](file:///c:/Users/palak/OneDrive/Documents/stellar%20wallet/README.md)
Detailed documentation covering:
- Project overview and problem statement
- Features list
- Prerequisites (Node.js, Freighter extension, testnet XLM from Friendbot)
- Installation and setup instructions
- How to get testnet XLM
- Usage guide with screenshots
- Project architecture breakdown
- Technologies used
- Contributing guidelines
- License

---

## Feature Checklist

| # | Requirement | Implementation |
|---|------------|---------------|
| 1 | Set up Freighter wallet | `wallet.js` — `checkFreighter()` detects extension |
| 2 | Use Stellar testnet | `stellar.js` — Horizon server pointed at `horizon-testnet.stellar.org` |
| 3 | Wallet connect | `wallet.js` — `connectWallet()` via `requestAccess()` |
| 4 | Wallet disconnect | `wallet.js` — `disconnectWallet()` clears app-level session |
| 5 | Fetch XLM balance | `stellar.js` — `fetchBalance()` via `server.loadAccount()` |
| 6 | Display balance in UI | `ui.js` — Formatted balance card with live refresh |
| 7 | Send XLM transaction | `stellar.js` — `sendPayment()` builds, signs (Freighter), submits |
| 8 | Transaction feedback | `ui.js` — Success/failure states with styling |
| 9 | Success/failure state | Green/red status cards with icons and animations |
| 10 | Transaction hash | Clickable link to `stellar.expert/explorer/testnet/tx/{hash}` |
| 11 | Detailed README | Full documentation with setup, usage, architecture |

## UI Design

- **Color Palette**: Deep navy (#0a0e27), Electric blue (#4f46e5), Teal accent (#06b6d4), Warm amber (#f59e0b), Success green (#10b981), Error rose (#ef4444)
- **Cards**: Glassmorphism with `backdrop-filter: blur(20px)`, semi-transparent backgrounds
- **Typography**: Outfit for headings, Inter for body text
- **Animations**: Fade-in on load, slide-up for cards, pulse for loading states, confetti-like effect on successful donation
- **Layout**: Centered single-column with max-width 900px, responsive breakpoints

## Verification Plan

### Manual Verification
1. Run `npm run dev` to start the Vite dev server
2. Open in browser with Freighter extension installed
3. Test connect → verify public key displays
4. Test balance fetch → verify XLM balance shows
5. Test disconnect → verify UI resets
6. Test send transaction → verify Freighter signing prompt appears
7. Test success state → verify green card with transaction hash link
8. Test failure state (e.g., insufficient funds) → verify red error card
9. Verify README renders correctly on GitHub
