console.log("Cafe Finder App is initialized");
console.log("Firebase Auth:", auth);
console.log("Firebase Firestore:", db);

// Wait for DOM to load before accessing elements
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const userInfo = document.getElementById('user-info');
    const authMessage = document.getElementById('auth-message');
    const userName = document.getElementById('user-name');
    
    // Show Signup Form
    function showSignup() {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
        clearMessage();
    }

    // Show Login Form
    function showLogin() {
        signupForm.style.display = 'none';
        loginForm.style.display = 'block';
        clearMessage();
    }

    // Show User Info (when logged in)
    function showUserInfo(user) {
        loginForm.style.display = 'none';
        signupForm.style.display = 'none';
        userInfo.style.display = 'block';
        
        // Display user's display name or email
        const displayName = user.displayName || user.email.split('@')[0];
        userName.textContent = displayName;
    }

    // Show Login Form (when logged out)
    function showLoginForm() {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
        userInfo.style.display = 'none';
    }

    // Clear message
    function clearMessage() {
        authMessage.style.display = 'none';
        authMessage.className = 'message';
    }

    // Show message
    function showMessage(text, type) {
        authMessage.textContent = text;
        authMessage.className = `message ${type}`;
        authMessage.style.display = 'block';
        
        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(clearMessage, 3000);
        }
    }

    // Sign Up Function
    async function signup() {
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        // Basic validation
        if (!name || !email || !password) {
            showMessage('Please fill in all fields', 'error');
            return;
        }

        if (password.length < 6) {
            showMessage('Password must be at least 6 characters', 'error');
            return;
        }

        try {
            showMessage('Creating account...', 'success');
            
            // Create user with email/password
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;
            
            // Update user profile with name
            await user.updateProfile({
                displayName: name
            });
            
            showMessage('Account created successfully! Welcome!', 'success');
            
            // Clear form
            document.getElementById('signup-name').value = '';
            document.getElementById('signup-email').value = '';
            document.getElementById('signup-password').value = '';
            
        } catch (error) {
            console.error("Signup error:", error);
            
            if (error.code === 'auth/email-already-in-use') {
                showMessage('Email already registered. Please login.', 'error');
            } else if (error.code === 'auth/invalid-email') {
                showMessage('Invalid email address', 'error');
            } else {
                showMessage('Error: ' + error.message, 'error');
            }
        }
    }

    // Login Function
    async function login() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            showMessage('Please enter email and password', 'error');
            return;
        }

        try {
            showMessage('Logging in...', 'success');
            
            await auth.signInWithEmailAndPassword(email, password);
            
            showMessage('Login successful!', 'success');
            
            // Clear form
            document.getElementById('login-email').value = '';
            document.getElementById('login-password').value = '';
            
        } catch (error) {
            console.error("Login error:", error);
            
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
                showMessage('Invalid email or password', 'error');
            } else if (error.code === 'auth/too-many-requests') {
                showMessage('Too many failed attempts. Try again later.', 'error');
            } else {
                showMessage('Error: ' + error.message, 'error');
            }
        }
    }

    // Logout Function
    async function logout() {
        try {
            await auth.signOut();
            showMessage('Logged out successfully', 'success');
        } catch (error) {
            console.error("Logout error:", error);
            showMessage('Error logging out', 'error');
        }
    }

    // cafe functions or firestore functionality
    const cafeList = document.getElementById('cafe-list');
    const addCafeSection = document.getElementById('add-cafe-section');

    // Real-time cafe listener
    let cafesListener = null;
    // Load cafes from Firestore with real-time updates
    function loadCafes(searchTerm = '') {
        cafeList.innerHTML = '<p class="loading">Loading cafes...</p>';
        
        // Remove previous listener if exists
        if (cafesListener) {
            cafesListener();
        }
        
        // Create query based on search
        let query = db.collection('cafes');
        
        // Set up real-time listener
        cafesListener = query.onSnapshot((querySnapshot) => {
            cafeList.innerHTML = '';
            
            if (querySnapshot.empty) {
                cafeList.innerHTML = '<p class="no-cafes">No cafes found. Be the first to add one!</p>';
                return;
            }
            
            let hasResults = false;
            
            querySnapshot.forEach((doc) => {
                const cafe = {
                    id: doc.id,
                    ...doc.data()
                };
                
                // Apply search filter
                if (searchTerm) {
                    const searchLower = searchTerm.toLowerCase();
                    const nameMatch = cafe.name.toLowerCase().includes(searchLower);
                    const locationMatch = cafe.location.toLowerCase().includes(searchLower);
                    
                    if (!nameMatch && !locationMatch) {
                        return;
                    }
                }
                displayCafe(cafe);
                hasResults = true;
            });
            
            if (!hasResults && searchTerm) {
                cafeList.innerHTML = '<p class="no-cafes">No cafes match your search.</p>';
            }
        }, (error) => {
            console.error("Error loading cafes:", error);
            cafeList.innerHTML = '<p class="error">Error loading cafes. Please refresh.</p>';
        });
    }

    // Display a single cafe
    function displayCafe(cafe) {
        const cafeCard = document.createElement('div');
        cafeCard.className = 'cafe-card';
        cafeCard.id = `cafe-${cafe.id}`;
        
        // Default image if none provided
        const imageUrl = cafe.image || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400';
        
        // Check if current user added this cafe
        const currentUser = auth.currentUser;
        const showDelete = currentUser && cafe.addedBy === currentUser.uid;
        
        cafeCard.innerHTML = `
            <img src="${imageUrl}" alt="${cafe.name}" class="cafe-image">
            <div class="cafe-content">
                <h3 class="cafe-name">${cafe.name}</h3>
                <p class="cafe-location">${cafe.location}</p>
                <p class="cafe-rating">${cafe.rating}/5</p>
                ${showDelete ? `<button onclick="deleteCafe('${cafe.id}')" class="btn-delete">Delete</button>` : ''}
            </div>
        `;
        cafeList.appendChild(cafeCard);
    }

    // Setup search functionality
    function setupSearch() {
        const searchInput = document.getElementById('search-input');
        
        let searchTimeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                loadCafes(e.target.value);
            }, 300);
        });
    }

    // Add new cafe
    async function addCafe() {
        const name = document.getElementById('cafe-name').value;
        const location = document.getElementById('cafe-location').value;
        const rating = parseFloat(document.getElementById('cafe-rating').value);
        const image = document.getElementById('cafe-image').value;
        
        // Validation
        if (!name || !location || !rating) {
            showMessage('Please fill in name, location, and rating', 'error');
            return;
        }
        
        if (rating < 1 || rating > 5) {
            showMessage('Rating must be between 1 and 5', 'error');
            return;
        }
        
        try {
            // Add to Firestore
            await db.collection('cafes').add({
                name: name,
                location: location,
                rating: rating,
                image: image,
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                addedBy: auth.currentUser ? auth.currentUser.uid : null
            });
            
            showMessage('Cafe added successfully!', 'success');
            
            // Clear form
            document.getElementById('cafe-name').value = '';
            document.getElementById('cafe-location').value = '';
            document.getElementById('cafe-rating').value = '';
            document.getElementById('cafe-image').value = '';
            
            // Reload cafes
            loadCafes();
            
        } catch (error) {
            console.error("Error adding cafe:", error);
            showMessage('Error adding cafe: ' + error.message, 'error');
        }
    }
    
    // Delete cafe function
    async function deleteCafe(cafeId) {
        if (!confirm('Are you sure you want to delete this cafe?')) {
            return;
        }
        
        try {
            await db.collection('cafes').doc(cafeId).delete();
            showMessage('Cafe deleted successfully!', 'success');
        } catch (error) {
            console.error("Error deleting cafe:", error);
            showMessage('Error deleting cafe: ' + error.message, 'error');
        }
    }

    // Update auth state to show/hide add cafe form
    function updateCafeUI(user) {
        console.log("updateCafeUI called with user:", user);
        console.log("addCafeSection element:", document.getElementById('add-cafe-section'));

        if (user) {
            addCafeSection.style.display = 'block';
        } else {
            addCafeSection.style.display = 'none';
        }
    }

    // Initialize search and load cafes
    setupSearch();
    // Make functions available globally
    window.showSignup = showSignup;
    window.showLogin = showLogin;
    window.login = login;
    window.signup = signup;
    window.logout = logout;
    window.showUserInfo = showUserInfo;
    window.showLoginForm = showLoginForm;
    window.updateCafeUI = updateCafeUI;
    window.addCafe = addCafe;
    window.loadCafes = loadCafes;
    window.deleteCafe = deleteCafe;
});

// Firebase Auth State Observer
auth.onAuthStateChanged((user) => {
    if (user) {
        // User is signed in
        console.log("User logged in:", user.email);
        
        // Call showUserInfo if it exists, Update UI after DOM loads
        setTimeout(() => {
            if (typeof window.showUserInfo === 'function') {
                window.showUserInfo(user);
            }
            if (typeof window.updateCafeUI === 'function') {
                window.updateCafeUI(user);
            }
            if (typeof window.loadCafes === 'function') {
                window.loadCafes();
            }
        }, 100);
    } else {
        // User is signed out
        console.log("User logged out");
        
        // Call showLoginForm if it exists, Update UI after DOM loads
        setTimeout(() => {
            if (typeof window.showLoginForm === 'function') {
                window.showLoginForm();
            }
            if (typeof window.updateCafeUI === 'function') {
                window.updateCafeUI(null);
            }
            // Load cafes (still show cafes to non-logged in users)
            if (typeof window.loadCafes === 'function') {
                window.loadCafes();
            }
        }, 100);
    }
});