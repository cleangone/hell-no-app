import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth"
import { auth } from '@/firebase' 
import { useUserStore }    from '@/stores/userStore'
import { useItemStore }    from '@/stores/itemStore'
import { useGalleryStore } from '@/stores/galleryStore'
import { useGroupStore }   from '@/stores/groupStore'
import { useEventStore }   from '@/stores/eventStore'
import { useChatStore }    from '@/stores/chat/chatStore'
import { usePostStore }    from '@/stores/chat/postStore'
import { useReplyStore }   from '@/stores/chat/replyStore'
import { useHitStore }     from '@/stores/hitStore'
import { useWallStore }    from '@/stores/wallStore'
import { useNotificationStore } from '@/stores/notificationStore'
import { usePushMessageMgr }    from '@/stores/pushMessageMgr'
import { useViewStore }    from '@/stores/viewStore'
import { daysOld }         from '@/utils/dateUtils'
   
export const useAuthMgr = defineStore('authMgr', () => {
   const userStore    = useUserStore()
   const itemStore    = useItemStore()
   const galleryStore = useGalleryStore()
   const groupStore   = useGroupStore()
   const eventStore   = useEventStore()
   const chatStore    = useChatStore()
   const postStore    = usePostStore()
   const replyStore   = useReplyStore()
   const hitStore     = useHitStore()
   const wallStore    = useWallStore()
   const notificationStore = useNotificationStore()
   const pushMessageMgr    = usePushMessageMgr()
   const viewStore    = useViewStore()
   const authListener = ref(null)
   const existingUid  = ref(null)
   
   const init = async () => {
      console.log("init")
      await checkCurrentUser()
      // authListener.value = await FxxirebaseAuthentication
      //    .addListener('authStateChange', (event) => { handleAuthStateChange(event.user) })
      authListener.value = onAuthStateChanged(auth, (user) => { handleAuthStateChange(user); });
      startSiteListeners()
   }
   
   const cleanup = async () => {
      console.log("cleanup") 
      if (authListener.value) {
         await authListener.value.remove()
         authListener.value = null
      }
   }

   const login = async (email, password) => {
      console.log("login", email)
      const result = await signInWithEmailAndPassword(auth, email, password)
      // const result = await FxxxirebaseAuthentication.signInWithEmailAndPassword({ email, password })
      if (result.user) { return result.user }
      else { throw({ code: "user-unkown", message: "Login succeeded but no user returned" })}
   }

   const logout = async () => {
      console.log("logout")
      try {
         // stop listeneres first to avoid db read permissoin errors 
         // they will be stopped again by handleAuthStateChange, which is handled
         await stopUserListeners() 
         // await FxxxirebaseAuthentication.signOut()
         await signOut(auth) 
      } 
      catch (error) {
         console.error("Logout failed", error)
      }
   }

   // const createUser = async (email, password) => {
   //    console.log("createUser", email)
   //    const result = await FxxirebaseAuthentication.createUserWithEmailAndPassword({ email, password })
   //    if (result.user) { return result.user }
   //    else { throw({ code: "user-unkown", message: "CreateUser succeeded but no user returned" })}
   // }

   const sendPasswordEmail = async (email) => {
      console.log("sendPasswordEmail")
      await sendPasswordResetEmail(auth, email)
   }

   const checkCurrentUser = async () => {
      try {
         // const result = await FxxxirebaseAuthentication.getCurrentUser()
         // handleAuthStateChange(result.user)

         const user = auth.currentUser // user or null
         handleAuthStateChange(user)
      } 
      catch (error) {
         console.warn("auth.currentUser error", error) 
         handleAuthStateChange(null)
      }
   }

   const handleAuthStateChange = async (user) => {
      const newUid = user ? user.uid : ""
      // await new Promise(resolve => setTimeout(resolve, 10000))

      console.log("handleAuthStateChange", newUid || "no user")

      if (existingUid.value === newUid && userStore.userId === newUid) { 
         console.log("Redundant uid")
         return 
      }
      existingUid.value = newUid

      if (user) { 
         console.log("handling user")

         userStore.setUserId(user.uid) 
         await new Promise(resolve => setTimeout(resolve, 500)) // wait - allow auth context to propagate
         startUserListeners()
      } 
      else { 
         userStore.setUserId("")
         stopUserListeners()
      }

      if (userStore.userId) {
         setTimeout(() => {
            if (userStore.user) {
               pushMessageMgr.initPushMessages()
               if ((!userStore.user.dateVisited || daysOld(userStore.user.dateVisited))) {
                  userStore.updateDateVisited(userStore.userId)
               }
            }
         }, 2000)
      }
      viewStore.resetView()
   }

   const startSiteListeners = async () => {
      console.log("startSiteListeners")
      await Promise.allSettled([
         userStore.addListener().catch(err    => console.error("userStore addListener error",    err)),
         itemStore.addListener().catch(err    => console.error("itemStore addListener error",    err)),
         galleryStore.addListener().catch(err => console.error("galleryStore addListener error", err)),
         groupStore.addListener().catch(err   => console.error("groupStore addListener error",   err)),
         eventStore.addListener().catch(err   => console.error("eventStore addListener error",   err)),
         chatStore.addListener().catch(err    => console.error("chatStore addListener error",    err)),
         hitStore.addListener().catch(err     => console.error("hitStore addListener error",     err)),
         wallStore.addListener().catch(err    => console.error("wallStore addListener error",    err)),
         notificationStore.addListener().catch(err => console.error("notificationStore addListener error", err))
      ])
   }

   const startUserListeners = async () => {
      console.log("startUserListeners")
      await Promise.allSettled([
         postStore.addListener().catch(err  => console.error("postStore addListener error", err)),
         replyStore.addListener().catch(err => console.error("replyStore addListener error", err)),
      ])
   }

   const stopUserListeners = async () => {
      console.log("stopUserListeners")
      await Promise.allSettled([
         postStore.removeListener().catch(err  => console.error("postStore removeListener error", err)),
         replyStore.removeListener().catch(err => console.error("replyStore removeListener error", err)),
      ])
   }

   return { init, cleanup, login, logout, sendPasswordEmail } // createUser
})
