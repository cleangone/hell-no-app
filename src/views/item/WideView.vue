<template>
   <Header>
      <template #left><BackButton class="ml-n1"/></template>
      <template #title>{{ itemName }}</template>
      <template #right>
         <ExpandItems :items="allItems" :item="currItem" :backgroundImage="backgroundImage"/>
      </template>
   </Header>
   <div class="slider-wrapper" ref="slideEle" :class="transition">
       <div @wheel="onWheel" class="swipe-box">
         <transition name="slide">
            <div :key="currItem?.id" class="fullscreen-image-slide">
               <WidePanel :item="currItem" :items="allItems" 
                  :origin="props.origin" :nav="props.nav" @image="onBackgroundImage"/>
            </div>
         </transition>
      </div>
   </div>
</template>

<script setup>
   import { computed, onUnmounted, ref, watch } from 'vue'
   import { createGesture } from '@ionic/vue'
   import { useViewStore }  from '@/stores/viewStore'
   import WidePanel  from './WidePanel.vue'
   import BackButton from '@/components/util/BackButton.vue'  
   import Header     from '@/components/util/Header.vue'
   import { SlideDirection } from '@/utils/constants'
   
   const viewStore   = useViewStore()
   const slideEle    = ref(null)
   const transition  = ref(SlideDirection.LEFT)
   const swipeLocked = ref(false)
   const gesture     = ref(null)
   const targetItem  = ref(null)
   const backgroundImage = ref(null)

   const props = defineProps({ item: Object, origin: String, nav: String })

   onUnmounted(() => { 
      if (gesture.value) { gesture.value.destroy() }
   })

   watch(slideEle, (ele) => {
      if (ele) {
         if (gesture.value) { gesture.value.destroy() }

         gesture.value = createGesture({
            el: ele,
            gestureName: 'horiz-swipe',
            direction: 'x',
            onEnd: (ev) => {
               if (ev.deltaX > 50) { prev() } 
               else if (ev.deltaX < -50) { next() }
            }
         })
         gesture.value.enable(true)
      }
   }, { immediate: true })

   const currItem  = computed(() => targetItem.value ?? props.item)
   const currIndex = computed(() => allItemIds.value ? allItemIds.value.indexOf(currItem.value?.id) : -1)
   const itemName  = computed(() => currItem.value?.name)

   const viewStoreVisibleItems = computed(() => viewStore.getVisibleItems(props.origin))
   const allItems   = computed(() => viewStoreVisibleItems.value ? viewStoreVisibleItems.value.items : [])
   const allItemIds = computed(() => allItems.value.map(item => item.id))
      
   const prev = () => { 
      transition.value = SlideDirection.RIGHT
      const targetIndex = currIndex.value ? currIndex.value - 1 : allItems.value.length - 1 
      targetItem.value = allItems.value[targetIndex]
   }

   const next = () => { 
      transition.value = SlideDirection.LEFT 
      const targetIndex = currIndex.value == allItems.value.length - 1 ? 0 : currIndex.value + 1 
      targetItem.value = allItems.value[targetIndex]
   }

   const onWheel = (event) => {
      event.preventDefault()
      event.stopPropagation()

      if (swipeLocked.value)  { return }
      else {
         swipeLocked.value = true
         setTimeout(() => {
            swipeLocked.value = false
         }, 1500)
      }

      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
         if (event.deltaX > 0) { prev() } 
         else { next() }
      }
   }

   const onBackgroundImage = async (image) => { backgroundImage.value = image }
</script>

<style>
</style>
