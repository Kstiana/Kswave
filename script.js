const NIGERIAN_BANKS = [
    'Access Bank', 'Citibank Nigeria', 'Ecobank Nigeria', 'Fidelity Bank',
    'First Bank of Nigeria', 'First City Monument Bank (FCMB)', 'Globus Bank',
    'Guaranty Trust Bank (GTBank)', 'Heritage Bank', 'Jaiz Bank', 'Keystone Bank',
    'Kuda Bank', 'Lotus Bank', 'Moniepoint MFB', 'Opay (Paycom)', 'Optimus Bank',
    'PalmPay', 'Parallex Bank', 'Parkway - ReadyCash', 'Polaris Bank',
    'Premium Trust Bank', 'Providus Bank', 'Signature Bank', 'Stanbic IBTC Bank',
    'Standard Chartered Bank', 'Sterling Bank', 'SunTrust Bank', 'Suntrust Bank',
    'Taj Bank', 'Titan Trust Bank', 'Union Bank of Nigeria', 'United Bank for Africa (UBA)',
    'Unity Bank', 'VFD Microfinance Bank', 'Wema Bank', 'Zenith Bank'
];

let selectedBank = null;

const transactions = [
    { 
        id: 1, 
        type: 'credit', 
        name: 'Salary Payment', 
        amount: 450000, 
        time: '2 hours ago', 
        icon: '<i class="fas fa-money-bill-wave"></i>', 
        category: 'Income' 
    },
    { 
        id: 2, 
        type: 'debit', 
        name: 'Shoprite', 
        amount: 25670, 
        time: '5 hours ago', 
        icon: '<i class="fas fa-shopping-cart"></i>', 
        category: 'Shopping' 
    },
    { 
        id: 3, 
        type: 'credit', 
        name: 'Cashback Reward', 
        amount: 5000, 
        time: '1 day ago', 
        icon: '<i class="fas fa-gift"></i>', 
        category: 'Rewards' 
    },
    { 
        id: 4, 
        type: 'debit', 
        name: 'Netflix Subscription', 
        amount: 3500, 
        time: '2 days ago', 
        icon: '<i class="fas fa-tv"></i>', 
        category: 'Entertainment' 
    },
    { 
        id: 5, 
        type: 'debit', 
        name: 'Uber Ride', 
        amount: 2800, 
        time: '2 days ago', 
        icon: '<i class="fas fa-car"></i>', 
        category: 'Transport' 
    },
    { 
        id: 6, 
        type: 'credit', 
        name: 'Transfer from Ella', 
        amount: 50000, 
        time: '3 days ago', 
        icon: '<i class="fas fa-user-friends"></i>', 
        category: 'Transfer' 
    },
];

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'light') {
    document.body.classList.add('light-mode');
} else {
    document.body.classList.add('dark-mode');
}

let darkMode = true;
let showBalance = true;
let activeTab = 'home';
let cardFlipped = false;

let showTransferModal = false;
let showSuccessModal = false;
let transferAmount = '';

let selectedQuickAction = null;

const themeToggle = document.getElementById('theme-toggle');
const cardContainer = document.getElementById('card-container');
const card = document.getElementById('card');
const toggleBalance = document.getElementById('toggle-balance');
const balanceAmount = document.getElementById('balance-amount');
const transactionList = document.getElementById('transaction-list');
const transferModal = document.getElementById('transfer-modal');
const successModal = document.getElementById('success-modal');
const closeTransferModal = document.getElementById('close-transfer-modal');
const transferAmountInput = document.getElementById('transfer-amount');
const sendMoneyBtn = document.getElementById('send-money-btn');
const successMessage = document.getElementById('success-message');
const actionBtns = document.querySelectorAll('.action-btn');
const amountBtns = document.querySelectorAll('.amount-btn');
const navBtns = document.querySelectorAll('.nav-btn');
const tabContents = document.querySelectorAll('.tab-content');

let incomeExpenseChart = null;
let spendingChart = null;
let monthlyTrendChart = null;

function getChartGridColor() {
    return getComputedStyle(document.body).getPropertyValue('--chart-grid-color').trim() || 'rgba(255, 255, 255, 0.1)';
}

function getChartTextColor() {
    return getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#9ca3af';
}

const notifications = [
    {
        id: 1,
        icon: 'fa-money-bill-wave',
        title: 'Salary Payment Received',
        message: 'Your account was credited with ₦450,000',
        time: '2 hours ago',
        unread: true
    },
    {
        id: 2,
        icon: 'fa-shield-alt',
        title: 'New Login Detected',
        message: 'A new login was detected from MacBook Pro in Lagos',
        time: '5 hours ago',
        unread: true
    },
    {
        id: 3,
        icon: 'fa-chart-line',
        title: 'Investment Update',
        message: 'Your Crypto portfolio grew by 24.8% this month',
        time: '1 day ago',
        unread: true
    },
    {
        id: 4,
        icon: 'fa-shopping-bag',
        title: 'Budget Alert',
        message: 'You have exceeded your Shopping budget by ₦2,300',
        time: '2 days ago',
        unread: false
    }
];

function renderNotifications() {
    const list = document.getElementById('notification-list');
    if (!list) return;

    if (!notifications.length) {
        list.innerHTML = '<div class="notification-empty">You are all caught up.</div>';
        return;
    }

    list.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.unread ? 'unread' : ''}" data-id="${n.id}">
            <div class="notification-item-icon"><i class="fas ${n.icon}"></i></div>
            <div class="notification-item-content">
                <h4>${n.title}</h4>
                <p>${n.message}</p>
                <span class="notification-item-time">${n.time}</span>
            </div>
        </div>
    `).join('');

    updateNotificationDot();
}

function updateNotificationDot() {
    const dot = document.getElementById('notification-dot');
    if (!dot) return;
    const hasUnread = notifications.some(n => n.unread);
    dot.classList.toggle('hidden', !hasUnread);
}

function toggleNotificationPanel(e) {
    if (e) e.stopPropagation();
    const panel = document.getElementById('notification-panel');
    if (panel) panel.classList.toggle('active');
}

function closeNotificationPanel() {
    const panel = document.getElementById('notification-panel');
    if (panel) panel.classList.remove('active');
}

function markAllNotificationsRead() {
    notifications.forEach(n => n.unread = false);
    renderNotifications();
    showToast('All notifications marked as read');
}

function setupNotifications() {
    const notifBtn = document.getElementById('notification-btn');
    const markReadBtn = document.getElementById('mark-all-read');
    const panel = document.getElementById('notification-panel');

    renderNotifications();

    if (notifBtn) {
        notifBtn.addEventListener('click', toggleNotificationPanel);
    }
    if (markReadBtn) {
        markReadBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            markAllNotificationsRead();
        });
    }
    if (panel) {
        panel.addEventListener('click', (e) => e.stopPropagation());
    }

    document.addEventListener('click', closeNotificationPanel);
}

const ACCOUNT_KEY = 'kswave_account';
const SESSION_KEY = 'kswave_session';

function getAccount() {
    try {
        const raw = localStorage.getItem(ACCOUNT_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (err) {
        return null;
    }
}

function saveAccount(account) {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
}

function getInitials(name) {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(p => p.charAt(0).toUpperCase())
        .join('');
}

function resizeImageToDataURL(file, maxSize, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let { width, height } = img;
            if (width > height) {
                if (width > maxSize) {
                    height *= maxSize / width;
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width *= maxSize / height;
                    height = maxSize;
                }
            }
            canvas.width = width;
            canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            callback(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function buildAvatarMarkup(account) {
    if (account && account.avatar) {
        return `<img src="${account.avatar}" alt="Profile" class="avatar-image">`;
    }
    const initials = account ? getInitials(account.name) : 'KW';
    return `<div class="avatar-initials-fallback">${initials}</div>`;
}

function applyUserToUI(account) {
    if (!account) return;

    const avatarSlot = document.getElementById('profile-avatar-slot');
    if (avatarSlot) avatarSlot.innerHTML = buildAvatarMarkup(account);

    const profileName = document.querySelector('.profile-name');
    const profileEmail = document.querySelector('.profile-email');
    if (profileName) profileName.textContent = account.name.toUpperCase();
    if (profileEmail) profileEmail.textContent = account.email;

    document.querySelectorAll('.card-holder strong').forEach(el => {
        el.textContent = account.name.toUpperCase();
    });

    const dashboardCardHolder = document.getElementById('dashboard-card-holder-name');
    if (dashboardCardHolder) dashboardCardHolder.textContent = account.name.toUpperCase();
}

function completeLogin(account) {
    localStorage.setItem(SESSION_KEY, 'true');

    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

    if (account) applyUserToUI(account);

    if (loginScreen) loginScreen.classList.add('fade-out');
    if (appShell) appShell.classList.remove('hidden');

    setTimeout(() => {
        if (loginScreen) loginScreen.style.display = 'none';
    }, 550);
}

function showLoginScreen() {
    const loginScreen = document.getElementById('login-screen');
    const appShell = document.getElementById('app-shell');

    if (appShell) appShell.classList.add('hidden');
    if (loginScreen) {
        loginScreen.style.display = 'flex';
        requestAnimationFrame(() => loginScreen.classList.remove('fade-out'));
    }

    const account = getAccount();
    const emailInput = document.getElementById('login-email');
    if (emailInput && account) emailInput.value = account.email;

    setAuthTab(account ? 'login' : 'signup');
}

function setAuthTab(tab) {
    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const divider = document.getElementById('login-divider');
    const biometricBtn = document.getElementById('biometric-login-btn');
    const footerNote = document.getElementById('login-footer-note');

    tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-auth-tab') === tab));

    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
        divider.classList.remove('hidden');
        biometricBtn.classList.remove('hidden');
        footerNote.textContent = 'Demo mode — your info stays on this device only.';
    } else {
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        divider.classList.add('hidden');
        biometricBtn.classList.add('hidden');
        
    }
}

function setupLoginScreen() {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const biometricBtn = document.getElementById('biometric-login-btn');
    const passwordToggle = document.getElementById('password-toggle');
    const passwordInput = document.getElementById('login-password');
    const signupPasswordToggle = document.getElementById('signup-password-toggle');
    const signupPasswordInput = document.getElementById('signup-password');
    const submitBtn = document.getElementById('login-submit-btn');
    const signupSubmitBtn = document.getElementById('signup-submit-btn');
    const photoInput = document.getElementById('signup-photo-input');
    const avatarPreview = document.getElementById('signup-avatar-preview');

    let pendingAvatar = null;

    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => setAuthTab(tab.getAttribute('data-auth-tab')));
    });

    function bindPasswordToggle(toggle, input) {
        if (!toggle || !input) return;
        toggle.addEventListener('click', () => {
            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            toggle.innerHTML = isPassword
                ? '<i class="far fa-eye-slash"></i>'
                : '<i class="far fa-eye"></i>';
        });
    }

    bindPasswordToggle(passwordToggle, passwordInput);
    bindPasswordToggle(signupPasswordToggle, signupPasswordInput);

    if (photoInput) {
        photoInput.addEventListener('change', () => {
            const file = photoInput.files[0];
            if (!file) return;
            resizeImageToDataURL(file, 200, (dataUrl) => {
                pendingAvatar = dataUrl;
                avatarPreview.innerHTML = `<img src="${dataUrl}" alt="Preview">`;
                avatarPreview.classList.add('has-image');
            });
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value.trim().toLowerCase();
            const password = document.getElementById('login-password').value;
            const account = getAccount();

            if (!account) {
                showToast('No account found. Please sign up first.');
                setAuthTab('signup');
                return;
            }

            if (account.email.toLowerCase() !== email || account.password !== password) {
                showToast('Incorrect email or password.');
                return;
            }

            submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Signing in...';
            submitBtn.disabled = true;
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Sign In <i class="fas fa-arrow-right"></i>';
                completeLogin(account);
            }, 800);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const phone = document.getElementById('signup-phone').value.trim();
            const password = document.getElementById('signup-password').value;

            if (!name || !email || !phone || !password) {
                showToast('Please fill in all fields.');
                return;
            }

            const account = { name, email, phone, password, avatar: pendingAvatar };
            saveAccount(account);

            signupSubmitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Creating account...';
            signupSubmitBtn.disabled = true;
            setTimeout(() => {
                signupSubmitBtn.disabled = false;
                signupSubmitBtn.innerHTML = 'Create Account <i class="fas fa-user-plus"></i>';
                completeLogin(account);
            }, 900);
        });
    }

    if (biometricBtn) {
        biometricBtn.addEventListener('click', () => {
            const account = getAccount();
            if (!account) {
                showToast('No account found. Please sign up first.');
                setAuthTab('signup');
                return;
            }
            biometricBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Verifying...';
            setTimeout(() => {
                completeLogin(account);
            }, 1100);
        });
    }

    const existingAccount = getAccount();
    const hasSession = localStorage.getItem(SESSION_KEY) === 'true';

    if (existingAccount && hasSession) {
        completeLogin(existingAccount);
    } else {
        showLoginScreen();
    }
}

function init() {
loadTheme();
loadProfile(); 
    renderTransactions();
    setupEventListeners();
    setupCardsTab();
    setupAnalyticsTab();
    setupSettingsTab();
    setupNotifications();
    setupServiceModal();
    setupTransactionSearch();
    setupLoginScreen();

    loadChartJS();
}

let transactionFilter = 'all';
let transactionSearchTerm = '';

function renderTransactions() {
    transactionList.innerHTML = '';

    const filtered = transactions.filter(tx => {
        const matchesFilter = transactionFilter === 'all' ||
            (transactionFilter === 'income' && tx.type === 'credit') ||
            (transactionFilter === 'expense' && tx.type === 'debit');
        const term = transactionSearchTerm.trim().toLowerCase();
        const matchesSearch = !term || tx.name.toLowerCase().includes(term) || tx.category.toLowerCase().includes(term);
        return matchesFilter && matchesSearch;
    });

    const emptyState = document.getElementById('transaction-empty');
    if (emptyState) {
        emptyState.classList.toggle('hidden', filtered.length > 0);
    }

    filtered.forEach(tx => {
        const transactionElement = document.createElement('div');
        transactionElement.className = 'transaction-item';
        
        transactionElement.innerHTML = `
            <div class="transaction-content">
                <div class="transaction-info">
                    <div class="transaction-icon">${tx.icon}</div>
                    <div class="transaction-details">
                        <h4>${tx.name}</h4>
                        <p class="transaction-time">${tx.time}</p>
                    </div>
                </div>
                <div class="transaction-amount">
                    <p class="transaction-value" style="color: ${tx.type === 'credit' ? 'var(--accent-green)' : 'var(--accent-red)'}">
                        ${tx.type === 'credit' ? '+' : '-'}₦${tx.amount.toLocaleString()}
                    </p>
                    <p class="transaction-category">${tx.category}</p>
                </div>
            </div>
        `;
        
        transactionList.appendChild(transactionElement);
    });
}

function setupTransactionSearch() {
    const viewAllBtn = document.getElementById('transactions-view-all');
    const searchPanel = document.getElementById('transaction-search');
    const searchInput = document.getElementById('transaction-search-input');
    const chips = document.querySelectorAll('#transaction-filter-chips .filter-chip');
    const investmentsViewAll = document.getElementById('investments-view-all');

    if (viewAllBtn) {
        viewAllBtn.addEventListener('click', () => {
            searchPanel.classList.toggle('hidden');
            const isOpen = !searchPanel.classList.contains('hidden');
            viewAllBtn.innerHTML = isOpen
                ? 'Hide <i class="fas fa-chevron-up"></i>'
                : 'View All <i class="fas fa-chevron-right"></i>';
            if (isOpen) {
                searchInput?.focus();
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            transactionSearchTerm = searchInput.value;
            renderTransactions();
        });
    }

    chips.forEach(chip => {
        chip.addEventListener('click', () => {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            transactionFilter = chip.getAttribute('data-filter');
            renderTransactions();
        });
    });

    if (investmentsViewAll) {
        investmentsViewAll.addEventListener('click', () => {
            setActiveTab('analytics');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
}

function setupEventListeners() {

    themeToggle.addEventListener('click', toggleTheme);

    cardContainer.addEventListener('click', toggleCardFlip);

    toggleBalance.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleBalanceVisibility();
    });

    actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.getAttribute('data-action');
            handleQuickAction(action);
        });
    });

    amountBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = btn.getAttribute('data-amount');
            setTransferAmount(amount);
        });
    });

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.getAttribute('data-tab');
            setActiveTab(tab);
        });
    });

    closeTransferModal.addEventListener('click', () => {
        transferModal.classList.remove('active');
    });

    sendMoneyBtn.addEventListener('click', handleTransfer);

    transferAmountInput.addEventListener('input', (e) => {
        transferAmount = e.target.value;
    });
}

function refreshChartsTheme() {
    const gridColor = getChartGridColor();
    const textColor = getChartTextColor();

    [incomeExpenseChart, monthlyTrendChart].forEach(chart => {
        if (!chart) return;
        chart.options.scales.y.grid.color = gridColor;
        chart.options.scales.y.ticks.color = textColor;
        chart.options.scales.x.ticks.color = textColor;
        chart.update();
    });
}

function toggleTheme() {
    darkMode = !darkMode;

    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    
    if (darkMode) {
        document.body.classList.remove('light-mode');
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }

    refreshChartsTheme();
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        darkMode = false;
        document.body.classList.remove('dark-mode');
        document.body.classList.add('light-mode');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }

}

function toggleCardFlip() {
    cardFlipped = !cardFlipped;
    card.classList.toggle('flipped', cardFlipped);
}

function toggleBalanceVisibility() {
    showBalance = !showBalance;
    
    if (showBalance) {
        balanceAmount.textContent = '₦1,847,250.50';
        toggleBalance.innerHTML = '<i class="far fa-eye-slash"></i>';
    } else {
        balanceAmount.textContent = '₦••••••';
        toggleBalance.innerHTML = '<i class="far fa-eye"></i>';
    }
}

let serviceAction = '';
let selectedNetwork = '';
let selectedPlan = null;
let serviceAmount = '';

function openServiceModal(action) {
    serviceAction = action;
    selectedNetwork = '';
    selectedPlan = null;
    serviceAmount = '';

    const modal = document.getElementById('service-modal');
    const titleEl = document.getElementById('service-modal-title');
    const networkGroup = document.getElementById('network-grid')?.closest('.form-group');
    const phoneGroup = document.getElementById('service-phone-group');
    const billerGroup = document.getElementById('service-biller-group');
    const accountGroup = document.getElementById('service-account-group');
    const planGroup = document.getElementById('service-plan-group');
    const amountGroup = document.getElementById('service-amount-group');
    const phoneInput = document.getElementById('service-phone');
    const amountInput = document.getElementById('service-amount');

    if (phoneInput) phoneInput.value = '';
    if (amountInput) amountInput.value = '';

    document.querySelectorAll('.network-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.plan-btn').forEach(btn => btn.classList.remove('active'));

    if (action === 'airtime') {
        titleEl.textContent = 'Buy Airtime';
        networkGroup?.classList.remove('hidden');
        phoneGroup.classList.remove('hidden');
        billerGroup.classList.add('hidden');
        accountGroup.classList.add('hidden');
        planGroup.classList.add('hidden');
        amountGroup.classList.remove('hidden');
    } else if (action === 'data') {
        titleEl.textContent = 'Buy Data';
        networkGroup?.classList.remove('hidden');
        phoneGroup.classList.remove('hidden');
        billerGroup.classList.add('hidden');
        accountGroup.classList.add('hidden');
        planGroup.classList.remove('hidden');
        amountGroup.classList.add('hidden');
    } else if (action === 'bills') {
        titleEl.textContent = 'Pay Bills';
        networkGroup?.classList.add('hidden');
        phoneGroup.classList.add('hidden');
        billerGroup.classList.remove('hidden');
        accountGroup.classList.remove('hidden');
        planGroup.classList.add('hidden');
        amountGroup.classList.remove('hidden');
    }

    modal.classList.add('active');
}

function closeServiceModal() {
    document.getElementById('service-modal')?.classList.remove('active');
}

function handleServiceSubmit() {
    const phoneInput = document.getElementById('service-phone');
    const amountInput = document.getElementById('service-amount');
    const billerSelect = document.getElementById('service-biller');
    const accountInput = document.getElementById('service-account');

    if (serviceAction === 'airtime') {
        const amount = amountInput.value;
        if (!selectedNetwork) {
            showToast('Please select a network');
            return;
        }
        if (!phoneInput.value || !amount) {
            showToast('Please fill in all fields');
            return;
        }
        closeServiceModal();
        setTimeout(() => {
            displaySuccessModal('Airtime Purchase Successful!', `₦${parseFloat(amount).toLocaleString()} ${selectedNetwork} airtime sent to ${phoneInput.value}`);
        }, 400);
    } else if (serviceAction === 'data') {
        if (!selectedNetwork) {
            showToast('Please select a network');
            return;
        }
        if (!phoneInput.value || !selectedPlan) {
            showToast('Please select a plan and enter a phone number');
            return;
        }
        closeServiceModal();
        setTimeout(() => {
            displaySuccessModal('Data Purchase Successful!', `${selectedPlan.plan} activated on ${phoneInput.value}`);
        }, 400);
    } else if (serviceAction === 'bills') {
        const amount = amountInput.value;
        if (!accountInput.value || !amount) {
            showToast('Please fill in all fields');
            return;
        }
        closeServiceModal();
        setTimeout(() => {
            displaySuccessModal('Bill Payment Successful!', `₦${parseFloat(amount).toLocaleString()} paid to ${billerSelect.value}`);
        }, 400);
    }
}

function setupServiceModal() {
    document.getElementById('close-service-modal')?.addEventListener('click', closeServiceModal);
    document.getElementById('service-submit-btn')?.addEventListener('click', handleServiceSubmit);

    document.getElementById('service-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'service-modal') closeServiceModal();
    });

    document.querySelectorAll('.network-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.network-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedNetwork = btn.getAttribute('data-network');
        });
    });

    document.querySelectorAll('.plan-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.plan-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedPlan = {
                plan: btn.getAttribute('data-plan'),
                price: btn.getAttribute('data-price')
            };
        });
    });

    document.getElementById('service-quick-amounts')?.querySelectorAll('.amount-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const amount = btn.getAttribute('data-amount');
            document.getElementById('service-amount').value = amount;
        });
    });
}

function handleQuickAction(action) {
    selectedQuickAction = action;
    
    if (action === 'transfer') {
        transferModal.classList.add('active');
    } else if (action === 'airtime' || action === 'data' || action === 'bills') {
        openServiceModal(action);
    }
}

function setTransferAmount(amount) {
    transferAmount = amount;
    transferAmountInput.value = amount;
}

function showBankSelectModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Select Bank</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="search-input-wrap">
                    <i class="fas fa-search"></i>
                    <input type="text" id="bank-search-input" placeholder="Search for a bank">
                </div>
                <div class="bank-list" id="bank-list"></div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    renderBankList('');

    const searchInput = document.getElementById('bank-search-input');
    searchInput.addEventListener('input', () => renderBankList(searchInput.value));
    searchInput.focus();
}

function renderBankList(query) {
    const listEl = document.getElementById('bank-list');
    if (!listEl) return;

    const q = query.trim().toLowerCase();
    const matches = q ? NIGERIAN_BANKS.filter(bank => bank.toLowerCase().includes(q)) : NIGERIAN_BANKS;

    if (!matches.length) {
        listEl.innerHTML = `<div class="bank-list-empty">No banks found for "${query}"</div>`;
        return;
    }

    listEl.innerHTML = matches.map(bank => `
        <button type="button" class="bank-list-item" onclick="selectBank(this, '${bank.replace(/'/g, "\\'")}')">
            <span class="bank-list-item-icon">${bank.charAt(0)}</span>
            <span class="bank-list-item-name">${bank}</span>
            ${selectedBank === bank ? '<i class="fas fa-check bank-list-item-check"></i>' : ''}
        </button>
    `).join('');
}

function selectBank(btn, bankName) {
    selectedBank = bankName;

    const btnContent = document.getElementById('select-bank-btn-content');
    if (btnContent) {
        btnContent.innerHTML = `<i class="fas fa-university"></i><span>${bankName}</span>`;
    }

    btn.closest('.modal').remove();
}

function displaySuccessModal(title, message) {
    const successTitle = document.getElementById('success-title');
    if (successTitle) successTitle.textContent = title;
    successMessage.textContent = message;
    successModal.classList.add('active');

    setTimeout(() => {
        successModal.classList.remove('active');
    }, 3000);
}

function handleTransfer() {
    if (transferAmount) {
        transferModal.classList.remove('active');

        setTimeout(() => {
            const bankLabel = selectedBank ? ` to ${selectedBank}` : '';
            displaySuccessModal('Transfer Successful!', `₦${parseFloat(transferAmount).toLocaleString()} sent successfully${bankLabel}`);
            transferAmount = '';
            transferAmountInput.value = '';
            selectedBank = null;

            const btnContent = document.getElementById('select-bank-btn-content');
            if (btnContent) {
                btnContent.innerHTML = `<i class="fas fa-university"></i><span>Select Bank</span>`;
            }
        }, 500);
    }
}

function setActiveTab(tab) {
    activeTab = tab;

    navBtns.forEach(btn => {
        if (btn.getAttribute('data-tab') === tab) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    tabContents.forEach(content => {
        if (content.id === `${tab}-tab`) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    if (tab === 'analytics' && typeof Chart !== 'undefined') {
        setTimeout(initializeCharts, 100);
    }
}

function setupCardsTab() {
    const addCardBtn = document.getElementById('add-card-btn');
    const addNewCard = document.getElementById('add-new-card');
    const cardActionBtns = document.querySelectorAll('.card-action-btn');
    const switches = document.querySelectorAll('.switch input');

    if (addCardBtn) {
        addCardBtn.addEventListener('click', showAddCardModal);
    }
    if (addNewCard) {
        addNewCard.addEventListener('click', showAddCardModal);
    }

    cardActionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = btn.title.toLowerCase();
            handleCardAction(action, btn.closest('.card-item'));
        });
    });

    switches.forEach(switchEl => {
        switchEl.addEventListener('change', (e) => {
            const control = e.target.closest('.control-item');
            const controlName = control.querySelector('h4').textContent;
            showToast(`${controlName} ${e.target.checked ? 'enabled' : 'disabled'}`);
        });
    });
}

function showAddCardModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Add New Card</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label class="form-label">Card Type</label>
                    <select class="form-input" id="new-card-type">
                        <option value="virtual">Virtual Card</option>
                        <option value="physical">Physical Card</option>
                        <option value="business">Business Card</option>
                    </select>
                </div>
                <div class="form-group">
                    <label class="form-label">Card Name</label>
                    <input type="text" class="form-input" id="new-card-name" placeholder="Enter card name">
                </div>
                <button class="submit-btn" onclick="handleAddCard(this.closest('.modal'))">
    Create Card <i class="fas fa-plus-circle"></i>
</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function generateCardNumber() {
    let groups = [];
    for (let i = 0; i < 4; i++) {
        groups.push(Math.floor(1000 + Math.random() * 9000));
    }
    return groups.join(' ');
}

function generateExpiry() {
    const now = new Date();
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const year = String((now.getFullYear() + 3) % 100).padStart(2, '0');
    return `${month}/${year}`;
}

function handleCardAction(action, cardElement) {
    switch(action) {
        case 'freeze':
            const isFrozen = cardElement.classList.toggle('frozen');
            showToast(`Card ${isFrozen ? 'frozen' : 'unfrozen'}`);
            break;
        case 'settings':
            showCardSettingsModal(cardElement);
            break;
    }
}

function showCardSettingsModal(cardElement) {
    const nameEl = cardElement.querySelector('.card-holder strong');
    const currentName = nameEl ? nameEl.textContent : '';
    const cardNumber = cardElement.querySelector('.card-number')?.textContent || '';
    const isFrozen = cardElement.classList.contains('frozen');
    const isInternational = cardElement.classList.contains('intl-enabled');
    const isOnline = !cardElement.classList.contains('online-disabled');

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Card Settings</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label class="form-label">Card Number</label>
                    <input type="text" class="form-input" value="${cardNumber}" disabled>
                </div>
                <div class="form-group">
                    <label class="form-label">Card Nickname</label>
                    <input type="text" class="form-input" id="card-settings-name" value="${currentName}" placeholder="Enter card nickname">
                </div>

                <div class="control-grid" style="margin-top: var(--space-md);">
                    <div class="control-item">
                        <div class="control-icon">
                            <i class="fas fa-snowflake"></i>
                        </div>
                        <div class="control-info">
                            <h4>Freeze Card</h4>
                            <p>Temporarily block this card</p>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="card-settings-freeze" ${isFrozen ? 'checked' : ''}>
                            <span class="slider"></span>
                        </label>
                    </div>

                    <div class="control-item">
                        <div class="control-icon">
                            <i class="fas fa-globe"></i>
                        </div>
                        <div class="control-info">
                            <h4>Online Payments</h4>
                            <p>Enable/disable online transactions</p>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="card-settings-online" ${isOnline ? 'checked' : ''}>
                            <span class="slider"></span>
                        </label>
                    </div>

                    <div class="control-item">
                        <div class="control-icon">
                            <i class="fas fa-plane"></i>
                        </div>
                        <div class="control-info">
                            <h4>International Use</h4>
                            <p>Enable/disable foreign transactions</p>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="card-settings-intl" ${isInternational ? 'checked' : ''}>
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>

                <button class="submit-btn" style="margin-top: var(--space-lg);" onclick="saveCardSettings(this.closest('.modal'))">
    Save Changes <i class="fas fa-save"></i>
</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    modal._cardElement = cardElement;
}

function saveCardSettings(modal) {
    const cardElement = modal._cardElement;
    if (!cardElement) { modal.remove(); return; }

    const nameInput = document.getElementById('card-settings-name');
    const freezeInput = document.getElementById('card-settings-freeze');
    const onlineInput = document.getElementById('card-settings-online');
    const intlInput = document.getElementById('card-settings-intl');

    const nameEl = cardElement.querySelector('.card-holder strong');
    if (nameEl && nameInput && nameInput.value.trim()) {
        nameEl.textContent = nameInput.value.trim().toUpperCase();
    }

    cardElement.classList.toggle('frozen', freezeInput ? freezeInput.checked : false);
    cardElement.classList.toggle('online-disabled', onlineInput ? !onlineInput.checked : false);
    cardElement.classList.toggle('intl-enabled', intlInput ? intlInput.checked : false);

    showToast('Card settings updated');
    modal.remove();
}

function handleAddCard(modal) {
    const typeSelect = document.getElementById('new-card-type');
    const nameInput = document.getElementById('new-card-name');
    const cardType = typeSelect ? typeSelect.value : 'virtual';
    const account = getAccount();
    const cardName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : (account ? account.name : 'Card Holder');

    const badgeLabel = cardType.charAt(0).toUpperCase() + cardType.slice(1);
    const gradients = {
        virtual: 'card-item virtual',
        physical: 'card-item',
        business: 'card-item business'
    };

    const cardElement = document.createElement('div');
    cardElement.className = gradients[cardType] || 'card-item virtual';
    cardElement.innerHTML = `
        <div class="card-header">
            <div class="card-badge ${cardType}">${badgeLabel}</div>
            <div class="card-actions">
                <button class="card-action-btn" title="Freeze">
                    <i class="fas fa-snowflake"></i>
                </button>
                <button class="card-action-btn" title="Settings">
                    <i class="fas fa-cog"></i>
                </button>
            </div>
        </div>
        <div class="card-number">${generateCardNumber()}</div>
        <div class="cards-details">
            <div class="card-holder">
                <span>Card Holder</span>
                <strong>${cardName.toUpperCase()}</strong>
            </div>
            <div class="card-expiry">
                <span>Expires</span>
                <strong>${generateExpiry()}</strong>
            </div>
        </div>
        <div class="card-footer">
            <div class="card-type">
                <i class="fab fa-cc-mastercard"></i>
                Mastercard
            </div>
            <div class="card-balance">₦0.00</div>
        </div>
    `;

    cardElement.querySelectorAll('.card-action-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const action = btn.title.toLowerCase();
            handleCardAction(action, btn.closest('.card-item'));
        });
    });

    const addNewCardTile = document.getElementById('add-new-card');
    if (addNewCardTile) {
        addNewCardTile.parentNode.insertBefore(cardElement, addNewCardTile);
    }

    showToast('New card created successfully!');
    if (modal) modal.remove();
}

function setupAnalyticsTab() {
    const timeFilter = document.getElementById('time-filter');
    const chartActionBtns = document.querySelectorAll('.chart-action-btn');

    if (timeFilter) {
        timeFilter.addEventListener('change', (e) => {
            updateChartsData(e.target.value);
        });
    }

    chartActionBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const period = e.target.getAttribute('data-period');

            chartActionBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            updateSpendingChart(period);
        });
    });
}

function loadChartJS() {
    if (typeof Chart === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
        script.onload = function() {
            console.log('Chart.js loaded successfully');

            if (activeTab === 'analytics') {
                initializeCharts();
            }
        };
        script.onerror = function() {
            console.error('Failed to load Chart.js');
            showToast('Failed to load charts. Please check your connection.');
        };
        document.head.appendChild(script);
    } else {

        if (activeTab === 'analytics') {
            initializeCharts();
        }
    }
}

function initializeCharts() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not available yet');
        return;
    }

    try {
        const incomeExpenseCtx = document.getElementById('incomeExpenseChart');
        if (incomeExpenseCtx) {

            if (incomeExpenseChart) {
                incomeExpenseChart.destroy();
            }
            incomeExpenseChart = new Chart(incomeExpenseCtx, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [
                        {
                            label: 'Income',
                            data: [450000, 480000, 520000, 505000, 530000, 550000],
                            backgroundColor: 'rgba(16, 185, 129, 0.8)',
                            borderColor: 'rgba(16, 185, 129, 1)',
                            borderWidth: 1,
                            borderRadius: 8,
                        },
                        {
                            label: 'Expenses',
                            data: [175000, 190000, 210000, 187300, 195000, 205000],
                            backgroundColor: 'rgba(239, 68, 68, 0.8)',
                            borderColor: 'rgba(239, 68, 68, 1)',
                            borderWidth: 1,
                            borderRadius: 8,
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: getChartGridColor()
                            },
                            ticks: {
                                callback: function(value) {
                                    return '₦' + (value / 1000) + 'k';
                                },
                                color: getChartTextColor()
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: getChartTextColor()
                            }
                        }
                    }
                }
            });
        }

        const spendingCtx = document.getElementById('spendingChart');
        if (spendingCtx) {

            if (spendingChart) {
                spendingChart.destroy();
            }
            spendingChart = new Chart(spendingCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Food & Dining', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Others'],
                    datasets: [{
                        data: [25, 15, 12, 28, 15, 5],
                        backgroundColor: [
                            'rgba(168, 85, 247, 0.8)',
                            'rgba(59, 130, 246, 0.8)',
                            'rgba(16, 185, 129, 0.8)',
                            'rgba(245, 158, 11, 0.8)',
                            'rgba(239, 68, 68, 0.8)',
                            'rgba(156, 163, 175, 0.8)'
                        ],
                        borderWidth: 0,
                        hoverOffset: 8
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
        }

        const monthlyTrendCtx = document.getElementById('monthlyTrendChart');
        if (monthlyTrendCtx) {

            if (monthlyTrendChart) {
                monthlyTrendChart.destroy();
            }
            monthlyTrendChart = new Chart(monthlyTrendCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [
                        {
                            label: 'Income',
                            data: [450000, 480000, 520000, 505000, 530000, 550000],
                            borderColor: 'rgba(16, 185, 129, 1)',
                            backgroundColor: 'rgba(16, 185, 129, 0.1)',
                            borderWidth: 3,
                            tension: 0.4,
                            fill: true
                        },
                        {
                            label: 'Expenses',
                            data: [175000, 190000, 210000, 187300, 195000, 205000],
                            borderColor: 'rgba(239, 68, 68, 1)',
                            backgroundColor: 'rgba(239, 68, 68, 0.1)',
                            borderWidth: 3,
                            tension: 0.4,
                            fill: true
                        },
                        {
                            label: 'Savings',
                            data: [275000, 290000, 310000, 317700, 335000, 345000],
                            borderColor: 'rgba(59, 130, 246, 1)',
                            backgroundColor: 'rgba(59, 130, 246, 0.1)',
                            borderWidth: 3,
                            tension: 0.4,
                            fill: true
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: getChartGridColor()
                            },
                            ticks: {
                                callback: function(value) {
                                    return '₦' + (value / 1000) + 'k';
                                },
                                color: getChartTextColor()
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: getChartTextColor()
                            }
                        }
                    }
                }
            });
        }
        
        console.log('All charts initialized successfully');
    } catch (error) {
        console.error('Error initializing charts:', error);
        showToast('Error loading charts');
    }
}

function updateChartsData(timeRange) {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js not available');
        return;
    }

    const dataMap = {
        week: {
            income: [65000, 72000, 58000, 81000, 69000, 95000, 88000],
            expenses: [25000, 32000, 18000, 41000, 29000, 55000, 48000],
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        },
        month: {
            income: [450000, 480000, 520000, 505000, 530000, 550000],
            expenses: [175000, 190000, 210000, 187300, 195000, 205000],
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
        },
        quarter: {
            income: [1450000, 1510000, 1585000],
            expenses: [575000, 587000, 603000],
            labels: ['Q1', 'Q2', 'Q3']
        },
        year: {
            income: [4850000, 5120000, 5380000, 5050000, 5520000, 5680000, 5850000, 5720000, 5980000, 6120000, 6280000, 6450000],
            expenses: [1870000, 1950000, 2030000, 1873000, 1980000, 2050000, 2120000, 2080000, 2150000, 2220000, 2280000, 2350000],
            labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
        }
    };

    const data = dataMap[timeRange];
    
    if (incomeExpenseChart) {
        incomeExpenseChart.data.labels = data.labels;
        incomeExpenseChart.data.datasets[0].data = data.income;
        incomeExpenseChart.data.datasets[1].data = data.expenses;
        incomeExpenseChart.update();
    }

    showToast(`Showing data for ${timeRange}`);
}

function updateSpendingChart(period) {
    if (typeof Chart === 'undefined' || !spendingChart) {
        return;
    }

    const dataMap = {
        month: [25, 15, 12, 28, 15, 5],
        quarter: [22, 18, 14, 25, 16, 5],
        year: [20, 20, 15, 22, 18, 5]
    };

    spendingChart.data.datasets[0].data = dataMap[period];
    spendingChart.update();
}

function setupSettingsTab() {
    const exportDataBtn = document.getElementById('export-data');
    const editProfileBtn = document.getElementById('edit-profile');
    const changePasswordBtn = document.getElementById('change-password');
    const loginActivityBtn = document.getElementById('login-activity');
    const clearDataBtn = document.getElementById('clear-data');
    const deleteAccountBtn = document.getElementById('delete-account-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const avatarEditBtn = document.getElementById('avatar-edit-btn');
    const avatarEditInput = document.getElementById('avatar-edit-input');

    if (avatarEditBtn && avatarEditInput) {
        avatarEditBtn.addEventListener('click', () => avatarEditInput.click());
        avatarEditInput.addEventListener('change', () => {
            const file = avatarEditInput.files[0];
            if (!file) return;
            resizeImageToDataURL(file, 200, (dataUrl) => {
                const existing = getAccount() || {};
                const account = { ...existing, avatar: dataUrl };
                saveAccount(account);
                applyUserToUI(account);
                showToast('Profile photo updated!');
            });
        });
    }
    
    const switchElements = document.querySelectorAll('.switch input');
    const clickableItems = document.querySelectorAll('.setting-item.clickable');

    if (exportDataBtn) {
        exportDataBtn.addEventListener('click', handleExportData);
    }

    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', showEditProfileModal);
    }

    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', showChangePasswordModal);
    }

    if (loginActivityBtn) {
        loginActivityBtn.addEventListener('click', showLoginActivity);
    }

    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', showClearDataConfirmation);
    }

    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', showDeleteAccountConfirmation);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    switchElements.forEach(switchEl => {
        switchEl.addEventListener('change', (e) => {
            const settingItem = e.target.closest('.setting-item');
            if (settingItem) {
                const settingName = settingItem.querySelector('.setting-title').textContent;
                handleSettingToggle(settingName, e.target.checked);
            }
        });
    });

    clickableItems.forEach(item => {
        if (!item.id) return;
        
        item.addEventListener('click', () => {
            const action = item.id;
            handleClickableSetting(action);
        });
    });
}

function handleExportData() {
    showToast('Preparing your data export...');
    
    setTimeout(() => {
        showToast('Data exported successfully! Check your downloads.');

        const account = getAccount() || {};
        
        const data = JSON.stringify({
            transactions: transactions,
            user: {
                name: account.name || 'Guest',
                email: account.email || '',
                phone: account.phone || '',
                joinDate: 'March 2024'
            },
            exportDate: new Date().toISOString()
        }, null, 2);
        
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kswave-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 2000);
}

function showEditProfileModal() {
    const account = getAccount() || { name: '', email: '', phone: '', avatar: null };

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Edit Profile</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="signup-photo-upload">
                    <div class="signup-avatar-preview ${account.avatar ? 'has-image' : ''}" id="edit-avatar-preview">
                        ${account.avatar ? `<img src="${account.avatar}" alt="Preview">` : '<i class="fas fa-user"></i>'}
                    </div>
                    <label class="signup-photo-btn" for="edit-photo-input">
                        <i class="fas fa-camera"></i> Change Photo
                    </label>
                    <input type="file" accept="image/*" id="edit-photo-input" class="hidden">
                </div>
                <div class="form-group">
                    <label class="form-label">Full Name</label>
                    <input type="text" class="form-input" value="${account.name}" id="profile-name">
                </div>
                <div class="form-group">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-input" value="${account.email}" id="profile-email">
                </div>
                <div class="form-group">
                    <label class="form-label">Phone Number</label>
                    <input type="tel" class="form-input" value="${account.phone || ''}" id="profile-phone">
                </div>
                <input type="hidden" id="profile-avatar-value" value="${account.avatar || ''}">
                <button class="submit-btn" onclick="updateProfile()">
    Save Changes <i class="fas fa-save"></i>
</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);

    const editPhotoInput = document.getElementById('edit-photo-input');
    const editAvatarPreview = document.getElementById('edit-avatar-preview');
    const avatarValueInput = document.getElementById('profile-avatar-value');

    editPhotoInput.addEventListener('change', () => {
        const file = editPhotoInput.files[0];
        if (!file) return;
        resizeImageToDataURL(file, 200, (dataUrl) => {
            avatarValueInput.value = dataUrl;
            editAvatarPreview.innerHTML = `<img src="${dataUrl}" alt="Preview">`;
            editAvatarPreview.classList.add('has-image');
        });
    });
}

function updateProfile() {
    const name = document.getElementById('profile-name').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const phone = document.getElementById('profile-phone').value.trim();
    const avatar = document.getElementById('profile-avatar-value').value || null;

    const existing = getAccount() || {};
    const account = { ...existing, name, email, phone, avatar };
    saveAccount(account);
    applyUserToUI(account);

    showToast('Profile updated successfully!');
    
    document.querySelector('.modal').remove();
}

function loadProfile() {
    const account = getAccount();
    if (account) {
        applyUserToUI(account);
    }
}

function showChangePasswordModal() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Change Password</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="form-group">
                    <label class="form-label">Current Password</label>
                    <input type="password" class="form-input" placeholder="Enter current password">
                </div>
                <div class="form-group">
                    <label class="form-label">New Password</label>
                    <input type="password" class="form-input" placeholder="Enter new password">
                </div>
                <div class="form-group">
                    <label class="form-label">Confirm New Password</label>
                    <input type="password" class="form-input" placeholder="Confirm new password">
                </div>
                <button class="submit-btn" onclick="updatePassword()">
    Update Password <i class="fas fa-lock"></i>
</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function updatePassword() {
    showToast('Password updated successfully!');
    document.querySelector('.modal').remove();
}

function showLoginActivity() {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3 class="modal-title">Login Activity</h3>
                <button class="close-btn" onclick="this.closest('.modal').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="login-activity-list">
                    <div class="login-activity-item">
                        <div class="activity-info">
                            <h4>iPhone 13 Pro</h4>
                            <p>Lagos, Nigeria • Just now</p>
                        </div>
                        <span class="activity-status active">Current</span>
                    </div>
                    <div class="login-activity-item">
                        <div class="activity-info">
                            <h4>MacBook Pro</h4>
                            <p>Lagos, Nigeria • 2 hours ago</p>
                        </div>
                        <span class="activity-status">Active</span>
                    </div>
                    <div class="login-activity-item">
                        <div class="activity-info">
                            <h4>Google Chrome</h4>
                            <p>Abuja, Nigeria • 1 day ago</p>
                        </div>
                        <span class="activity-status">Active</span>
                    </div>
                    <div class="login-activity-item">
                        <div class="activity-info">
                            <h4>Android Device</h4>
                            <p>Unknown Location • 1 week ago</p>
                        </div>
                        <span class="activity-status expired">Expired</span>
                    </div>
                </div>
                <button class="submit-btn" onclick="this.closest('.modal').remove()">
                    Close
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function showClearDataConfirmation() {
    if (confirm('Are you sure you want to clear all your data? This action cannot be undone.')) {
        showToast('All data has been cleared successfully.');
    }
}

function showDeleteAccountConfirmation() {
    if (confirm('Are you absolutely sure? This will permanently delete your account and all associated data. This action cannot be undone.')) {
        localStorage.removeItem(ACCOUNT_KEY);
        localStorage.removeItem(SESSION_KEY);
        showToast('Your account has been deleted.');
        setTimeout(() => {
            setActiveTab('home');
            showLoginScreen();
        }, 900);
    }
}

function handleLogout() {
    if (confirm('Are you sure you want to log out?')) {
        showToast('Logging out...');
        setTimeout(() => {
            localStorage.removeItem(SESSION_KEY);
            setActiveTab('home');
            showLoginScreen();
        }, 700);
    }
}

function handleSettingToggle(settingName, isEnabled) {
    showToast(`${settingName} ${isEnabled ? 'enabled' : 'disabled'}`);
    
    const preferences = JSON.parse(localStorage.getItem('kswave-preferences') || '{}');
    preferences[settingName] = isEnabled;
    localStorage.setItem('kswave-preferences', JSON.stringify(preferences));
}

function handleClickableSetting(action) {
    const actionMap = {
        'privacy-policy': () => showToast('Opening Privacy Policy...'),
        'terms-of-service': () => showToast('Opening Terms of Service...'),
        'data-export': () => handleExportData(),
        'delete-account': () => showDeleteAccountConfirmation(),
        'help-center': () => showToast('Opening Help Center...'),
        'contact-support': () => showToast('Opening Contact Support...'),
        'report-bug': () => showToast('Opening Bug Report...'),
        'feature-request': () => showToast('Opening Feature Request...')
    };
    
    if (actionMap[action]) {
        actionMap[action]();
    }
}

function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--accent-purple);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

document.addEventListener('DOMContentLoaded', init);
