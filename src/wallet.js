

import { isConnected, requestAccess, getAddress } from '@stellar/freighter-api';

let connectedAddress = null;


 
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
      connectedAddress = accessResult.address;
      return {
        success: true,
        address: accessResult.address,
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


export function disconnectWallet() {
  connectedAddress = null;
}
 
export function getConnectedAddress() {
  return connectedAddress;
}
 
export function isWalletConnected() {
  return connectedAddress !== null;
}
