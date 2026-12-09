import { defineStore } from 'pinia'
import { doc, updateDoc, serverTimestamp } from "firebase/firestore"
import { db } from "@/firebase" 
import { useFirestoreListener } from './firestoreListener'
  
const Table = 'events'

export const useEventAccess = defineStore('eventAccess', () => {
   function eventDoc(id) { return doc(db, Table, id) }
   
   const { records, addListener, removeListener } = useFirestoreListener(Table)

   async function update(id, data) {
      try {
         await updateDoc(eventDoc(id), { ...data, dateModified: serverTimestamp() })
      } 
      catch (err) {
         console.error("eventAccess.update failed", err)
         throw err
      }
   }

   return { records, addListener, removeListener, update }
})
