import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  updateProfile,
  User 
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { UserRole, UserProfile } from '../types';

// User provided Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyCjtX-et_PJB3z-6rgmuvRym-JLCCubVlo",
  authDomain: "ai-assistant-aff36.firebaseapp.com",
  projectId: "ai-assistant-aff36",
  storageBucket: "ai-assistant-aff36.firebasestorage.app",
  messagingSenderId: "488343691236",
  appId: "1:488343691236:web:e9a6e901ed729e288a31f1",
  measurementId: "G-K8GVC91M6Q"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);
const googleProvider = new GoogleAuthProvider();

let currentUser: UserProfile | null = null;
const listeners: ((user: UserProfile | null) => void)[] = [];

// Helper to map Firebase User to App UserProfile
const mapUser = async (fbUser: User | null): Promise<UserProfile | null> => {
  if (!fbUser) return null;
  
  let additionalData: any = {};
  
  try {
    const userDocRef = doc(db, 'users', fbUser.uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      additionalData = userDoc.data();
    }
  } catch (error) {
    console.warn("Could not fetch user profile from Firestore:", error);
  }

  // Priority: 1. Firestore Role, 2. Email contains 'admin'
  let role = UserRole.STUDENT;
  
  if (additionalData.role) {
    // Trust the database if it has a role
    role = additionalData.role as UserRole;
  } else if (fbUser.email?.toLowerCase().includes('admin')) {
    // Fallback logic for accounts without db entry or forced admin via email pattern
    role = UserRole.ADMIN;
  }
  
  return {
    uid: fbUser.uid,
    email: fbUser.email,
    displayName: fbUser.displayName || additionalData.displayName,
    studentId: additionalData.studentId,
    department: additionalData.department,
    role: role
  };
};

// Monitor Auth State
firebaseOnAuthStateChanged(auth, async (user) => {
  currentUser = await mapUser(user);
  notifyListeners();
});

function notifyListeners() {
  listeners.forEach(l => l(currentUser));
}

export const authService = {
  // Google Login
  loginWithGoogle: async (): Promise<UserProfile> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      
      const userDocRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        // Determine role based on email for new Google users
        const initialRole = result.user.email?.toLowerCase().includes('admin') ? 'ADMIN' : 'STUDENT';
        
        await setDoc(userDocRef, {
          email: result.user.email,
          displayName: result.user.displayName,
          createdAt: new Date().toISOString(),
          role: initialRole
        });
      }

      const profile = await mapUser(result.user);
      return profile!;
    } catch (error: any) {
      if (error.code === 'auth/unauthorized-domain') {
        // Suppress scary error for known preview environment limitation
        console.warn("Google Login restricted by domain (known issue in previews). UI will handle fallback.");
      } else {
        console.error("Google Login failed", error);
      }
      throw error;
    }
  },

  // Email/Password Login
  loginWithEmail: async (email: string, pass: string): Promise<UserProfile> => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      const profile = await mapUser(result.user);
      return profile!;
    } catch (error) {
      console.error("Email Login failed", error);
      throw error;
    }
  },

  // Email/Password Registration with Details
  registerWithEmail: async (
    email: string, 
    pass: string, 
    fullName: string, 
    studentId: string, 
    department: string,
    role: UserRole // Added Role Parameter
  ): Promise<UserProfile> => {
    try {
      // 1. Create Auth User
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      
      // 2. Update Auth Profile
      if (result.user) {
        await updateProfile(result.user, {
          displayName: fullName
        });
      }

      // 3. Store detailed profile in Firestore with selected Role
      await setDoc(doc(db, 'users', result.user.uid), {
        email,
        displayName: fullName,
        studentId,
        department,
        role: role,
        createdAt: new Date().toISOString()
      });

      const profile = await mapUser(result.user);
      return profile!;
    } catch (error) {
      console.error("Registration failed", error);
      throw error;
    }
  },

  sendPasswordReset: async (email: string): Promise<void> => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error("Password Reset failed", error);
      throw error;
    }
  },

  // NEW: Demo Login to bypass Auth issues
  loginAsDemoUser: async (role: UserRole = UserRole.STUDENT): Promise<UserProfile> => {
    const demoUser: UserProfile = {
        uid: 'demo-user-' + Date.now(),
        email: 'guest@university.edu',
        displayName: role === UserRole.ADMIN ? 'Professor Guest (Demo)' : 'Student Guest (Demo)',
        studentId: 'GUEST-101',
        department: 'Computer Science',
        role: role
    };
    currentUser = demoUser;
    notifyListeners();
    return demoUser;
  },

  logout: async (): Promise<void> => {
    await signOut(auth);
    currentUser = null;
    notifyListeners();
  },

  getCurrentUser: () => currentUser,

  isDemoUser: (): boolean => {
    return currentUser?.uid.startsWith('demo-user-') || false;
  },

  onAuthStateChanged: (callback: (user: UserProfile | null) => void) => {
    listeners.push(callback);
    return () => {
      const index = listeners.indexOf(callback);
      if (index > -1) listeners.splice(index, 1);
    };
  },
  
  getIdToken: async (): Promise<string> => {
    if (auth.currentUser) {
      return await auth.currentUser.getIdToken();
    }
    return "demo-token-bypass";
  }
};