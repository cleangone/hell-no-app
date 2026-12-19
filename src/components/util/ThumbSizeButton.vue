<template>
   <IconButton ref="btnEleRef" icon="mdi-image-size-select-large" @click="onBtnClick" size="med"
      @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp"
      @pointercancel="onPointerUp" @pointerleave="onPointerUp" class="long-press-btn"/>   
   <v-menu v-model="menuOpen" :target="btnEleRef" location="bottom" :open-on-click="false" :open-on-hover="false">
      <ItemThumbConfigMenu    v-if="isItem"/>
      <GalleryThumbConfigMenu v-else-if="isGallery"/>
   </v-menu>
</template>

<script setup>
   import { computed, onBeforeUnmount, ref } from 'vue'
   import { useViewStore } from '@/stores/viewStore'
   import { useViewMgr }   from '@/stores/viewMgr'
   import IconButton       from '@/components/util/IconButton.vue'
   import ItemThumbConfigMenu    from '@/components/item/thumb/ItemThumbConfigMenu.vue'
   import GalleryThumbConfigMenu from '@/components/gallery/thumb/GalleryThumbConfigMenu.vue'
   import { ThumbSize, ThumbType } from '@/utils/constants'
   
   const props = defineProps({thumbType: { type: String, default: ThumbType.ITEM } })

   const LONG_PRESS_MS  = 500
   const MOVE_THRESHOLD = 10

   const viewStore = useViewStore()
   const viewMgr   = useViewMgr()
   const btnEleRef = ref(null)
   const menuOpen  = ref(false)
   let pressTimer  = null
   let pressStartX = 0
   let pressStartY = 0
   let longPressTriggered = false
   
   const clearPressTimer = () => {
      if (pressTimer !== null) {
         clearTimeout(pressTimer)
         pressTimer = null
      }
   }

   onBeforeUnmount(() => {
      clearPressTimer()
   })

   const onBtnClick = (e) => {
      if (longPressTriggered) {
         longPressTriggered = false
         e?.preventDefault?.()
         e?.stopPropagation?.()
         return
      }
      if (menuOpen.value) {
         menuOpen.value = false
         return
      }
      advanceThumbSize()
   }

   const isItem    = computed(() => props.thumbType == ThumbType.ITEM)
   const isGallery = computed(() => props.thumbType == ThumbType.GALLERY)
   
   const advanceThumbSize = () => { 
      const thumbSize = { ...viewStore.thumbSize }
      if (isItem.value) {
         if (viewMgr.isXs) { thumbSize.xsSize = getNextSize(thumbSize.xsSize) } 
         else { thumbSize.size = getNextSize(thumbSize.size) }
      }
      else if (isGallery.value) {
         if (viewMgr.isXs) { thumbSize.galleryXsSize = getNextSize(thumbSize.galleryXsSize) }
         else { thumbSize.gallerySize = getNextSize(thumbSize.gallerySize) }
      }
      viewStore.setThumbSize(thumbSize) 
   }

   const getNextSize = (size) => { 
      if (size == ThumbSize.IMG) { return ThumbSize.SM }
      else if (size == ThumbSize.SM) { return ThumbSize.MED }
      else if (size == ThumbSize.MED) { return ThumbSize.LG }
      else if (size == ThumbSize.LG && isItem.value && !viewMgr.isXs) { return ThumbSize.XL }
      else { return ThumbSize.IMG }
   }

   //
   // Long press
   //
   const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) { return }

      longPressTriggered = false
      pressStartX = e.clientX
      pressStartY = e.clientY
      clearPressTimer()

      pressTimer = window.setTimeout(() => {
         longPressTriggered = true
         menuOpen.value = true
      }, LONG_PRESS_MS)
   }

   const onPointerMove = (e) => {
      if (pressTimer != null && Math.hypot(e.clientX - pressStartX, e.clientY - pressStartY) > MOVE_THRESHOLD) {
         clearPressTimer()
      }
   }

   const onPointerUp = () => { clearPressTimer() }
</script>

<style scoped>
.long-press-btn {
   user-select: none;
   -webkit-user-select: none;
   -webkit-touch-callout: none;
}
</style>
