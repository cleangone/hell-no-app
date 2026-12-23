<template>
   <div>
      <EditAccountImages v-if="showImages" @done="showImages=false"/>
      <div v-else>
         <div class="text-left"> 
            <TextButtonTight @click="showImages=true"       text="Edit Images" class="mr-3"/>
            <TextButtonTight @click="showEditEmail=true"    text="Edit Email"  class="mr-3"/>
            <TextButtonTight @click="showEditPassword=true" text="Edit Password"/>
         </div>
         <div class="text-left mt-1">{{ user.email }}</div>
         <v-form v-model="dataValid" class="mt-2" style="max-width:800px">
            <v-row>
               <v-col>
                  <HorizontalDiv>
                     <AvatarImage :image="userMgr.myAvatar" @click="showImages=true" :size="50" class="hand mt-1 mr-2" />
                     <v-text-field v-model="firstName" label="First Name" :rules="requiredRule"/>
                  </HorizontalDiv>
               </v-col>
               <v-col>
                  <v-text-field v-model="lastName" label="Last Name"/>         
               </v-col>
            </v-row>
            <v-row class="mt-n5">
               <v-col><v-text-field v-model="username" label="Username" :rules="usernameRule"/></v-col>
               <v-col><v-text-field v-model="displayName" label="Display Name"/></v-col>
            </v-row>
            <v-row class="mt-n5">
               <v-col><v-text-field v-model="phone" label="Phone"/></v-col>
               <v-col><v-text-field v-model="hostname" label="Hostname"/></v-col>
            </v-row>
            <v-row class="mt-n7">
               <v-checkbox v-model="soloMode" label="Solo Mode - only view/manage my collection" class="tight-checkbox ms-1"/>
            </v-row>
            <v-row class="mt-5">
               <v-col>
                  <div style="font-size: medium; font-weight: bold" class="text-left">Notifications</div>
                  <v-layout class="mx-3 mt-4 tight-checkbox">
                     <v-sheet class="d-flex align-center">
                        <v-checkbox v-model="notifyViaEmail" label="By Email" class="shrink mr-2"></v-checkbox>
                        <v-radio-group v-if="viewMgr.isDeskTop && notifyViaEmail" v-model="settings.notifyViaEmail" inline>
                           <v-radio label="Immediate/Individual" :value="NotificationOptions.IMMEDIATE"/>
                           <v-radio label="Daily/Batched"        :value="NotificationOptions.DAILY"/>
                        </v-radio-group>
                     </v-sheet>
                  </v-layout>
                  <v-radio-group v-if="viewMgr.isMobile && notifyViaEmail" v-model="settings.notifyViaEmail" inline class="ml-8 mt-n3">
                     <v-radio label="Immediate/Individual" :value="NotificationOptions.IMMEDIATE"/>
                     <v-radio label="Daily/Batched"        :value="NotificationOptions.DAILY"/>
                  </v-radio-group>
                  <v-checkbox v-model="notifyViaMessage" label="By Message" class="mx-3 mt-n4 tight-checkbox"/>
                  
                  <div style="font-size: medium; font-weight: bold" class="text-left mt-5">Group Notifications</div>
                  <v-checkbox v-model="groupChatSetting" label="Group Chat"  class="mt-n1 mx-3 tight-checkbox"/>
                  <v-checkbox v-model="groupItemSetting" label="Group Items" class="mx-3 tight-checkbox"/>
               </v-col>
            </v-row>
         </v-form>  
         <div class="mt-8 mb-2 text-left">
            <v-btn @click="updateUser()" :disabled="!dataValid || !dataUpdated">Update</v-btn>
            <v-btn @click="resetUser()" class="mx-2">Reset</v-btn>
         </div>
      </div>  
   </div>  

   <v-dialog v-model="showEditEmail" width="auto">
      <EditEmail :user="user" @done="showEditEmail=false"/>
   </v-dialog>
   <v-dialog v-model="showEditPassword" width="auto">
      <EditPassword :userId="user.id" @done="showEditPassword=false"/>
   </v-dialog>
</template>

<script setup>
   import { computed, ref } from 'vue'
   import { useUserStore }  from '@/stores/userStore'
   import { useUserMgr }    from '@/stores/userMgr'
   import { useViewMgr }    from '@/stores/viewMgr'
   import EditAccountImages from './EditAccountImages.vue'
   import EditEmail         from '@/components/user/EditEmail.vue'
   import EditPassword      from '@/components/user/EditPassword.vue'
   import AvatarImage       from '@/components/user/avatar/AvatarImage.vue'
   import HorizontalDiv     from '@/components/util/HorizontalDiv.vue'
   import TextButtonTight   from '@/components/util/TextButtonTight.vue'
   import { requiredRule } from '@/utils/utils'
   import { NotificationOptions, NotificationType } from '@/utils/constants'
   
   const DEFAULT_SETTINGS =  { 
      notifyViaEmail:   NotificationOptions.NEVER, 
      notifyViaMessage: NotificationOptions.NEVER 
   }
   const userStore = useUserStore()
   const userMgr   = useUserMgr()
   const viewMgr   = useViewMgr()   
   const firstName   = ref(userStore.user.firstName)
   const lastName    = ref(userStore.user.lastName)
   const username    = ref(userStore.user.username)
   const displayName = ref(userStore.user.displayName)
   const phone       = ref(userStore.user.phone)
   const hostname    = ref(userStore.user.hostname)
   const settings    = ref(userStore.user.settings ? { ...userStore.user.settings } : { ...DEFAULT_SETTINGS })
   const showImages       = ref(false)
   const showEditEmail    = ref(false)
   const showEditPassword = ref(false)
   const dataValid = ref(true)
   
   const usernameRule = computed(() => [
      ...requiredRule,
      v => { return v != user.value?.username && userStore.usernames.has(v) ? "Username already exists" : true }
   ])

   const user = computed(() => userStore.user ? userStore.user : {} )
   
   const resetUser = () => {
      firstName.value   = user.value.firstName
      lastName.value    = user.value.lastName
      username.value    = user.value.username
      displayName.value = user.value.displayName
      phone.value       = user.value.phone
      hostname.value    = user.value.hostname
      settings.value    = user.value.settings ? { ...user.value.settings } : { ...DEFAULT_SETTINGS }
   }

   const soloMode = computed({ 
      get() { return settings.value.soloMode },
      set(solo) { settings.value.soloMode = solo }
   })

   const notifyViaEmail = computed({ 
      get() { return settings.value.notifyViaEmail != NotificationOptions.NEVER },
      set(notify) { settings.value.notifyViaEmail = notify ? NotificationOptions.IMMEDIATE : NotificationOptions.NEVER }
   })

   const notifyViaMessage = computed({ 
      get() { return settings.value.notifyViaMessage != NotificationOptions.NEVER },
      set(notify) { settings.value.notifyViaMessage = notify ? NotificationOptions.IMMEDIATE : NotificationOptions.NEVER }
   })

   const groupChatSetting = computed({ 
      get() { return settings.value[NotificationType.GROUP_CHAT] ? true : false},
      set(setting) { settings.value[NotificationType.GROUP_CHAT] = setting }
   })

   const groupItemSetting = computed({ 
      get() { return settings.value[NotificationType.GROUP_ITEM] ? true : false},
      set(setting) { settings.value[NotificationType.GROUP_ITEM] = setting }
   })
   
   const dataUpdated = computed(() => 
      firstName.value   != user.value.firstName ||
      lastName.value    != user.value.lastName  ||
      username.value    != user.value.username  ||
      displayName.value != user.value.displayName ||
      phone.value       != user.value.phone     ||
      hostname.value    != user.value.hostname  ||
      settings.value.soloMode         != user.value.settings?.soloMode ||
      settings.value.notifyViaEmail   != user.value.settings?.notifyViaEmail ||
      settings.value.notifyViaMessage != user.value.settings?.notifyViaMessage ||
      settings.value[NotificationType.GROUP_CHAT] != userSetting(NotificationType.GROUP_CHAT) ||
      settings.value[NotificationType.GROUP_ITEM] != userSetting(NotificationType.GROUP_ITEM)
   )
    
   const userSetting = (fieldName) => { return user.value.settings ? user.value.settings[fieldName] : null }

   const updateUser = () => { 
      userStore.updateUser({
         id: user.value.id, 
         firstName: firstName.value,
         lastName: lastName.value ?? null,  // explicit null - firebase does not like undefined
         username: username.value, 
         displayName: displayName.value ?? null,
         phone: phone.value ?? null,
         hostname: hostname.value ?? null,
         settings: settings.value }) 
   }
</script>

<style>
</style>
