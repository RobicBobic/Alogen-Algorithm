// State
let walletConnected = false;
let walletAddress = '';
let operations = 5847;
let activeNodes = 47;
let uptime = 99.87;
let gains = 0.0080;
let spent = 0.0060;
let profit = 0.0020;
let totalVolume = 127.45;
let activeTraders = 234;

// Update display values
function updateDisplay() {
    document.getElementById('operations').textContent = operations;
    document.getElementById('uptime').textContent = uptime.toFixed(2) + '%';
    document.getElementById('traders').textContent = activeTraders;
    document.getElementById('gains').textContent = '+' + gains.toFixed(4);
    document.getElementById('spent').textContent = '-' + spent.toFixed(4);
    document.getElementById('profit').textContent = '+' + profit.toFixed(4);
    document.getElementById('volume').textContent = totalVolume.toFixed(2);
    document.getElementById('totalOps').textContent = operations;
    document.getElementById('activeNodes').textContent = activeNodes;
    document.getElementById('statusNodes').textContent = activeNodes;
    document.getElementById('statusUptime').textContent = uptime.toFixed(2);
    document.getElementById('ctaTraders').textContent = activeTraders;
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = 'notification';
    if (type === 'error') {
        notification.classList.add('error');
    }
    notification.classList.remove('hidden');
    
    setTimeout(() => {
        notification.classList.add('hidden');
    }, 3000);
}

// Get Phantom provider with retries
async function getProvider(retries = 10) {
    for (let i = 0; i < retries; i++) {
        // Check window.phantom first (newer versions)
        if (window.phantom?.solana?.isPhantom) {
            console.log('Found Phantom via window.phantom');
            return window.phantom.solana;
        }
        
        // Check window.solana (older versions)
        if (window.solana?.isPhantom) {
            console.log('Found Phantom via window.solana');
            return window.solana;
        }
        
        // Wait 100ms before next attempt
        console.log(`Attempt ${i + 1}/${retries}: Phantom not found, waiting...`);
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('Phantom not found after all retries');
    return null;
}

// Connect wallet with better error handling
async function connectWallet() {
    try {
        console.log('Connect button clicked, searching for Phantom...');
        
        const provider = await getProvider();
        
        if (!provider) {
            console.log('Phantom provider not found after retries');
            showNotification('Phantom wallet not detected. Please install Phantom wallet.', 'error');
            
            const shouldOpen = confirm('Phantom wallet is not installed. Would you like to install it now?');
            if (shouldOpen) {
                window.open('https://phantom.app/', '_blank');
            }
            return;
        }

        console.log('Phantom found! Requesting connection...');
        
        // Request connection
        const response = await provider.connect();
        const publicKey = response.publicKey.toString();
        
        walletConnected = true;
        walletAddress = publicKey;
        
        // Update UI
        document.getElementById('connectWalletBtn').classList.add('hidden');
        document.getElementById('walletMenu').classList.remove('hidden');
        document.getElementById('walletShort').textContent = 
            publicKey.slice(0, 4) + '...' + publicKey.slice(-4);
        document.getElementById('walletFull').textContent = publicKey;
        document.getElementById('connectedBadge').classList.remove('hidden');
        document.getElementById('ctaConnect').textContent = 'VIEW WALLET';
        
        showNotification('Wallet connected successfully!', 'success');
        console.log('Successfully connected! Public Key:', publicKey);
    } catch (error) {
        console.error('Connection error:', error);
        
        if (error.code === 4001) {
            showNotification('Connection rejected by user.', 'error');
        } else if (error.message) {
            showNotification('Connection failed: ' + error.message, 'error');
        } else {
            showNotification('Failed to connect wallet. Please try again.', 'error');
        }
    }
}

// Disconnect wallet
async function disconnectWallet() {
    try {
        const provider = await getProvider(3);
        if (provider) {
            await provider.disconnect();
        }
        
        walletConnected = false;
        walletAddress = '';
        
        // Update UI
        document.getElementById('connectWalletBtn').classList.remove('hidden');
        document.getElementById('walletMenu').classList.add('hidden');
        document.getElementById('walletDropdown').classList.add('hidden');
        document.getElementById('connectedBadge').classList.add('hidden');
        document.getElementById('ctaConnect').textContent = 'CONNECT & START';
        
        showNotification('Wallet disconnected', 'success');
    } catch (error) {
        console.error('Error disconnecting wallet:', error);
    }
}

// Copy wallet address
function copyWalletAddress() {
    navigator.clipboard.writeText(walletAddress);
    showNotification('Address copied to clipboard!', 'success');
}

// Copy treasury address
function copyTreasuryAddress() {
    const address = '9YmYwEB8FHFevAYshs6PDPEQXoJFfd8yE6uXzPxf9VEe';
    navigator.clipboard.writeText(address);
    showNotification('Treasury address copied!', 'success');
}

// View on explorer
function viewOnExplorer() {
    window.open('https://solscan.io/account/9YmYwEB8FHFevAYshs6PDPEQXoJFfd8yE6uXzPxf9VEe', '_blank');
}

// Toggle wallet dropdown
function toggleWalletDropdown() {
    const dropdown = document.getElementById('walletDropdown');
    dropdown.classList.toggle('hidden');
}

// Update values periodically
setInterval(() => {
    operations += Math.floor(Math.random() * 5);
    activeNodes = Math.max(40, activeNodes + Math.floor(Math.random() * 3) - 1);
    gains += (Math.random() * 0.0001 - 0.00005);
    spent += (Math.random() * 0.00005);
    profit += (Math.random() * 0.0001 - 0.00005);
    totalVolume += (Math.random() * 0.1);
    activeTraders = Math.max(200, activeTraders + Math.floor(Math.random() * 3) - 1);
    
    updateDisplay();
}, 3000);

// Check for existing wallet connection
async function checkExistingConnection() {
    try {
        console.log('Checking for existing Phantom connection...');
        
        const provider = await getProvider(5);
        
        if (provider) {
            console.log('Phantom detected!');
            
            if (provider.isConnected) {
                console.log('Already connected to Phantom');
                const publicKey = provider.publicKey.toString();
                walletConnected = true;
                walletAddress = publicKey;
                
                document.getElementById('connectWalletBtn').classList.add('hidden');
                document.getElementById('walletMenu').classList.remove('hidden');
                document.getElementById('walletShort').textContent = 
                    publicKey.slice(0, 4) + '...' + publicKey.slice(-4);
                document.getElementById('walletFull').textContent = publicKey;
                document.getElementById('connectedBadge').classList.remove('hidden');
                document.getElementById('ctaConnect').textContent = 'VIEW WALLET';
            } else {
                console.log('Phantom detected but not connected');
            }
        } else {
            console.log('Phantom not detected on page load');
        }
    } catch (error) {
        console.error('Error checking wallet connection:', error);
    }
    
    updateDisplay();
}

// Initialize when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkExistingConnection);
} else {
    checkExistingConnection();
}

// Also check when window fully loads
window.addEventListener('load', () => {
    console.log('Window fully loaded');
    setTimeout(checkExistingConnection, 500);
});

// Listen for Phantom events
window.addEventListener('phantom#initialized', () => {
    console.log('Phantom initialized event received');
    checkExistingConnection();
});

// Event listeners - add after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('connectWalletBtn').addEventListener('click', connectWallet);
    document.getElementById('disconnectWallet').addEventListener('click', disconnectWallet);
    document.getElementById('copyWallet').addEventListener('click', copyWalletAddress);
    document.getElementById('copyAddress').addEventListener('click', copyTreasuryAddress);
    document.getElementById('viewExplorer').addEventListener('click', viewOnExplorer);
    document.getElementById('walletDisplay').addEventListener('click', toggleWalletDropdown);
    document.getElementById('ctaConnect').addEventListener('click', () => {
        if (walletConnected) {
            viewOnExplorer();
        } else {
            connectWallet();
        }
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        const walletMenu = document.getElementById('walletMenu');
        const dropdown = document.getElementById('walletDropdown');
        
        if (walletMenu && !walletMenu.contains(e.target)) {
            dropdown.classList.add('hidden');
        }
    });
});