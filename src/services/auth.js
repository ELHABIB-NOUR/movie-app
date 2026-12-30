import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

import { auth, db } from "../firebase/firebase";

// Signup
export async function signup(email, password, username) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;

  await updateProfile(user, { displayName: username });

  await setDoc(doc(db, "users", user.uid), {
    username,
    email,
  });

  return userCredential;
}

// Login
export function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
}

// Logout
export function logout() {
    return signOut(auth);
}