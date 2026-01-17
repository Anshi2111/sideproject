// Temporarily disable Firebase for deployment
const isFirebaseConfigured = false; // Set to true when Firebase is configured

// Mock Firebase functions for build
const mockAuth = {};
const mockRecaptchaVerifier = class {};
const mockSignInWithPhoneNumber = () => Promise.resolve();
const mockSignInWithEmailAndPassword = () => Promise.resolve();
const mockCreateUserWithEmailAndPassword = () => Promise.resolve();

// Export mock functions when Firebase is not configured
export const auth = mockAuth;
export const RecaptchaVerifier = mockRecaptchaVerifier;
export const signInWithPhoneNumber = mockSignInWithPhoneNumber;
export const signInWithEmailAndPassword = mockSignInWithEmailAndPassword;
export const createUserWithEmailAndPassword = mockCreateUserWithEmailAndPassword;
export { isFirebaseConfigured };

export default {};