export { db } from './config'
export {
  collection, doc, addDoc, setDoc, updateDoc, deleteDoc,
  getDoc, getDocs, query, where, orderBy, limit,
  onSnapshot, serverTimestamp, increment, writeBatch,
  arrayUnion, arrayRemove, Timestamp
} from 'firebase/firestore'
