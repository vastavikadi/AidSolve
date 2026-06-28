import {
  Contract,
  TransactionBuilder,
  Horizon,
  BASE_FEE,
  Memo,
  rpc,
  xdr,
  nativeToScVal,
  Address,
} from "@stellar/stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";
import { getConnectedWallet, getWalletType } from "./wallet.js";
import {
  DONATION_CONTRACT_ID,
  EVENT_CONTRACT_ID,
  NETWORK_PASSPHRASE,
  HORIZON_TESTNET_URL,
  SOROBAN_RPC_URL,
  TRANSFER_TOPIC_BASE64,
} from "./config.js";

const server_for_balance = new Horizon.Server(HORIZON_TESTNET_URL);
const server = new rpc.Server(SOROBAN_RPC_URL);

function normalizeError(error) {
  const message = error?.message || String(error || "Transaction failed.");
  const lower = message.toLowerCase();

  if (lower.includes("declined") || lower.includes("cancel")) {
    return "The transaction was cancelled in the wallet popup.";
  }

  if (
    lower.includes("underfund") ||
    lower.includes("balance") ||
    lower.includes("fund")
  ) {
    return "Insufficient balance for the contract call.";
  }

  if (
    lower.includes("invalid") ||
    lower.includes("not found") ||
    lower.includes("contract")
  ) {
    return "The deployed contract could not be reached. Check the testnet contract ID.";
  }

  return message;
}

export async function fetchBalance(publicKey) {
  try {
    const account = await server_for_balance.loadAccount(publicKey);
    const nativeBalance = Array.isArray(account.balances)
      ? account.balances.find((balance) => balance.asset_type === "native")
      : null;

    return {
      success: true,
      balance: nativeBalance ? nativeBalance.balance : "0",
    };
  } catch (error) {
    console.error("Balance fetch error:", error);
    return {
      success: false,
      error:
        "Account not found on testnet. Fund the wallet with Friendbot and try again.",
    };
  }
}

export function getTxExplorerUrl(hash) {
  return `https://stellar.expert/explorer/testnet/tx/${hash}`;
}

export function getContractExplorerUrl(contractId = DONATION_CONTRACT_ID) {
  return `https://stellar.expert/explorer/testnet/contract/${contractId}`;
}

function readReturnValue(transactionResult) {
  try {
    const returnValue = transactionResult?.returnValue;
    if (!returnValue) {
      return null;
    }

    if (typeof returnValue.u32 === "function") {
      return returnValue.u32().toString();
    }

    return JSON.stringify(returnValue);
  } catch (error) {
    console.warn("Unable to decode contract return value:", error);
    return null;
  }
}

function toStroops(amount) {
  const normalized = String(amount || "0").trim();
  if (!normalized) {
    return 0n;
  }

  const [wholePart, fractionPart = ""] = normalized.split(".");
  const paddedFraction = `${fractionPart}0000000`.slice(0, 7);
  const wholeStroops = BigInt(wholePart || "0") * 10_000_000n;
  const fractionStroops = BigInt(paddedFraction || "0");

  return wholeStroops + fractionStroops;
}

export async function invokeDonationContract(
  sourcePublicKey,
  destinationAddress,
  amount,
  memo = "",
  onStatusUpdate,
) {
  try {
    const wallet = getConnectedWallet();

    if (!wallet) {
      return {
        success: false,
        error: "Connect a wallet before calling the contract.",
      };
    }

    onStatusUpdate?.("Building contract transaction...");

    const sourceAccount = await server_for_balance.loadAccount(sourcePublicKey);
    const source = new Address(sourcePublicKey).toScVal();
    const destination = new Address(destinationAddress).toScVal();
    const contract = new Contract(DONATION_CONTRACT_ID);
    const amountStroops = nativeToScVal(toStroops(amount), { type: "i128" });
    let transactionBuilder = new TransactionBuilder(sourceAccount, {
      fee: BASE_FEE,
      networkPassphrase: NETWORK_PASSPHRASE,
    })
      .addOperation(
        contract.call(
          "transfer",
          source,
          destination,
          amountStroops,
        ),
      )
      .setTimeout(30);

    const transaction = transactionBuilder.build();

    onStatusUpdate?.("Preparing contract invocation...");

    const preparedTransaction = await server.prepareTransaction(transaction);
    let signedTransaction;

    if (getWalletType() === "freighter") {
      onStatusUpdate?.("Waiting for Freighter signature...");
      const signedXdr = await signTransaction(
        preparedTransaction.toEnvelope().toXDR("base64"),
        {
          networkPassphrase: NETWORK_PASSPHRASE,
        },
      );

      if (signedXdr?.error || !signedXdr?.signedTxXdr) {
        return {
          success: false,
          error: normalizeError(
            signedXdr?.error || "Transaction signing was cancelled.",
          ),
        };
      }

      signedTransaction = TransactionBuilder.fromXDR(
        signedXdr.signedTxXdr,
        NETWORK_PASSPHRASE,
      );
    } else if (wallet.type === "demo" && wallet.keypair) {
      onStatusUpdate?.("Signing with the local demo wallet...");
      preparedTransaction.sign(wallet.keypair);
      signedTransaction = preparedTransaction;
    } else {
      return {
        success: false,
        error: "This wallet cannot sign contract calls.",
      };
    }

    onStatusUpdate?.("Submitting contract call to Soroban RPC...");
    const submitted = await server.sendTransaction(signedTransaction);

    if (submitted.status === "ERROR") {
      return {
        success: false,
        error: normalizeError(
          submitted.errorResult || "Soroban rejected the transaction.",
        ),
      };
    }

    onStatusUpdate?.("Awaiting final confirmation...");
    const finalTx = await server.pollTransaction(submitted.hash, {
      attempts: 30,
    });

    if (finalTx.status === "SUCCESS") {
      return {
        success: true,
        hash: submitted.hash,
        returnValue: readReturnValue(finalTx),
      };
    }

    if (finalTx.status === "FAILED") {
      return {
        success: false,
        hash: submitted.hash,
        error: "The contract call failed on-chain.",
      };
    }

    return {
      success: false,
      hash: submitted.hash,
      error: "The contract transaction is still pending. Refresh shortly.",
    };
  } catch (error) {
    console.error("Contract invocation error:", error);
    return {
      success: false,
      error: normalizeError(error),
    };
  }
}

export async function fetchLiveContractEvents(cursor = null) {
  const request = {
    startLedger: cursor
      ? undefined
      : Math.max(1, (await server.getLatestLedger()).sequence - 2000),
    filters: [
      {
        type: "contract",
        contractIds: [EVENT_CONTRACT_ID],
        topics: [[TRANSFER_TOPIC_BASE64, "*", "*", "**"]],
      },
    ],
    pagination: {
      limit: 8,
    },
    ...(cursor ? { cursor } : {}),
  };

  const response = await server.getEvents(request);

  return {
    cursor: response.cursor,
    latestLedger: response.latestLedger,
    events: response.events.map((event) => ({
      id: event.id,
      ledger: event.ledger,
      ledgerClosedAt: event.ledgerClosedAt,
      txHash: event.txHash,
      topic: event.topic?.map((topic) =>
        typeof topic === "string"
          ? topic
          : xdr.ScVal.scvSymbol("event").toXDR("base64"),
      ),
      activity: event.type === "contract" ? "Contract event" : "Network event",
      value: event.value,
    })),
  };
}

export async function sendPayment(
  sourcePublicKey,
  _destinationAddress,
  _amount,
  memo,
) {
  return invokeDonationContract(
    sourcePublicKey,
    _destinationAddress,
    _amount,
    memo,
  );
}

export function getExplorerUrl(hash) {
  return getTxExplorerUrl(hash);
}
