import { useState, useEffect } from 'react'
import {
  collection, doc, getDocs, getDoc, addDoc, setDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp
} from 'firebase/firestore'
import { db } from '../firebase/config'

// Generic collection hook with real-time updates
export function useCollection(collectionPath, constraints = []) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!collectionPath) return
    const ref = collection(db, collectionPath)
    const q = constraints.length > 0 ? query(ref, ...constraints) : ref
    const unsubscribe = onSnapshot(q, (snap) => {
      setData(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    }, (err) => {
      setError(err.message)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [collectionPath])

  return { data, loading, error }
}

// Generic document hook with real-time updates
export function useDocument(collectionPath, docId) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!collectionPath || !docId) return
    const ref = doc(db, collectionPath, docId)
    const unsubscribe = onSnapshot(ref, (snap) => {
      setData(snap.exists() ? { id: snap.id, ...snap.data() } : null)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [collectionPath, docId])

  return { data, loading }
}

// CRUD operations
export const firestoreOps = {
  add: async (collectionPath, data) => {
    const ref = collection(db, collectionPath)
    const docRef = await addDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() })
    return docRef.id
  },
  set: async (collectionPath, docId, data, merge = true) => {
    const ref = doc(db, collectionPath, docId)
    await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge })
  },
  update: async (collectionPath, docId, data) => {
    const ref = doc(db, collectionPath, docId)
    await updateDoc(ref, { ...data, updatedAt: serverTimestamp() })
  },
  delete: async (collectionPath, docId) => {
    const ref = doc(db, collectionPath, docId)
    await deleteDoc(ref)
  },
  get: async (collectionPath, docId) => {
    const ref = doc(db, collectionPath, docId)
    const snap = await getDoc(ref)
    return snap.exists() ? { id: snap.id, ...snap.data() } : null
  },
  getAll: async (collectionPath, constraints = []) => {
    const ref = collection(db, collectionPath)
    const q = constraints.length > 0 ? query(ref, ...constraints) : ref
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  }
}
