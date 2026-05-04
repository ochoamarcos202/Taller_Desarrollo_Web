// =========================================
//  CONFIGURACIÓN DE CAMPOS
// =========================================
const fields = [
    {
        id: 'nombre',
        siId: 'si-nombre',
        emId: 'em-nombre',
        validate: v => v.trim().length >= 3 && !/\d/.test(v)
    },
    {
        id: 'correo',
        siId: 'si-correo',
        emId: 'em-correo',
        validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
    },
    {
        id: 'telefono',
        siId: 'si-telefono',
        emId: 'em-telefono',
        validate: v => /^[0-9]{10,}$/.test(v.trim())
    },
    {
        id: 'password',
        siId: 'si-password',
        emId: 'em-password',
        validate: v => v.length >= 6
    }
];

// =========================================
//  PUNTOS DE PROGRESO
// =========================================
const dots = [
    document.getElementById('d1'),
    document.getElementById('d2'),
    document.getElementById('d3')
];

function updateProgress() {
    const validCount = fields.filter(f => f.validate(document.getElementById(f.id).value)).length;
    const pct = Math.round((validCount / fields.length) * 100);

    document.getElementById('progressBar').style.width = pct + '%';
    const pw = document.getElementById('progressWrap');
    if (pw) pw.setAttribute('aria-valuenow', pct);

    dots.forEach((dot, i) => {
        dot.classList.remove('active', 'done');
        const threshold = Math.ceil(fields.length * (i + 1) / dots.length);
        const prevThreshold = Math.ceil(fields.length * i / dots.length);

        if (validCount >= threshold) {
            dot.classList.add('done');
        } else if (validCount >= prevThreshold) {
            dot.classList.add('active');
        }
    });

    if (validCount === 0) dots[0].classList.add('active');
}

// =========================================
//  ESTADO VISUAL DE CADA CAMPO
// =========================================
function setFieldState(field, state) {
    const input = document.getElementById(field.id);
    const si = document.getElementById(field.siId);
    const em = document.getElementById(field.emId);

    input.classList.remove('ok', 'err');
    if (si) si.classList.remove('show');
    em.classList.remove('show');

    if (state === 'ok') {
        input.classList.add('ok');
        if (si) { si.textContent = '✓'; si.style.color = '#1D9E75'; si.classList.add('show'); }
        input.setAttribute('aria-invalid', 'false');
    }

    if (state === 'err') {
        input.classList.add('err');
        if (si) { si.textContent = '✗'; si.style.color = '#E24B4A'; si.classList.add('show'); }
        em.classList.add('show');
        input.setAttribute('aria-invalid', 'true');
    }
}

// =========================================
//  MEDIDOR DE FORTALEZA DE CONTRASEÑA
// =========================================
const strengthColors = ['#E24B4A', '#EF9F27', '#639922', '#1D9E75'];
const strengthLabels = ['Muy débil', 'Débil', 'Buena', 'Fuerte'];

function checkStrength(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return score;
}

const pwInput = document.getElementById('password');
const strengthBar = document.getElementById('strengthBar');
const strengthFill = document.getElementById('strengthFill');
const strengthLabel = document.getElementById('strengthLabel');

pwInput.addEventListener('input', () => {
    const value = pwInput.value;

    if (value.length > 0) {
        strengthBar.classList.add('show');
        strengthLabel.classList.add('show');

        const score = checkStrength(value);
        const idx = Math.min(score, 3);
        strengthFill.style.width = ((score + 1) / 5 * 100) + '%';
        strengthFill.style.background = strengthColors[idx];
        strengthLabel.textContent = strengthLabels[idx];
        strengthLabel.style.color = strengthColors[idx];
    } else {
        strengthBar.classList.remove('show');
        strengthLabel.classList.remove('show');
    }

    updateProgress();
});

// =========================================
//  VALIDACIÓN EN TIEMPO REAL
// =========================================
fields.forEach(field => {
    const input = document.getElementById(field.id);
    let touched = false;

    input.addEventListener('input', () => {
        if (touched) {
            setFieldState(field, field.validate(input.value) ? 'ok' : 'err');
        }
        updateProgress();
    });

    input.addEventListener('blur', () => {
        if (input.value !== '') {
            touched = true;
            setFieldState(field, field.validate(input.value) ? 'ok' : 'err');
        }
    });
});

// =========================================
//  MOSTRAR / OCULTAR CONTRASEÑA
// =========================================
document.getElementById('pwToggle').addEventListener('click', () => {
    const isHidden = pwInput.getAttribute('type') === 'password';
    pwInput.setAttribute('type', isHidden ? 'text' : 'password');
    const btn = document.getElementById('pwToggle');
    btn.setAttribute('aria-label', isHidden ? 'Ocultar contraseña' : 'Mostrar contraseña');
    btn.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
});

// =========================================
//  ENVÍO DEL FORMULARIO
// =========================================
document.getElementById('registroForm').addEventListener('submit', (event) => {
    event.preventDefault();
    let allValid = true;

    fields.forEach(field => {
        const value = document.getElementById(field.id).value;
        if (field.validate(value)) {
            setFieldState(field, 'ok');
        } else {
            setFieldState(field, 'err');
            allValid = false;
        }
    });

    updateProgress();

    if (allValid) {
        const btn = document.getElementById('submitBtn');
        btn.textContent = 'Creando cuenta…';
        btn.classList.add('loading');

        // Simula una petición al servidor
        setTimeout(() => {
            document.getElementById('formBody').classList.add('hide');
            setTimeout(() => {
                const ss = document.getElementById('successState');
                ss.classList.add('show');
                ss.setAttribute('aria-hidden', 'false');
                dots.forEach(dot => {
                    dot.classList.remove('active');
                    dot.classList.add('done');
                });
            }, 300);
        }, 1200);
    }
});

// Inicializar progreso
updateProgress();
