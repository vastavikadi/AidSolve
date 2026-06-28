

import {
  Horizon,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
  Memo,
} from '@stellar/stellar-sdk';
import { signTransaction } from '@stellar/freighter-api';


const server = new Horizon.Server('https://horizon-testnet.stellar.org');

const NETWORK_PASSPHRASE = Networks.TESTNET;

 
export async function fetchBalance(publicKey) {
  try {
    const account = await server.loadAccount(publicKey);
    
    
    const nativeBalance = account.balances.find(
      (b) => b.asset_type === 'native'
    );

    return {
      success: true,
      balance: nativeBalance ? nativeBalance.balance : '0',
    };
  } catch (err) {
    console.error('Balance fetch error:', err);

    
    if (err?.response?.status === 404) {
      return {
        success: false,
        error: 'Account not found on testnet. Please fund it using Friendbot.',
      };
    }

    return {
      success: false,
      error: err.message || 'Failed to fetch account balance.',
    };
  }
}

 
export async function sendPayment(sourcePublicKey, destinationAddress, amount, memo) {
  try {
   
    if (!destinationAddress || !destinationAddress.startsWith('G') || destinationAddress.length !== 56) {
      return {
        success: false,
        error: 'Invalid destination address. Stellar addresses start with G and are 56 characters long.',
      };
    }

    
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return {
        success: false,
        error: 'Amount must be a positive number.',
      };
    }

    
    const sourceAccount = await server.loadAccount(sourcePublicKey);

    
    const baseFee = await server.fetchBaseFee();

    
    let builder = new TransactionBuilder(sourceAccount, {
      fee: baseFee.toString(),
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        Operation.payment({
          destination: destinationAddress,
          asset: Asset.native(),
          amount: amount.toString(),
        })
      )
      .setTimeout(60); 

   
    if (memo && memo.trim()) {
      builder = builder.addMemo(Memo.text(memo.trim()));
    }

    const transaction = builder.build();

    
    const xdr = transaction.toXDR();

    const signResult = await signTransaction(xdr, {
      networkPassphrase: NETWORK_PASSPHRASE,
    });

    if (signResult.error) {
      return {
        success: false,
        error: signResult.error || 'Transaction signing was cancelled.',
      };
    }

    const signedXdr = signResult.signedTxXdr;

    if (!signedXdr) {
      return {
        success: false,
        error: 'Transaction signing was cancelled or failed.',
      };
    }

    const signedTransaction = TransactionBuilder.fromXDR(
      signedXdr,
      NETWORK_PASSPHRASE
    );

    const result = await server.submitTransaction(signedTransaction);

    return {
      success: true,
      hash: result.hash,
    };
  } catch (err) {
    console.error('Transaction error:', err);

    let errorMessage = 'Transaction failed.';

    if (err?.response?.data?.extras?.result_codes) {
      const codes = err.response.data.extras.result_codes;
      if (codes.operations && codes.operations.includes('op_underfunded')) {
        errorMessage = 'Insufficient balance to complete this transaction.';
      } else if (codes.operations && codes.operations.includes('op_no_destination')) {
        errorMessage = 'Destination account does not exist on the network.';
      } else if (codes.transaction) {
        errorMessage = `Transaction error: ${codes.transaction}`;
      }
    } else if (err.message) {
      
      if (err.message.includes('User declined')) {
        errorMessage = 'Transaction was cancelled by the user.';
      } else {
        errorMessage = err.message;
      }
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
}

 
export function getExplorerUrl(hash) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}
