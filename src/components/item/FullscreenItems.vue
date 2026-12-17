<template>
   <div class="fullscreen-container">
      <img v-if="backgroundImage" :src="backgroundImage.url" class="fullscreen-background-img"/>
      <div class="fullscreen-content">
         <!-- top row of controls -->
         <div v-if="multipleItems" class="text-center fullscreen-text ml-1">
            <v-row v-if="viewMgr.isWide" no-gutters class="d-flex align-center flex-nowrap mt-2 width-100">
               <v-col v-if="viewMgr.isWide" cols="2" class="d-flex justify-start flex-grow-0 flex-shrink-0"></v-col>
               <v-col v-if="viewMgr.isWide" cols="1" class="flex-grow-1 flex-shrink-0" style="min-width: 100px; max-width: 100%;">
                  <span class="mx-2">{{ currItem?.name }}</span>
                  <IconButton v-if="isPlaying" icon="mdi-pause" @click="pause()"/>
                  <IconButton v-else icon="mdi-play" @click="play()"/>
               </v-col>
               <v-col cols="2" class="d-flex justify-end align-center flex-grow-0 flex-shrink-0 flex-column">
                  <span v-if="isPlaying && countdownDisplay">{{ countdownDisplay }}</span>                  
                  <IconButton icon="mdi-close" @click="$emit(Emit.DONE)"/>
               </v-col>
            </v-row>
            <v-row v-else no-gutters class="d-flex align-center flex-nowrap mt-2 width-100">
               <v-col cols="1" class="d-flex justify-start align-center flex-grow-0 flex-shrink-0">
                  <IconButton v-if="isPlaying" icon="mdi-pause" @click="pause()" med/>
                  <IconButton v-else icon="mdi-play" @click="play()" med/>
               </v-col>
               <v-col class="d-flex justify-center align-center flex-grow-1 flex-shrink-0" style="min-width: 100px; max-width: 100%;">
                  <IconButton icon="mdi-chevron-left" @click="prev()" med compact class="mx-n1"/>
                  {{ currItem?.name }}
                  <IconButton icon="mdi-chevron-right" @click="next()" med compact class="mx-n1"/>
               </v-col>
               <v-col cols="1" class="d-flex justify-end align-center flex-grow-0 flex-shrink-0">
                  <IconButton icon="mdi-close" @click="$emit(Emit.DONE)" med/>
               </v-col>
            </v-row>
         </div>
         <div v-else class="text-center mx-4">{{ currItem?.name }}</div>  
          <!-- image -->
         <div class="fullscreen-slider">
            <div v-if="currItem" class="slider-wrapper" ref="slideEle" :class="transition" >
               <div class="swipe-box h-100 w-100">
                  <transition name="slide">
                     <div :key="currItem.id" class="fullscreen-image-slide">
                        <img :src="currItem.primaryImage.url" draggable="false"
                           :style="{
                              transform: `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`,
                              transition: isGesturing ? 'none' : 'transform 0.15s ease-out',
                              willChange: isGesturing ? 'transform' : 'auto'}"
                           @pointerdown="onPointerDown" @pointermove="onPointerMove"
                           @pointerup="onPointerUp" @pointercancel="onPointerUp"
                           class="zoomable-image"/>
                     </div>
                  </transition>
               </div>
            </div>
         </div>
      </div>
   </div>
</template>

<script setup>
   import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
   import { createGesture } from '@ionic/vue'
   import { useWindowSize } from '@vueuse/core'
   import { useItemMgr }    from '@/stores/itemMgr'
   import { useViewMgr }    from '@/stores/viewMgr'  
   import IconButton        from '@/components/util/IconButton.vue'
   import { Emit, SlideDirection } from '@/utils/constants'
   
   const props = defineProps({ 
      items:Object, item:Object, backgroundImage:Object, zoom:Boolean, play:Boolean })
   const emit = defineEmits([Emit.DONE])

   const MIN_SCALE = 1
   const MAX_SCALE = 3

   const { width: windowWidth, height: windowHeight } = useWindowSize()
   const itemMgr     = useItemMgr()
   const viewMgr     = useViewMgr()
   const items       = ref([])
   const itemIndex   = ref(0)
   const isPlaying   = ref(false)
   const transition  = ref(SlideDirection.LEFT)
   const timer       = ref(null)
   const timerCurrSeconds = ref(0) 
   const slideEle    = ref(null)
   const gesture     = ref(null)
   const scale       = ref(1)
   const pointerDown = ref(null)
   const panX        = ref(0)
   const panY        = ref(0)
   const isGesturing = ref(false)
   const activePointers = new Map()
   let initialPinchDist = 0
   let initialScale  = 1
   let lastPanPoint  = null

   onMounted(() => { 
      items.value = itemMgr.ungroupAndExtractItems(props.items)
      if (props.item) { 
         if (props.zoom && props.item.primaryImage?.dimensions) {                 
            const fullsizeHeight = windowWidth.value / itemMgr.itemAspectRatio(props.item)
            scale.value = windowHeight.value / fullsizeHeight
         }
         itemIndex.value = getItemIndex() 
      }
      if (props.play) { play() }
   })

   onUnmounted(() => { 
      clearTimer() 
      if (gesture.value) { gesture.value.destroy() }
   })

   // watch(isFullscreen, (newValue) => { if (!newValue) { emit(Emit.DONE) } })

   watch(slideEle, (ele) => {
      if (ele) {
         if (gesture.value) { gesture.value.destroy() }
         
         gesture.value = createGesture({
            el: ele,
            gestureName: 'swipe-x',
            direction: 'x',
            onEnd: (ev) => {
               if (scale.value <= 1 && activePointers.size < 2) {
                  const absX = Math.abs(ev.deltaX)
                  if (absX > 50) {
                     if (ev.deltaX > 0) { prev() }
                     else { next() }
                  }
               }
            }
         })
         gesture.value.enable(true)
      }
   }, { immediate: true })

   const multipleItems = computed(() => items.value.length > 1)
   const currItem = computed(() => {
      const item = items.value.length ? items.value[itemIndex.value] : null      
      if (item) { viewMgr.addHit(item.linkId ? item.linkId : item.id) }
      return item
   })

   const getItemIndex = () => { 
      for (var i=0; i<items.value.length; i++) { 
         const item = items.value[i]
         const itemId = item.linkId ? item.linkId : item.id
         if (props.item.id == itemId) { return i } // will catch first child of a groupItem
      }
      return 0
   }

   const countdownDisplay = computed(() => {
      if (timerCurrSeconds.value && timerCurrSeconds.value <= 5) {
         let display = ""
         for (var i=0; i<timerCurrSeconds.value; i++) { 
            display += '. '
         }
         return display
      }
      else { return null }
   })
   
   const prev = () => { 
      isPlaying.value = false
      transition.value = SlideDirection.RIGHT
      itemIndex.value = itemIndex.value ? itemIndex.value -1 : items.value.length - 1 
   }
   const next = () => { 
      isPlaying.value = false
      advance()
   }
   const advance = () => { 
      transition.value = SlideDirection.LEFT 
      itemIndex.value = itemIndex.value == items.value.length - 1 ? 0 : itemIndex.value + 1 
   }

   const clearTimer = () => { 
      if (timer.value) { 
         clearInterval(timer.value) 
         timer.value = null
      }
   }

   const play = () => { 
      isPlaying.value = true 
      clearTimer() 
      timerCurrSeconds.value = 10

      timer.value = setInterval(() => {
         if (!isPlaying.value) return
         if (timerCurrSeconds.value > 1) { timerCurrSeconds.value -= 1 } 
         else {
            advance()
            timerCurrSeconds.value = 10 
         }
      }, 1000)
   }

   const pause = () => { 
      isPlaying.value = false 
      clearTimer() 
   }

   //
   // Pinch zoom
   //
   const onPointerDown = (e) => {
      e.currentTarget.setPointerCapture?.(e.pointerId)
      activePointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY })
      isGesturing.value = true
      pointerDown.value = null

      const pts = Array.from(activePointers.values())
      if (pts.length === 2) {
         initialPinchDist = getDistance(pts[0], pts[1])
         initialScale = scale.value
         lastPanPoint = null
      } 
      else if (pts.length === 1) {
         if (scale.value <= 1) { pointerDown.value = { x: e.clientX, y: e.clientY }}
         else { lastPanPoint = { x: e.clientX, y: e.clientY }}
      }
   }

   const onPointerMove = (e) => {
      if (!activePointers.has(e.pointerId))  { return }
      activePointers.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY })

      const pts = Array.from(activePointers.values())
      if (pts.length === 2 && initialPinchDist > 0) {
         const dist = getDistance(pts[0], pts[1])
         const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, initialScale * (dist / initialPinchDist)))
         scale.value = nextScale
         if (nextScale === 1) {
            panX.value = 0
            panY.value = 0
         }
      } 
      else if (pts.length === 1 && scale.value > 1 && lastPanPoint) {
         panX.value += e.clientX - lastPanPoint.x
         panY.value += e.clientY - lastPanPoint.y
         lastPanPoint = { x: e.clientX, y: e.clientY }
      }
   }

   const onPointerUp = (e) => {
      activePointers.delete(e.pointerId)

      if (scale.value <= 1 && pointerDown.value) {
         const diff = { x: Math.abs(e.clientX - pointerDown.value.x), y: Math.abs(e.clientY - pointerDown.value.y) }
         if (diff.y > 100 && diff.y > diff.x) { emit(Emit.DONE) }
      }
      
      const pts = Array.from(activePointers.values())
      if (pts.length < 2) { initialPinchDist = 0 }

      if (pts.length === 1 && scale.value > 1) { lastPanPoint = { x: pts[0].clientX, y: pts[0].clientY } } 
      else { lastPanPoint = null}

      if (pts.length === 0) { isGesturing.value = false }
   }

   const getDistance = (p1, p2) => Math.hypot(p2.clientX - p1.clientX, p2.clientY - p1.clientY)
</script>

<style scoped>
.fullscreen-container {
   position: relative;
   min-height: 100vh;
   background-color: black;
   overflow: hidden;
}
.fullscreen-background-img {
   position: absolute;
   top: 0;
   left: 0;
   width: 100%;
   height: 100%;
   object-fit: cover;
   object-position: top; 
   filter: brightness(0.10); 
   z-index: -1;
}
.fullscreen-content {
   position: relative;
   width: 100%;
   padding: 2rem 0 0 0;
   z-index: 1;
}
.fullscreen-text {
   color: var(--c-link-light)  !important;
}
.fullscreen-text .v-btn {
   color: inherit;
}

.fullscreen-slider {
  height: 95vh;
  width: 100%;
  overflow: hidden;
}
.slider-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  touch-action: pan-y; 
}
.fullscreen-image-slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.zoomable-image {
   max-width: 100%;
   max-height: 100%;
   width: auto;
   height: auto;
   object-fit: contain;
   transform-origin: center center;
   touch-action: none;
   user-select: none;
   -webkit-user-drag: none;
   will-change: transform;
}

.slide-enter-active,
.slide-leave-active {
  transition: transform 0.6s cubic-bezier(0.25, 0.8, 0.5, 1), opacity 0.6s ease;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}
.slide-left .slide-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-left .slide-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right .slide-enter-from {
  transform: translateX(-100%);
  opacity: 0;
}
.slide-right .slide-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>
