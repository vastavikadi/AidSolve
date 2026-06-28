import { Keypair, rpc } from '@stellar/stellar-sdk';
import { isConnected, requestAccess } from '@stellar/freighter-api';
import { SOROBAN_RPC_URL } from './config.js';

const DEMO_WALLET_STORAGE_KEY = 'aidsolve.demo-wallet';
const rpcServer = new rpc.Server(SOROBAN_RPC_URL);

let connectedWallet = null;


 
export async function checkFreighter() {
  try {
    const result = await isConnected();
    return result.isConnected;
  } catch (err) {
    console.warn('Freighter check failed:', err);
    return false;
  }
}

 
export async function connectWallet() {
  try {
    const freighterAvailable = await checkFreighter();
    if (!freighterAvailable) {
      return {
        success: false,
        error: 'Freighter wallet is not installed. Please install the Freighter browser extension.',
      };
    }

    const accessResult = await requestAccess();

    if (accessResult.error) {
      return {
        success: false,
        error: accessResult.error,
      };
    }

    if (accessResult.address) {
      connectedWallet = {
        type: 'freighter',
        address: accessResult.address,
        label: 'Freighter',
      };
      return {
        success: true,
        address: accessResult.address,
        walletType: 'freighter',
      };
    }

    return {
      success: false,
      error: 'No address returned from Freighter. User may have cancelled the request.',
    };
  } catch (err) {
    console.error('Wallet connection error:', err);
    return {
      success: false,
      error: err.message || 'Failed to connect to Freighter wallet.',
    };
  }
}


export async function createDemoWallet() {
  try {
    const storedWallet = readStoredDemoWallet();
    const keypair = storedWallet?.secret ? Keypair.fromSecret(storedWallet.secret) : Keypair.random();

    if (!storedWallet?.secret) {
      persistDemoWallet({ secret: keypair.secret() });
    }

    await fundTestnetAccount(keypair.publicKey());

    connectedWallet = {
      type: 'demo',
      address: keypair.publicKey(),
      label: 'Demo Testnet Wallet',
      keypair,
    };

    return {
      success: true,
      address: keypair.publicKey(),
      walletType: 'demo',
      keypair,
    };
  } catch (err) {
    console.error('Demo wallet creation error:', err);
    return {
      success: false,
      error: err.message || 'Failed to create the demo wallet.',
    };
  }
}

export function setConnectedDemoWallet(keypair) {
  connectedWallet = {
    type: 'demo',
    address: keypair.publicKey(),
    label: 'Demo Testnet Wallet',
    keypair,
  };
}

export function getConnectedWallet() {
  return connectedWallet;
}

export function disconnectWallet() {
  connectedWallet = null;
}
 
export function getConnectedAddress() {
  return connectedWallet?.address || null;
}
 
export function isWalletConnected() {
  return connectedWallet !== null;
}

export function getWalletType() {
  return connectedWallet?.type || null;
}

export function canSignTransactions() {
  return Boolean(connectedWallet?.type === 'freighter' || connectedWallet?.type === 'demo');
}

function readStoredDemoWallet() {
  try {
    const raw = localStorage.getItem(DEMO_WALLET_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistDemoWallet(payload) {
  localStorage.setItem(DEMO_WALLET_STORAGE_KEY, JSON.stringify(payload));
}

async function fundTestnetAccount(publicKey) {
  try {
    await rpcServer.getAccount(publicKey);
    return;
  } catch {
    await rpcServer.requestAirdrop(publicKey);
  }
}
