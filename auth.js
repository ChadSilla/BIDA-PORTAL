/**
 * CSWDO Digital Portal - Authentication JavaScript
 * Handles form validation, role selection, and ID number verification
 * Optimized for senior citizens and PWDs
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all functionality
    initRoleSelection();
    initPasswordToggles();
    initRegistrationForm();
    initLoginForm();
    loadAccessibilitySettings();
});

/**
 * Role Selection - Shows/hides ID field based on role
 */
function initRoleSelection() {
    const roleInputs = document.querySelectorAll('input[name="userRole"]');
    const idFieldContainer = document.getElementById('idFieldContainer');
    const idLabel = document.getElementById('idLabel');
    const idHelperText = document.getElementById('idHelperText');
    const idInput = document.getElementById('idNumber');
    const roleCards = document.querySelectorAll('.role-card');

    if (!roleInputs.length || !idFieldContainer) return;

    roleInputs.forEach(input => {
        input.addEventListener('change', function() {
            // Update card visual selection
            roleCards.forEach(card => card.classList.remove('selected'));
            document.querySelector(`label[for="${this.id}"]`).classList.add('selected');

            if (this.value === 'senior') {
                // Show Senior Citizen ID field
                idFieldContainer.style.display = 'block';
                idLabel.textContent = 'Senior Citizen ID Number';
                idHelperText.textContent = 'Enter the 10-digit number found on the front of your Senior Citizen ID card';
                idInput.setAttribute('placeholder', 'e.g., 1234-567890');
                idInput.setAttribute('aria-label', 'Senior Citizen ID Number');
            } else if (this.value === 'pwd') {
                // Show PWD ID field
                idFieldContainer.style.display = 'block';
                idLabel.textContent = 'PWD ID Number';
                idHelperText.textContent = 'Enter the 10-digit number found on your PWD ID card';
                idInput.setAttribute('placeholder', 'e.g., PWD-123456');
                idInput.setAttribute('aria-label', 'PWD ID Number');
            }

            // Clear previous validation
            idInput.classList.remove('is-invalid', 'is-valid');
        });
    });
}

/**
 * Password Visibility Toggle
 */
function initPasswordToggles() {
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');

    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            togglePasswordVisibility('password', this);
        });
    }

    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            togglePasswordVisibility('confirmPassword', this);
        });
    }

    if (toggleLoginPassword) {
        toggleLoginPassword.addEventListener('click', function() {
            togglePasswordVisibility('loginPassword', this);
        });
    }
}

function togglePasswordVisibility(inputId, button) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = '<i class="fas fa-eye-slash" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Hide password');
        button.setAttribute('aria-pressed', 'true');
    } else {
        input.type = 'password';
        button.innerHTML = '<i class="fas fa-eye" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Show password');
        button.setAttribute('aria-pressed', 'false');
    }
}

/**
 * ID Number Validation
 * Validates based on local Philippine ID standards
 */
function validateIdNumber(idNumber, role) {
    if (!idNumber) return { valid: false, message: 'ID number is required' };

    // Different patterns for Senior Citizen and PWD
    const patterns = {
        senior: /^(\d{4})-(\d{6})$/,  // XXXX-XXXXXX (4 digits, 6 digits)
        pwd: /^(PWD|pwd|Pwd)-?(\d{6})$/i  // PWD-XXXXXX or PWDXXXXXX
    };

    const pattern = patterns[role];
    if (!pattern) return { valid: false, message: 'Please select a role first' };

    if (pattern.test(idNumber)) {
        return { valid: true, message: 'Valid ID number' };
    }

    // Provide specific error messages
    if (role === 'senior') {
        return { valid: false, message: 'Invalid format. Use: XXXX-XXXXXX (e.g., 1234-567890)' };
    } else {
        return { valid: false, message: 'Invalid format. Use: PWD-XXXXXX (e.g., PWD-123456)' };
    }
}

/**
 * Password Strength Indicator
 */
function checkPasswordStrength(password) {
    let strength = 0;
    let feedback = '';

    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;

    switch (strength) {
        case 0:
        case 1:
            return { level: 'weak', message: 'Password is weak', color: '#dc3545' };
        case 2:
            return { level: 'medium', message: 'Password is medium', color: '#ffc107' };
        case 3:
        case 4:
            return { level: 'strong', message: 'Password is strong', color: '#198754' };
    }
}

/**
 * Registration Form Validation
 */
function initRegistrationForm() {
    const form = document.getElementById('registrationForm');
    if (!form) return;

    // Real-time ID validation
    const idInput = document.getElementById('idNumber');
    if (idInput) {
        idInput.addEventListener('blur', function() {
            const role = document.querySelector('input[name="userRole"]:checked');
            if (!role) return;

            const result = validateIdNumber(this.value, role.value);
            if (this.value) {
                if (result.valid) {
                    this.classList.remove('is-invalid');
                    this.classList.add('is-valid');
                } else {
                    this.classList.remove('is-valid');
                    this.classList.add('is-invalid');
                    document.getElementById('idError').textContent = result.message;
                }
            }
        });
    }

    // Password strength indicator
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const strength = checkPasswordStrength(this.value);
            // Could add visual strength indicator here
        });
    }

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Validate role selection
        const roleSelected = document.querySelector('input[name="userRole"]:checked');
        if (!roleSelected) {
            document.getElementById('roleError').style.display = 'block';
            isValid = false;
        } else {
            document.getElementById('roleError').style.display = 'none';
        }

        // Validate ID if role selected
        if (roleSelected && idInput && idInput.value) {
            const result = validateIdNumber(idInput.value, roleSelected.value);
            if (!result.valid) {
                idInput.classList.add('is-invalid');
                document.getElementById('idError').textContent = result.message;
                isValid = false;
            }
        }

        // Validate required fields
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                field.classList.add('is-invalid');
                isValid = false;
            } else {
                // Skip validation for checkbox (handled separately)
                if (field.type !== 'checkbox') {
                    field.classList.remove('is-invalid');
                }
            }
        });

        // Validate password match
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        if (password && confirmPassword && password.value !== confirmPassword.value) {
            confirmPassword.classList.add('is-invalid');
            document.querySelector('#confirmPassword + .invalid-feedback').textContent = 'Passwords do not match';
            isValid = false;
        }

        // Validate terms checkbox
        const terms = document.getElementById('terms');
        if (terms && !terms.checked) {
            isValid = false;
            alert('Please agree to the Terms and Conditions');
        }

        if (isValid) {
            // Simulate form submission - in production, send to server
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;

            // Save user role to localStorage for settings persistence
            const userData = {
                role: roleSelected.value,
                idNumber: idInput ? idInput.value : null,
                email: document.getElementById('email').value,
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value
            };
            localStorage.setItem('userRegistration', JSON.stringify(userData));

            // Show success and redirect
            setTimeout(() => {
                alert('Registration successful! Redirecting to login...');
                window.location.href = 'login.html';
            }, 1000);
        } else {
            // Shake animation for error
            form.classList.add('form-shake');
            setTimeout(() => form.classList.remove('form-shake'), 500);
            
            // Focus first error field
            const firstError = form.querySelector('.is-invalid');
            if (firstError) firstError.focus();
        }
    });
}

/**
 * Login Form Validation
 */
function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    // Check for stored credentials (Remember Me)
    const storedCredentials = localStorage.getItem('rememberMe');
    if (storedCredentials) {
        const creds = JSON.parse(storedCredentials);
        document.getElementById('loginId').value = creds.loginId || '';
        document.getElementById('rememberMe').checked = true;
    }

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        
        // Validate required fields
        const loginId = document.getElementById('loginId');
        const loginPassword = document.getElementById('loginPassword');

        if (!loginId.value.trim()) {
            loginId.classList.add('is-invalid');
            isValid = false;
        } else {
            loginId.classList.remove('is-invalid');
        }

        if (!loginPassword.value) {
            loginPassword.classList.add('is-invalid');
            isValid = false;
        } else {
            loginPassword.classList.remove('is-invalid');
        }

        if (isValid) {
            // Handle Remember Me
            const rememberMe = document.getElementById('rememberMe');
            if (rememberMe.checked) {
                localStorage.setItem('rememberMe', JSON.stringify({
                    loginId: loginId.value
                }));
            } else {
                localStorage.removeItem('rememberMe');
            }

            // Simulate login - in production, validate with server
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.classList.add('btn-loading');
            submitBtn.disabled = true;

            // Mock login success
            setTimeout(() => {
                // Store user session
                localStorage.setItem('isLoggedIn', 'true');
                localStorage.setItem('userRole', 'senior'); // Would come from server
                
                alert('Login successful! Redirecting to dashboard...');
                window.location.href = 'index.html';
            }, 1000);
        } else {
            // Shake animation for error
            form.classList.add('form-shake');
            setTimeout(() => form.classList.remove('form-shake'), 500);
            
            // Focus first error field
            const firstError = form.querySelector('.is-invalid');
            if (firstError) firstError.focus();
        }
    });
}

/**
 * Load Accessibility Settings from localStorage
 */
function loadAccessibilitySettings() {
    // Font Scale
    const fontScale = localStorage.getItem('fontScale');
    if (fontScale) {
        document.documentElement.style.setProperty('--font-scale', fontScale / 100);
    }

    // Line Height
    const lineHeight = localStorage.getItem('lineHeight');
    if (lineHeight) {
        document.documentElement.style.setProperty('--line-height', lineHeight);
    }

    // Letter Spacing
    const letterSpacing = localStorage.getItem('letterSpacing');
    if (letterSpacing) {
        document.documentElement.style.setProperty('--letter-spacing', letterSpacing + 'px');
    }

    // Contrast Mode
    const contrastMode = localStorage.getItem('contrastMode');
    if (contrastMode === 'high') {
        document.body.classList.add('contrast-high');
    } else if (contrastMode === 'grayscale') {
        document.body.classList.add('contrast-grayscale');
    }

    // Focus Indicator
    if (localStorage.getItem('focusIndicator') === 'true') {
        document.body.classList.add('focus-indicator');
    }

    // Click Assistance
    if (localStorage.getItem('clickAssistance') === 'true') {
        document.body.classList.add('click-assistance');
    }
}

// Make functions available globally
window.validateIdNumber = validateIdNumber;
window.checkPasswordStrength = checkPasswordStrength;
