import { auth } from "@/lib/firebase/config";
import { dbService } from "./db.service";
import { User } from "@/types";
import { COLLECTIONS } from "@/lib/firebase/models";
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";

const ADMIN_EMAILS = [
  "jiranimwema202420@gmail.com",
  "admin@luxebus.com",
];

export const authService = {
  async signInWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const fbUser = result.user;
      const email = fbUser.email || "";
      const isPrivileged = ADMIN_EMAILS.includes(email);
      
      // Check if user exists in Firestore
      let userDoc = await dbService.getOne<User>(COLLECTIONS.USERS, fbUser.uid);
      
      if (!userDoc) {
        // Create new user profile
        const newUser: Omit<User, "id"> = {
          email,
          displayName: fbUser.displayName || email.split("@")[0],
          role: isPrivileged ? "admin" : "customer",
          createdAt: Date.now(),
          phoneNumber: fbUser.phoneNumber || undefined,
        };
        
        await dbService.set(COLLECTIONS.USERS, fbUser.uid, newUser);
        userDoc = { id: fbUser.uid, ...newUser };
      } else {
        // Update profile info if changed, and ensure role is synced if they are on the admin list
        const updates: any = {};
        if (fbUser.displayName) updates.displayName = fbUser.displayName;
        if (fbUser.phoneNumber) updates.phoneNumber = fbUser.phoneNumber;
        
        // Auto-upgrade to admin if they are on the list but don't have the role yet
        if (isPrivileged && userDoc.role !== "admin") {
          updates.role = "admin";
        }
        
        if (Object.keys(updates).length > 0) {
          await dbService.update(COLLECTIONS.USERS, fbUser.uid, updates);
          userDoc = { ...userDoc, ...updates };
        }
      }
      
      return userDoc;
    } catch (error: any) {
      if (error.code === "auth/popup-blocked") {
        console.error("Firebase popup was blocked by the browser. Please allow popups for this site.");
        alert("Sign-in popup was blocked. Please allow popups for this site or try again.");
      } else {
        console.error("Error signing in with Google:", error);
      }
      throw error;
    }
  },

  async signOut() {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out", error);
      throw error;
    }
  },

  onAuthStateChanged(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const email = fbUser.email || "";
        const isPrivileged = ADMIN_EMAILS.includes(email);
        
        let userDoc = await dbService.getOne<User>(COLLECTIONS.USERS, fbUser.uid);
        
        if (userDoc) {
          // Proactive upgrade if they are on the list but role is wrong in DB
          if (isPrivileged && userDoc.role !== "admin") {
            await dbService.update(COLLECTIONS.USERS, fbUser.uid, { role: "admin" });
            userDoc.role = "admin";
          }
          callback(userDoc);
        } else {
          // Fallback if they somehow auth but aren't in Firestore yet
          callback({
            id: fbUser.uid,
            email,
            displayName: fbUser.displayName || "",
            role: isPrivileged ? "admin" : "customer",
            createdAt: Date.now()
          });
        }
      } else {
        callback(null);
      }
    });
  },

  async updateProfile(displayName: string, phoneNumber?: string) {
    const user = auth.currentUser;
    if (!user) throw new Error("No user logged in");

    const updates: any = { displayName };
    if (phoneNumber) updates.phoneNumber = phoneNumber;

    await dbService.update(COLLECTIONS.USERS, user.uid, updates);
    return updates;
  }
};
