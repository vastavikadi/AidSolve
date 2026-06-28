
const $ = (id) => document.getElementById(id);

const elements = {

  walletDisconnected: () => $('walletDisconnected'),
  walletConnected: () => $('walletConnected'),
  walletAddress: () => $('walletAddress'),
  walletModePill: () => $('walletModePill'),
  connectBtn: () => $('connectBtn'),
  connectWatchBtn: () => $('connectWatchBtn'),
  disconnectBtn: () => $('disconnectBtn'),
  copyAddressBtn: () => $('copyAddressBtn'),
  freighterHint: () => $('freighterHint'),
  watchHint: () => $('watchHint'),

  balanceValue: () => $('balanceValue'),
  refreshBalanceBtn: () => $('refreshBalanceBtn'),


  causesSection: () => $('causesSection'),
  sendSection: () => $('sendSection'),
  feedbackSection: () => $('feedbackSection'),

 
  sendForm: () => $('sendForm'),
  recipientAddress: () => $('recipientAddress'),
  sendAmount: () => $('sendAmount'),
  sendMemo: () => $('sendMemo'),
  sendBtn: () => $('sendBtn'),
  transactionStatus: () => $('transactionStatus'),
  contractLink: () => $('contractLink'),
  contractStatus: () => $('contractStatus'),

  feedbackSuccess: () => $('feedbackSuccess'),
  feedbackFailure: () => $('feedbackFailure'),
  successMessage: () => $('successMessage'),
  failureMessage: () => $('failureMessage'),
  txHashValue: () => $('txHashValue'),
  txHashLink: () => $('txHashLink'),
  newDonationBtn: () => $('newDonationBtn'),
  retryDonationBtn: () => $('retryDonationBtn'),


  loadingOverlay: () => $('loadingOverlay'),
  loadingText: () => $('loadingText'),

  toastContainer: () => $('toastContainer'),

  liveEventsSection: () => $('liveEventsSection'),
  liveEventsStatus: () => $('liveEventsStatus'),
  liveEventsList: () => $('liveEventsList'),
  liveEventsEmpty: () => $('liveEventsEmpty'),
};


 
function truncateAddress(address) {
  if (!address || address.length < 12) return address;
  return `${address.slice(0, 6)}...${address.slice(-6)}`;
}


 
function formatBalance(balance) {
  const num = parseFloat(balance);
  if (isNaN(num)) return '0.00';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

 
export function showConnectedState(address) {
  elements.walletDisconnected().style.display = 'none';
  elements.walletConnected().style.display = 'block';
  elements.walletAddress().textContent = truncateAddress(address);
  elements.walletAddress().title = address;
  if (elements.walletModePill()) {
    elements.walletModePill().textContent = 'Freighter connected';
  }

  elements.causesSection().style.display = 'block';
  elements.sendSection().style.display = 'block';

  elements.feedbackSection().style.display = 'none';
}

export function showWatchOnlyState(address) {
  elements.walletDisconnected().style.display = 'none';
  elements.walletConnected().style.display = 'block';
  elements.walletAddress().textContent = truncateAddress(address);
  elements.walletAddress().title = address;
  if (elements.walletModePill()) {
    elements.walletModePill().textContent = 'Demo wallet';
  }

  elements.causesSection().style.display = 'block';
  elements.sendSection().style.display = 'block';

  elements.feedbackSection().style.display = 'none';
}


export function showDisconnectedState() {
  elements.walletDisconnected().style.display = 'block';
  elements.walletConnected().style.display = 'none';
  elements.walletAddress().textContent = 'G...';
  if (elements.walletModePill()) {
    elements.walletModePill().textContent = 'Disconnected';
  }

  elements.balanceValue().textContent = '—';

 
  elements.causesSection().style.display = 'none';
  elements.sendSection().style.display = 'none';
  elements.feedbackSection().style.display = 'none';

  
  elements.sendForm().reset();
}


export function showFreighterHint() {
  elements.freighterHint().style.display = 'flex';
}


export function hideFreighterHint() {
  elements.freighterHint().style.display = 'none';
}

export function showWatchHint() {
  if (elements.watchHint()) {
    elements.watchHint().style.display = 'flex';
  }
}

export function hideWatchHint() {
  if (elements.watchHint()) {
    elements.watchHint().style.display = 'none';
  }
}

 
export function updateBalanceUI(balance) {
  elements.balanceValue().textContent = formatBalance(balance);
}


export function showBalanceLoading() {
  elements.balanceValue().textContent = '···';
  elements.refreshBalanceBtn().disabled = true;
  elements.refreshBalanceBtn().style.animation = 'spin 1s linear infinite';
}


export function hideBalanceLoading() {
  elements.refreshBalanceBtn().disabled = false;
  elements.refreshBalanceBtn().style.animation = '';
}

 
export function showSuccessState(hash, explorerUrl, amount) {
  elements.feedbackSection().style.display = 'block';
  elements.feedbackSuccess().style.display = 'block';
  elements.feedbackFailure().style.display = 'none';

  elements.successMessage().textContent = `You successfully donated ${amount} XLM. Thank you for your generosity!`;
  elements.txHashValue().textContent = truncateAddress(hash);
  elements.txHashLink().href = explorerUrl;
  elements.txHashLink().title = hash;
  if (elements.transactionStatus()) {
    elements.transactionStatus().textContent = 'Confirmed on testnet';
  }

  
  elements.sendSection().style.display = 'none';
  elements.causesSection().style.display = 'none';
  elements.feedbackSection().scrollIntoView({ behavior: 'smooth', block: 'center' });
}


export function showFailureState(errorMessage) {
  elements.feedbackSection().style.display = 'block';
  elements.feedbackSuccess().style.display = 'none';
  elements.feedbackFailure().style.display = 'block';

  elements.failureMessage().textContent = errorMessage;
  if (elements.transactionStatus()) {
    elements.transactionStatus().textContent = 'Failed';
  }

  elements.feedbackSection().scrollIntoView({ behavior: 'smooth', block: 'center' });
}


export function resetFeedback() {
  elements.feedbackSection().style.display = 'none';
  elements.feedbackSuccess().style.display = 'none';
  elements.feedbackFailure().style.display = 'none';
  elements.causesSection().style.display = 'block';
  elements.sendSection().style.display = 'block';
  elements.sendForm().reset();
  if (elements.transactionStatus()) {
    elements.transactionStatus().textContent = 'Ready for the next contract call';
  }

  elements.sendSection().scrollIntoView({ behavior: 'smooth', block: 'center' });
}

 
export function showLoading(message = 'Processing...') {
  elements.loadingOverlay().style.display = 'flex';
  elements.loadingText().textContent = message;
  if (elements.transactionStatus()) {
    elements.transactionStatus().textContent = message;
  }
}


export function hideLoading() {
  elements.loadingOverlay().style.display = 'none';
}

export function setContractLink(url, contractId) {
  if (!elements.contractLink()) return;
  elements.contractLink().href = url;
  elements.contractLink().textContent = contractId;
  elements.contractLink().title = contractId;
}

export function setContractStatus(message) {
  if (!elements.contractStatus()) return;
  elements.contractStatus().textContent = message;
}

export function setTransactionStatus(message) {
  if (!elements.transactionStatus()) return;
  elements.transactionStatus().textContent = message;
}

export function setLiveEventsStatus(message) {
  if (!elements.liveEventsStatus()) return;
  elements.liveEventsStatus().textContent = message;
}

export function renderLiveEvents(events) {
  const list = elements.liveEventsList();
  const empty = elements.liveEventsEmpty();

  if (!list || !empty) return;

  if (!events.length) {
    list.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  list.innerHTML = events.map((event) => `
    <article class="event-item">
      <div class="event-item-top">
        <div>
          <p class="event-title">${event.activity || 'Contract event'}</p>
          <p class="event-subtitle">Ledger ${event.ledger} · ${event.ledgerClosedAt || 'pending timestamp'}</p>
        </div>
        <span class="status-pill status-pill-live">Live</span>
      </div>
      <div class="event-meta-grid">
        <div>
          <span class="event-meta-label">Transaction</span>
          <span class="event-meta-value">${truncateAddress(event.txHash || 'unknown')}</span>
        </div>
        <div>
          <span class="event-meta-label">Event</span>
          <span class="event-meta-value">${truncateAddress(event.topic?.[0] || 'unknown')}</span>
        </div>
      </div>
    </article>
  `).join('');
}

 
export function showNotification(message, type = 'info', duration = 4000) {
  const container = elements.toastContainer();

  const icons = {
    success: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    error: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    info: `<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
  };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `${icons[type] || icons.info}<span>${message}</span>`;

  container.appendChild(toast);

 
  setTimeout(() => {
    toast.classList.add('toast-exit');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}


 
export function setCauseInForm(address, causeName) {
  elements.recipientAddress().value = address;
  elements.sendMemo().value = `Donation: ${causeName}`;

  
  elements.sendSection().scrollIntoView({ behavior: 'smooth', block: 'center' });
}

 
export function setQuickAmount(amount) {
  elements.sendAmount().value = amount;
}


export function disableSendBtn() {
  const btn = elements.sendBtn();
  btn.disabled = true;
  btn.innerHTML = `
    <div class="spinner-ring" style="width:20px;height:20px;border-width:2px;margin:0;"></div>
    Sending...
  `;
}


export function enableSendBtn() {
  const btn = elements.sendBtn();
  btn.disabled = false;
  btn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </svg>
    Send Donation
  `;
}
 
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showNotification('Address copied to clipboard!', 'success', 2500);
  } catch {
    showNotification('Failed to copy address.', 'error');
  }
}

export { elements };
