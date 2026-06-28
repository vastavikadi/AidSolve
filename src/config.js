import { Asset, Networks } from '@stellar/stellar-sdk';

export const APP_NAME = 'AidSolve';
export const NETWORK_PASSPHRASE = Networks.TESTNET;
export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org';
export const SOROBAN_RPC_URL = 'https://soroban-testnet.stellar.org';

// Native XLM is exposed as a public testnet contract on Stellar.
export const NATIVE_XLM_CONTRACT_ID = Asset.native().contractId(Networks.TESTNET);
export const DONATION_CONTRACT_ID = NATIVE_XLM_CONTRACT_ID;
export const EVENT_CONTRACT_ID = NATIVE_XLM_CONTRACT_ID;

export const TRANSFER_TOPIC_BASE64 = 'AAAADwAAAAh0cmFuc2Zlcg==';
