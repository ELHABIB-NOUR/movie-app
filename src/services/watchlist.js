import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";

import { db } from "../firebase/firebase";

export function addToWatchlist(uid, movieId) {
  return setDoc(doc(db, "watchlist", `${uid}_${movieId}`), {
    uid,
    movieId,
  });
}

export function removeFromWatchlist(uid, movieId) {
  return deleteDoc(doc(db, "watchlist", `${uid}_${movieId}`));
}

export async function isInWatchlist(uid, movieId) {
  const snapshot = await getDoc(doc(db, "watchlist", `${uid}_${movieId}`));
  return snapshot.exists();
}

export async function getUserWatchlist(uid) {
  const q = query(collection(db, "watchlist"), where("uid", "==", uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => docSnap.data());
}
