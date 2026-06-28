
import './style.css';
import { checkFreighter, connectWallet, disconnectWallet, getConnectedAddress, isWalletConnected } from './wallet.js';
import { fetchBalance, sendPayment, getExplorerUrl } from './stellar.js';
import {
  showConnectedState,
  showDisconnectedState,
  showFreighterHint,
  hideFreighterHint,
  updateBalanceUI,
  showBalanceLoading,
  hideBalanceLoading,
  showSuccessState,
  showFailureState,
  resetFeedback,
  showLoading,
  hideLoading,
  showNotification,
  setCauseInForm,
  setQuickAmount,
  disableSendBtn,
  enableSendBtn,
  copyToClipboard,
  elements,
} from './ui.js';


async function initApp() {
  console.log('AidSolve initializing...');

  // Check if Freighter is available
  const freighterAvailable = await checkFreighter();
  if (!freighterAvailable) {
    showFreighterHint();
  } else {
    hideFreighterHint();
  }

  bindEventListeners();

  console.log('AidSolve ready');
}


function bindEventListeners() {
  elements.connectBtn().addEventListener('click', handleConnect);

  elements.disconnectBtn().addEventListener('click', handleDisconnect);

  elements.copyAddressBtn().addEventListener('click', () => {
    const address = getConnectedAddress();
    if (address) {
      copyToClipboard(address);
    }
  });

  elements.refreshBalanceBtn().addEventListener('click', handleRefreshBalance);

  document.querySelectorAll('.cause-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.cause-card').forEach((c) => c.classList.remove('selected'));
      // Select this one
      card.classList.add('selected');

      const address = card.dataset.address;
      const cause = card.dataset.cause;
      setCauseInForm(address, cause);
    });
  });

  document.querySelectorAll('.quick-amount-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      setQuickAmount(btn.dataset.amount);
    });
  });

  elements.sendForm().addEventListener('submit', handleSend);

  elements.newDonationBtn().addEventListener('click', () => {
    resetFeedback();
    handleRefreshBalance();
  });

  elements.retryDonationBtn().addEventListener('click', () => {
    resetFeedback();
  });
}


async function handleConnect() {
  const connectBtn = elements.connectBtn();
  connectBtn.disabled = true;
  connectBtn.innerHTML = `
    <div class="spinner-ring" style="width:20px;height:20px;border-width:2px;margin:0;"></div>
    Connecting...
  `;

  const result = await connectWallet();

  if (result.success) {
    showConnectedState(result.address);
    showNotification('Wallet connected successfully!', 'success');

    // Fetch balance immediately
    await handleRefreshBalance();
  } else {
    showNotification(result.error, 'error', 6000);

    if (result.error.includes('not installed')) {
      showFreighterHint();
    }
  }

  connectBtn.disabled = false;
  connectBtn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
      <polyline points="10 17 15 12 10 7"/>
      <line x1="15" y1="12" x2="3" y2="12"/>
    </svg>
    Connect Freighter
  `;
}

function handleDisconnect() {
  disconnectWallet();
  showDisconnectedState();
  showNotification('Wallet disconnected.', 'info');
}


async function handleRefreshBalance() {
  const address = getConnectedAddress();
  if (!address) return;

  showBalanceLoading();

  const result = await fetchBalance(address);

  if (result.success) {
    updateBalanceUI(result.balance);
  } else {
    updateBalanceUI('0');
    showNotification(result.error, 'error', 6000);
  }

  hideBalanceLoading();
}
async function handleSend(e) {
  e.preventDefault();

  if (!isWalletConnected()) {
    showNotification('Please connect your wallet first.', 'error');
    return;
  }

  const destination = elements.recipientAddress().value.trim();
  const amount = elements.sendAmount().value.trim();
  const memo = elements.sendMemo().value.trim();
  const sourceAddress = getConnectedAddress();

  if (!destination) {
    showNotification('Please enter a recipient address.', 'error');
    return;
  }

  if (!amount || parseFloat(amount) <= 0) {
    showNotification('Please enter a valid amount.', 'error');
    return;
  }

  disableSendBtn();
  showLoading('Building & signing transaction...');

  const result = await sendPayment(sourceAddress, destination, amount, memo);

  hideLoading();
  enableSendBtn();

  if (result.success) {
    const explorerUrl = getExplorerUrl(result.hash);
    showSuccessState(result.hash, explorerUrl, amount);
    showNotification('Donation sent successfully! 🎉', 'success');
  } else {
    showFailureState(result.error);
    showNotification(result.error, 'error', 6000);
  }
}


document.addEventListener('DOMContentLoaded', initApp);
