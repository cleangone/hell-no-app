<template>
<ion-page>
<ion-content>
   <Header>
      <template #left><BackButton/></template>
      <template #title>{{ userName }}</template>
      <template #right>
         <v-menu>
            <template v-slot:activator="{ props }">
               <v-btn v-bind="props" icon="mdi-menu" size="medium" variant="text" class="icon-btn"/>
            </template>
            <v-list>
               <v-list-item @click="logout">
                  <v-list-item-title>Logout</v-list-item-title>
               </v-list-item>
            </v-list>
         </v-menu>
      </template>
   </Header>

   <v-card flat class="mt-2 mx-0">
      <v-tabs v-model="tab" bg-color="primary">
         <v-tab v-if="!viewMgr.isXs" :value="tabs.items">Items</v-tab>
         <v-tab v-if="!viewMgr.isXs" :value="tabs.galleries">Galleries</v-tab>
         <v-tab :value="tabs.account">Account</v-tab>
      </v-tabs>
      <v-card-text>
         <v-window v-model="tab">
            <v-window-item :value="tabs.items">     <AccountItems/>     </v-window-item>
            <v-window-item :value="tabs.galleries"> <AccountGalleries/> </v-window-item>
            <v-window-item :value="tabs.groups">    <AccountGroups/>    </v-window-item>
            <v-window-item :value="tabs.account">   <Account/>          </v-window-item>
         </v-window>
      </v-card-text>
  </v-card>
</ion-content>  
</ion-page>
</template>

<script setup>
   import { computed, onMounted, ref, watch } from 'vue'
   import { useUserStore } from '@/stores/userStore'
   import { useViewMgr }   from '@/stores/viewMgr'
   import Account          from '@/components/account/Account.vue'
   import AccountGalleries from '@/components/account/AccountGalleries.vue'
   import AccountGroups    from '@/components/account/AccountGroups.vue'
   import AccountItems     from '@/components/account/AccountItems.vue'
   import BackButton       from '@/components/util/BackButton.vue'  
   import Header           from '@/components/util/Header.vue'
   
   const userStore = useUserStore()
   const viewMgr   = useViewMgr()
   const tabs = { items: "items", galleries: "galleries", groups: "groups", account: "account" }
   const tab  = ref(tabs.account)
   
   onMounted(() => {
      if (!viewMgr.isXs) { tab.value = tabs.items } 
   })

   watch(() => viewMgr.isXs, (isXs) => { tab.value = isXs ? tabs.account : tabs.items })

   const user     = computed(() => userStore.getUser(props.id))
   const userName = computed(() => user.value ? user.value.username : "")
   
   const logout = () => { viewMgr.logout() }
</script>

<style>
.account-edit-dialog {
   min-width: 300px;  
}
</style>
