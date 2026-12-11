// --- 1. ANALISADOR DE SENHA ---
const passwordInput = document.getElementById('passwordInput');
const toggleVisibility = document.getElementById('toggleVisibility');
const strengthBar = document.getElementById('strengthBar');
const strengthText = document.getElementById('strengthText');
const crackTime = document.getElementById('crackTime');

const reqs = {
    length: document.getElementById('req-length'),
    upper: document.getElementById('req-upper'),
    lower: document.getElementById('req-lower'),
    number: document.getElementById('req-number'),
    symbol: document.getElementById('req-symbol')
};

toggleVisibility.addEventListener('click', () => {
    const type = passwordInput.type === 'password' ? 'text' : 'password';
    passwordInput.type = type;
});

passwordInput.addEventListener('input', () => {
    const val = passwordInput.value;
    
    const checks = {
        length: val.length >= 8,
        upper: /[A-Z]/.test(val),
        lower: /[a-z]/.test(val),
        number: /[0-9]/.test(val),
        symbol: /[^A-Za-z0-9]/.test(val)
    };

    let score = 0;
    for (const key in checks) {
        if (checks[key]) {
            reqs[key].classList.add('valid');
            score++;
        } else {
            reqs[key].classList.remove('valid');
        }
    }

    if (val.length === 0) {
        strengthBar.style.width = '0%';
        strengthText.textContent = 'Força: Aguardando...';
        crackTime.textContent = 'Tempo para quebra: —';
        return;
    }

    // Cálculo aproximado de entropia e tempo de força bruta
    let poolSize = 0;
    if (checks.lower) poolSize += 26;
    if (checks.upper) poolSize += 26;
    if (checks.number) poolSize += 10;
    if (checks.symbol) poolSize += 32;

    const combinations = Math.pow(poolSize, val.length);
    const guessesPerSecond = 1e10; // 10 bilhões de tentativas/seg (GPU moderna)
    const seconds = combinations / guessesPerSecond;

    crackTime.textContent = `Quebra: ${formatTime(seconds)}`;

    // Atualiza barra visual
    if (score <= 2 || val.length < 6) {
        strengthBar.style.width = '25%';
        strengthBar.style.backgroundColor = 'var(--danger)';
        strengthText.textContent = 'Força: Muito Fraca';
    } else if (score === 3) {
        strengthBar.style.width = '50%';
        strengthBar.style.backgroundColor = 'var(--warning)';
        strengthText.textContent = 'Força: Média';
    } else if (score === 4) {
        strengthBar.style.width = '75%';
        strengthBar.style.backgroundColor = 'var(--neon-blue)';
        strengthText.textContent = 'Força: Forte';
    } else {
        strengthBar.style.width = '100%';
        strengthBar.style.backgroundColor = 'var(--neon-green)';
        strengthText.textContent = 'Força: Impenetrável';
    }
});

function formatTime(sec) {
    if (sec < 1) return 'Instantâneo';
    if (sec < 60) return `${Math.round(sec)} segundos`;
    if (sec < 3600) return `${Math.round(sec / 60)} minutos`;
    if (sec < 86400) return `${Math.round(sec / 3600)} horas`;
    if (sec < 31536000) return `${Math.round(sec / 86400)} dias`;
    const years = sec / 31536000;
    if (years > 1e6) return 'Milhões de anos';
    return `${Math.round(years)} anos`;
}

// --- 2. GERADOR DE SENHA ---
const lengthSlider = document.getElementById('lengthSlider');
const lengthVal = document.getElementById('lengthVal');
const generateBtn = document.getElementById('generateBtn');
const generatedPassword = document.getElementById('generatedPassword');
const copyPassBtn = document.getElementById('copyPassBtn');

lengthSlider.addEventListener('input', () => {
    lengthVal.textContent = lengthSlider.value;
});

generateBtn.addEventListener('click', () => {
    const len = +lengthSlider.value;
    const hasUpper = document.getElementById('incUpper').checked;
    const hasNumbers = document.getElementById('incNumbers').checked;
    const hasSymbols = document.getElementById('incSymbols').checked;

    const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
    const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numberChars = '0123456789';
    const symbolChars = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

    let charPool = lowerChars;
    if (hasUpper) charPool += upperChars;
    if (hasNumbers) charPool += numberChars;
    if (hasSymbols) charPool += symbolChars;

    // Usa crypto.getRandomValues para aleatoriedade criptograficamente segura
    const randomValues = new Uint32Array(len);
    window.crypto.getRandomValues(randomValues);

    let password = '';
    for (let i = 0; i < len; i++) {
        password += charPool[randomValues[i] % charPool.length];
    }

    generatedPassword.value = password;
});

copyPassBtn.addEventListener('click', () => {
    if (!generatedPassword.value) return;
    navigator.clipboard.writeText(generatedPassword.value);
    copyPassBtn.textContent = 'Copiado!';
    setTimeout(() => copyPassBtn.textContent = 'Copiar', 1500);
});

// --- 3. GERADOR DE HASH SHA-256 (Web Crypto API) ---
const hashInput = document.getElementById('hashInput');
const hashOutput = document.getElementById('hashOutput');
const copyHashBtn = document.getElementById('copyHashBtn');

hashInput.addEventListener('input', async () => {
    const text = hashInput.value;
    if (!text) {
        hashOutput.textContent = 'O hash aparecerá aqui...';
        return;
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

    hashOutput.textContent = hashHex;
});

copyHashBtn.addEventListener('click', () => {
    const text = hashOutput.textContent;
    if (text === 'O hash aparecerá aqui...') return;
    navigator.clipboard.writeText(text);
    copyHashBtn.textContent = 'Copiado!';
    setTimeout(() => copyHashBtn.textContent = 'Copiar', 1500);
});